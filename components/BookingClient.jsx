'use client';

import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  Calendar as CalendarIcon,
  Clock,
  User,
  Phone,
  MessageSquare,
  CheckCircle,
  AlertCircle,
  Share2,
  Download,
  RotateCcw,
  ShieldCheck,
  Sun,
  Moon,
  Send,
  Mail,
  LogOut,
  ListChecks,
  XCircle,
} from 'lucide-react';
import { clinicApi, patientApi, getPatientToken, clearPatientToken } from '../lib/api';
import { getISTNow, addDaysISO, getISTDateISO, weekdayOfISO } from '../lib/date';
import PatientAuthCard from './PatientAuthCard';

export default function BookingClient() {
  const searchParams = useSearchParams();
  const prefillReason = searchParams ? searchParams.get('reason') || '' : '';

  const [patient, setPatient] = useState(null);
  const [authChecking, setAuthChecking] = useState(true);
  const [activeTab, setActiveTab] = useState('book'); // 'book' | 'my-bookings'
  const [myBookings, setMyBookings] = useState([]);
  const [bookingsLoading, setBookingsLoading] = useState(false);
  const [bookingsError, setBookingsError] = useState(null);
  const [cancellingRef, setCancellingRef] = useState('');

  const [selectedDate, setSelectedDate] = useState('');
  const [selectedSession, setSelectedSession] = useState('morning'); // 'morning' | 'evening'
  const [selectedStartTime, setSelectedStartTime] = useState('');
  const [slotsData, setSlotsData] = useState({ slots: [], loading: false, error: null });

  // Form fields
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    age: '',
    gender: '',
    reason: prefillReason,
    website_hp: '', // Hidden Honeypot bot protection
  });

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [confirmedAppt, setConfirmedAppt] = useState(null);

  const loadMyAppointments = async () => {
    setBookingsLoading(true);
    setBookingsError(null);
    try {
      const res = await patientApi.getMyAppointments();
      setBookingsLoading(false);
      if (res?.ok) {
        setMyBookings(res.appointments || []);
      }
    } catch (err) {
      setBookingsLoading(false);
      if (err?.status === 401) {
        clearPatientToken();
        setPatient(null);
        return;
      }
      setBookingsError(err?.error || 'Could not load your appointments.');
    }
  };

  // Restore signed-in patient session if saved locally
  useEffect(() => {
    let active = true;
    async function verifyPatientSession() {
      const saved = getPatientToken();
      if (!saved) {
        if (active) setAuthChecking(false);
        return;
      }
      try {
        const res = await patientApi.getProfile();
        if (active && res?.ok && res.patient) {
          setPatient(res.patient);
          setFormData((prev) => ({
            ...prev,
            name: prev.name || res.patient.name || '',
            phone: prev.phone || res.patient.phone || '',
            email: prev.email || res.patient.email || '',
          }));
          loadMyAppointments();
        } else {
          clearPatientToken();
        }
      } catch {
        clearPatientToken();
      } finally {
        if (active) setAuthChecking(false);
      }
    }
    verifyPatientSession();
    return () => {
      active = false;
    };
  }, []);

  const handlePatientAuthSuccess = (nextPatient) => {
    setPatient(nextPatient);
    setFormData((prev) => ({
      ...prev,
      name: nextPatient?.name || prev.name,
      phone: nextPatient?.phone || prev.phone,
      email: nextPatient?.email || prev.email,
    }));
    setActiveTab('book');
    loadMyAppointments();
  };

  const handlePatientLogout = () => {
    clearPatientToken();
    setPatient(null);
    setConfirmedAppt(null);
    setMyBookings([]);
    setActiveTab('book');
    setSubmitError(null);
    setFormData((prev) => ({
      ...prev,
      name: '',
      phone: '',
      email: '',
      age: '',
      gender: '',
    }));
  };

  const handleCancelBooking = async (appt) => {
    setCancellingRef(appt.reference);
    setBookingsError(null);
    try {
      const res = await clinicApi.cancelAppointment(appt.reference, appt.phone);
      setCancellingRef('');
      if (res?.ok) {
        setMyBookings((prev) =>
          prev.map((item) =>
            item.reference === appt.reference ? { ...item, status: 'cancelled' } : item
          )
        );
      }
    } catch (err) {
      setCancellingRef('');
      setBookingsError(err?.error || 'Could not cancel this booking.');
    }
  };

  // Default to today in IST or tomorrow (if past 9:00 PM IST); Sunday opens Evening OPD only
  useEffect(() => {
    const { dateISO, minutes } = getISTNow();
    let candidate = dateISO;
    let movedToNextDay = false;

    // If at or past 9:00 PM IST (21:00), advance to tomorrow
    if (minutes >= 21 * 60) {
      candidate = addDaysISO(candidate, 1);
      movedToNextDay = true;
    }

    setSelectedDate(candidate);

    // Sundays offer Evening OPD (4:30 PM - 9:00 PM) only; weekdays shift to Evening after 2:00 PM IST
    if (weekdayOfISO(candidate) === 0 || (!movedToNextDay && minutes >= 14 * 60)) {
      setSelectedSession('evening');
    } else {
      setSelectedSession('morning');
    }
  }, []);

  const isSundaySelected = Boolean(selectedDate) && weekdayOfISO(selectedDate) === 0;
  const istNow = getISTNow();
  const isTodaySelected = Boolean(selectedDate) && selectedDate === istNow.dateISO;
  const isMorningEndedToday = isTodaySelected && istNow.minutes >= 14 * 60;
  const isEveningEndedToday = isTodaySelected && istNow.minutes >= 21 * 60;
  const isMorningUnavailable = isSundaySelected || isMorningEndedToday;

  // Enforce Evening OPD on Sundays or after Morning OPD closes for the day
  useEffect(() => {
    if (!selectedDate) return;
    if (isMorningUnavailable && selectedSession === 'morning' && !isEveningEndedToday) {
      setSelectedSession('evening');
    }
  }, [selectedDate, isMorningUnavailable, selectedSession, isEveningEndedToday]);

  // Fetch available 15-minute operating slots whenever selectedDate changes
  useEffect(() => {
    if (!selectedDate) return;
    let active = true;
    setSelectedStartTime('');
    setSlotsData((prev) => ({ ...prev, loading: true, error: null }));

    clinicApi
      .getSlots(selectedDate)
      .then((res) => {
        if (!active) return;
        if (res?.ok) {
          setSlotsData({ slots: res.slots || [], loading: false, error: null });
        } else {
          setSlotsData({ slots: [], loading: false, error: res?.error || null });
        }
      })
      .catch((err) => {
        if (!active) return;
        setSlotsData({ slots: [], loading: false, error: err?.error || null });
      });

    return () => {
      active = false;
    };
  }, [selectedDate]);

  useEffect(() => {
    setSelectedStartTime('');
  }, [selectedSession]);

  useEffect(() => {
    if (prefillReason) {
      setFormData((prev) => ({ ...prev, reason: prefillReason }));
    }
  }, [prefillReason]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setSubmitError(null);

    // Anti-bot check
    if (formData.website_hp) {
      return;
    }

    if (!formData.name.trim() || formData.name.trim().length < 2) {
      setSubmitError("Please enter the patient's full name (at least 2 letters).");
      return;
    }

    const cleanPhone = formData.phone.replace(/\D/g, '').slice(-10);
    if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      setSubmitError('Please enter a valid 10-digit Indian mobile number (starting with 6, 7, 8, or 9).');
      return;
    }

    const cleanEmail = formData.email.trim();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail)) {
      setSubmitError('Please enter a valid patient email address.');
      return;
    }

    if (!selectedDate) {
      setSubmitError('Please select a consultation date.');
      return;
    }

    // Validate clinic operating hours (Sunday Evening OPD only; Evening 4:30 PM - 9:00 PM; Morning 9:30 AM - 2:00 PM Mon-Sat)
    if (weekdayOfISO(selectedDate) === 0 && selectedSession === 'morning') {
      setSubmitError('Morning OPD is closed on Sundays. Please select Evening OPD (4:30 PM – 9:00 PM).');
      return;
    }

    const nowCheck = getISTNow();
    if (selectedDate === nowCheck.dateISO) {
      if (selectedSession === 'morning' && nowCheck.minutes >= 14 * 60) {
        setSubmitError('Morning OPD (9:30 AM – 2:00 PM) has ended for today. Please choose Evening OPD or a future date.');
        return;
      }
      if (selectedSession === 'evening' && nowCheck.minutes >= 21 * 60) {
        setSubmitError('Evening OPD has closed for today (closes at 9:00 PM). Please book for tomorrow or a future date.');
        return;
      }
    }

    setSubmitting(true);

    try {
      const result = await clinicApi.createAppointment({
        name: formData.name.trim(),
        phone: cleanPhone,
        email: cleanEmail,
        age: formData.age ? Number(formData.age) : null,
        gender: formData.gender,
        reason: formData.reason.trim(),
        date: selectedDate,
        session: selectedSession,
        ...(selectedStartTime ? { startTime: selectedStartTime } : {}),
        website_hp: formData.website_hp,
      });

      setSubmitting(false);

      if (!result.ok) {
        setSubmitError(result.error || 'Failed to submit appointment. Please try again.');
        return;
      }

      setConfirmedAppt({
        ...result.appointment,
        whatsAppLinks: result.whatsAppLinks,
        emailStatus: result.emailStatus,
      });
      loadMyAppointments();

      // Lazy-load celebration confetti only after booking confirmation
      try {
        const confettiModule = await import('canvas-confetti');
        const confettiFn = confettiModule.default || confettiModule;
        confettiFn({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
        });
      } catch {}
    } catch (err) {
      setSubmitting(false);
      if (err?.status === 401) {
        clearPatientToken();
        setPatient(null);
        return;
      }
      setSubmitError(
        err?.error || 'Network failure connecting to clinic server. Please check your internet connection.'
      );
    }
  };

  const resetBookingForm = () => {
    setConfirmedAppt(null);
    setFormData({
      name: patient?.name || '',
      phone: patient?.phone || '',
      email: patient?.email || '',
      age: '',
      gender: '',
      reason: '',
      website_hp: '',
    });
  };

  const handleDownloadCalendar = () => {
    if (!confirmedAppt) return;
    const sessionLabel =
      confirmedAppt.session === 'evening'
        ? 'Evening OPD (4:30 PM – 9:00 PM)'
        : 'Morning OPD (9:30 AM – 2:00 PM)';

    const dStr = confirmedAppt.date.replace(/-/g, '');
    const startTimeStr = confirmedAppt.session === 'evening' ? '163000' : '093000';
    const endTimeStr = confirmedAppt.session === 'evening' ? '210000' : '140000';

    const icsData = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Batool Clinic//Appointment System//EN',
      'BEGIN:VEVENT',
      `SUMMARY:Batool Clinic Consultation - Dr. M. A. Rahatwilkar`,
      `DESCRIPTION:Patient: ${confirmedAppt.name}\\nSession: ${sessionLabel}\\nReason: ${confirmedAppt.reason || 'Consultation'}\\nDoctor: Dr. Mohammad Amanulla Rahatwilkar (M.B.B.S.)\\nHelpline: +91 87796 22311`,
      `LOCATION:Near Apla Bazaar, Beside Sangeeta Milk Dairy, Gandhi Chowk, Nagothane, Raigad 402106`,
      `DTSTART:${dStr}T${startTimeStr}`,
      `DTEND:${dStr}T${endTimeStr}`,
      'STATUS:CONFIRMED',
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');

    const blob = new Blob([icsData], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Batool-Clinic-${confirmedAppt.date}.ics`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Quick symptom pills
  const quickReasons = [
    'General Health Checkup',
    'Cold, Cough & High Fever',
    'Trauma Wound Care & Suturing',
    'Diabetes & Blood Sugar Monitoring',
    'Blood Pressure / Hypertension Check',
    'Asthma / Breathing Wheezing',
    'Skin Allergy & Infection Treatment',
    'First Aid & Accidental Dressing',
  ];

  if (authChecking) {
    return (
      <div className="min-h-[35vh] flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-clinic-tint border-t-clinic-primary rounded-full animate-spin" />
      </div>
    );
  }

  if (!patient) {
    return <PatientAuthCard onSuccess={handlePatientAuthSuccess} />;
  }

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Signed-in Patient Header & Navigation Tabs */}
      <div className="bg-white rounded-2xl p-3.5 sm:p-4 border border-clinic-light/60 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-clinic-tint text-clinic-primary flex items-center justify-center font-bold text-sm shrink-0">
            <User className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-xs sm:text-sm font-bold text-clinic-dark truncate flex items-center gap-1.5">
              <span>{patient.name}</span>
              {patient.emailVerified && (
                <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full font-bold shrink-0">
                  Verified
                </span>
              )}
            </div>
            <div className="text-[11px] text-gray-500 truncate">
              {patient.email} &bull; +91 {patient.phone}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('book')}
            className={`px-3 py-2 rounded-xl text-xs font-bold transition inline-flex items-center gap-1.5 ${
              activeTab === 'book'
                ? 'bg-clinic-primary text-white shadow-sm'
                : 'bg-clinic-bg text-clinic-dark hover:bg-clinic-tint/60'
            }`}
          >
            <CalendarIcon className="w-3.5 h-3.5" />
            <span>Book Appointment</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('my-bookings');
              loadMyAppointments();
            }}
            className={`px-3 py-2 rounded-xl text-xs font-bold transition inline-flex items-center gap-1.5 ${
              activeTab === 'my-bookings'
                ? 'bg-clinic-primary text-white shadow-sm'
                : 'bg-clinic-bg text-clinic-dark hover:bg-clinic-tint/60'
            }`}
          >
            <ListChecks className="w-3.5 h-3.5" />
            <span>My Bookings ({myBookings.length})</span>
          </button>
          <button
            type="button"
            onClick={handlePatientLogout}
            className="px-3 py-2 rounded-xl text-xs font-bold bg-rose-50 text-clinic-red hover:bg-rose-100 transition inline-flex items-center gap-1.5"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {activeTab === 'my-bookings' ? (
        <div className="bg-white rounded-3xl p-5 sm:p-8 border border-gray-200/90 shadow-xl space-y-5">
          <div className="flex items-center justify-between gap-3 border-b border-gray-100 pb-4">
            <div>
              <h2 className="text-lg sm:text-xl font-serif font-bold text-clinic-dark">
                My Appointments
              </h2>
              <p className="text-xs text-gray-500">
                View your confirmed OPD tokens, date/session timings, or cancel an active booking.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('book')}
              className="px-4 py-2 rounded-xl bg-clinic-primary hover:bg-clinic-dark text-white text-xs font-bold transition shrink-0"
            >
              + New Booking
            </button>
          </div>

          {bookingsError && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{bookingsError}</span>
            </div>
          )}

          {bookingsLoading ? (
            <div className="py-10 text-center text-xs text-gray-500">Loading your appointments...</div>
          ) : myBookings.length === 0 ? (
            <div className="py-10 text-center space-y-3">
              <p className="text-sm text-gray-600 font-semibold">You have no appointments booked yet.</p>
              <button
                type="button"
                onClick={() => setActiveTab('book')}
                className="px-5 py-2.5 rounded-full bg-clinic-primary text-white text-xs font-bold hover:bg-clinic-dark transition"
              >
                Book Your First Consultation
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {myBookings.map((appt) => (
                <div
                  key={appt.id || appt.reference}
                  className="p-4 sm:p-5 rounded-2xl border border-gray-200 bg-clinic-bg/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-lg bg-clinic-tint text-clinic-primary font-serif font-bold text-xs">
                        Token #{appt.tokenNumber}
                      </span>
                      <span className="font-mono text-xs text-gray-600 font-bold">
                        Ref: {appt.reference}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          appt.status === 'booked'
                            ? 'bg-emerald-100 text-emerald-800'
                            : appt.status === 'completed'
                            ? 'bg-blue-100 text-blue-800'
                            : appt.status === 'cancelled'
                            ? 'bg-rose-100 text-rose-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {appt.status}
                      </span>
                    </div>
                    <div className="text-sm font-bold text-clinic-dark">
                      {appt.date} &bull;{' '}
                      {appt.session === 'evening'
                        ? 'Evening OPD (4:30 PM – 9:00 PM)'
                        : 'Morning OPD (9:30 AM – 2:00 PM)'}
                    </div>
                    <div className="text-xs text-gray-600">
                      {appt.name} &bull; {appt.reason || 'General Consultation'}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {appt.whatsAppLinks?.doctorWhatsAppUrl && appt.status === 'booked' && (
                      <a
                        href={appt.whatsAppLinks.doctorWhatsAppUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5 transition"
                      >
                        <Share2 className="w-3.5 h-3.5" />
                        <span>WhatsApp Clinic</span>
                      </a>
                    )}
                    {appt.status === 'booked' && (
                      <button
                        type="button"
                        disabled={cancellingRef === appt.reference}
                        onClick={() => handleCancelBooking(appt)}
                        className="px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-clinic-red border border-rose-200 text-xs font-bold inline-flex items-center gap-1.5 transition disabled:opacity-50"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>
                          {cancellingRef === appt.reference ? 'Cancelling...' : 'Cancel Booking'}
                        </span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : confirmedAppt ? (
    <div className="max-w-2xl mx-auto bg-gradient-to-b from-clinic-tint/35 to-white rounded-3xl p-6 sm:p-10 border-2 border-clinic-primary/30 shadow-2xl space-y-6 text-center animate-fade-in">
      <div className="w-16 h-16 bg-clinic-primary text-white rounded-full mx-auto flex items-center justify-center shadow-lg">
        <CheckCircle className="w-8 h-8 text-clinic-tint" />
      </div>

      <div className="space-y-1">
        <span className="text-xs font-bold text-clinic-primary uppercase tracking-widest">
          Appointment Request Confirmed
        </span>
        <h2 className="text-2xl sm:text-3xl font-serif font-bold text-clinic-dark">
          Thank You, {confirmedAppt.name}!
        </h2>
        <p className="text-sm text-gray-600">
          Your consultation request with Dr. Mohammad Amanulla Rahatwilkar has been recorded successfully.
        </p>
      </div>

      {/* Appointment Details Card */}
      <div className="bg-white rounded-2xl p-5 border border-clinic-light/60 shadow-sm grid grid-cols-1 sm:grid-cols-2 gap-4 text-left">
        <div className="p-3.5 bg-clinic-bg rounded-xl space-y-1">
          <div className="text-[11px] text-gray-500 font-semibold uppercase tracking-wider">
            Queue Token &amp; Reference
          </div>
          <div className="text-xl font-serif font-bold text-clinic-primary">
            Token #{confirmedAppt.tokenNumber}
          </div>
          <div className="text-xs font-mono text-gray-600">
            Ref: {confirmedAppt.reference}
          </div>
        </div>

        <div className="p-3.5 bg-clinic-bg rounded-xl space-y-1">
          <div className="text-[11px] text-gray-500 font-semibold uppercase tracking-wider">
            Consultation Date
          </div>
          <div className="text-base font-bold text-clinic-primary">
            {confirmedAppt.date}
          </div>
          <div className="text-xs text-gray-600 font-medium">
            {confirmedAppt.session === 'evening'
              ? 'Evening OPD (4:30 PM – 9:00 PM)'
              : 'Morning OPD (9:30 AM – 2:00 PM)'}
          </div>
        </div>

        <div className="p-3.5 bg-clinic-bg rounded-xl sm:col-span-2 space-y-1">
          <div className="text-[11px] text-gray-500 font-semibold uppercase tracking-wider">
            Patient Information
          </div>
          <div className="text-base font-bold text-clinic-dark">
            {confirmedAppt.name}
          </div>
          <div className="text-xs text-gray-600 font-mono">
            +91 {confirmedAppt.phone}
          </div>
          {confirmedAppt.email && (
            <div className="text-xs text-gray-600 break-all">
              {confirmedAppt.email}
            </div>
          )}
        </div>

        {confirmedAppt.reason && (
          <div className="p-3.5 bg-clinic-bg rounded-xl sm:col-span-2 space-y-0.5">
            <div className="text-[11px] text-gray-500 font-semibold uppercase tracking-wider">
              Reason for Consultation
            </div>
            <div className="text-sm text-gray-800 font-medium">
              {confirmedAppt.reason}
            </div>
          </div>
        )}
      </div>

      {/* Official Confirmation Dispatch Notice */}
      <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-left text-xs text-emerald-900 space-y-2">
        <div className="flex items-center gap-2 font-bold text-emerald-800">
          <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span>Appointment Recorded in Doctor Portal</span>
        </div>
        <p className="text-[11px] text-emerald-700 leading-relaxed">
          {confirmedAppt.emailStatus?.patientEmail?.ok
            ? `A confirmation email was sent to ${confirmedAppt.email} and Dr. Rahatwilkar was notified at batool.clinic26@gmail.com.`
            : 'Your booking and patient details are live in Dr. Rahatwilkar’s Admin Portal. You can also send your booking details directly to WhatsApp below.'}
        </p>
      </div>

      {/* Actions: Primary WhatsApp Button */}
      <div className="space-y-3 pt-2">
        <a
          href={
            confirmedAppt.whatsAppLinks?.doctorWhatsAppUrl ||
            `https://wa.me/918779622311?text=${encodeURIComponent(
              `*Batool Clinic - Appointment Request*\nPatient: ${confirmedAppt.name}\nPhone: +91 ${confirmedAppt.phone}\nDate: ${confirmedAppt.date}\nSession: ${confirmedAppt.session === 'evening' ? 'Evening OPD (4:30 PM – 9:00 PM)' : 'Morning OPD (9:30 AM – 2:00 PM)'}\nReason: ${confirmedAppt.reason || 'General Consultation'}`
            )}`
          }
          target="_blank"
          rel="noopener noreferrer"
          className="w-full inline-flex items-center justify-center gap-2 py-3.5 sm:py-4 px-4 sm:px-6 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-base shadow-lg hover:shadow-xl transition transform active:scale-[0.99] text-center leading-snug"
        >
          <Share2 className="w-5 h-5 shrink-0" />
          <span>Send to Doctor on WhatsApp (+91 87796 22311)</span>
        </a>

        <div className="flex flex-col sm:flex-row gap-2.5 justify-center pt-1">
          <button
            onClick={handleDownloadCalendar}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 font-semibold text-xs sm:text-sm transition"
          >
            <Download className="w-4 h-4 text-clinic-primary" />
            <span>Add to Calendar</span>
          </button>

          <button
            onClick={resetBookingForm}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-clinic-tint/60 hover:bg-clinic-tint text-clinic-dark font-semibold text-xs sm:text-sm transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Book Another Appointment</span>
          </button>
        </div>
      </div>

      {/* Clinic Address Reminder */}
      <div className="text-[11px] text-gray-500 pt-2 border-t border-gray-100 text-center">
        Batool Clinic &bull; Near Apla Bazaar, Beside Sangeeta Milk Dairy, Gandhi Chowk, Nagothane &bull; Phone: +91 87796 22311
      </div>
    </div>
  ) : (
    <div className="bg-white rounded-3xl p-4 sm:p-8 lg:p-10 border border-gray-200/90 shadow-xl space-y-6 sm:space-y-8">
      <form onSubmit={handleFormSubmit} className="space-y-6 sm:space-y-8">
        {/* HIDDEN HONEYPOT FIELD (Spam Bot Trap) */}
        <input
          type="text"
          name="website_hp"
          value={formData.website_hp}
          onChange={handleInputChange}
          hidden
          className="hidden"
          tabIndex={-1}
          autoComplete="off"
        />

        {/* STEP 1: DATE PICKER */}
        <div className="space-y-3">
          <div className="flex items-center gap-2.5">
            <span className="w-7 h-7 rounded-full bg-clinic-primary text-white text-xs font-bold flex items-center justify-center">
              1
            </span>
            <h2 className="text-base sm:text-lg font-bold text-clinic-dark">
              Select Consultation Date
            </h2>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="relative w-full sm:w-72">
              <CalendarIcon className="w-4 h-4 text-clinic-primary absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="date"
                aria-label="Consultation date"
                value={selectedDate}
                min={getISTDateISO(0)}
                max={getISTDateISO(30)}
                onChange={(e) => setSelectedDate(e.target.value)}
                required
                className="block min-w-0 appearance-none w-full pl-10 pr-4 py-3 bg-clinic-bg border border-gray-300 rounded-xl text-base sm:text-sm font-bold text-clinic-dark focus:bg-white focus:ring-2 focus:ring-clinic-primary outline-none transition"
              />
            </div>

            <span className="text-xs sm:text-sm text-gray-600">
              Mon – Sat: Morning &amp; Evening &bull;{' '}
              <strong className="text-clinic-primary">Sunday: Evening OPD Open (4:30 PM – 9:00 PM)</strong>
            </span>
          </div>
        </div>

        {/* STEP 2: CHOOSE SESSION (MORNING OR EVENING) */}
        <div className="space-y-3 pt-2 border-t border-gray-100">
          <div className="flex items-center gap-2.5">
            <span className="w-7 h-7 rounded-full bg-clinic-primary text-white text-xs font-bold flex items-center justify-center">
              2
            </span>
            <h2 className="text-base sm:text-lg font-bold text-clinic-dark">
              Choose OPD Consultation Session
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            {/* Morning Session Option (Mon-Sat only) */}
            <label
              className={`rounded-2xl p-4 sm:p-5 border-2 transition-all flex items-start gap-3.5 ${
                isMorningUnavailable
                  ? 'border-gray-200 bg-gray-50/90 opacity-65 cursor-not-allowed'
                  : selectedSession === 'morning'
                  ? 'cursor-pointer border-clinic-primary bg-clinic-tint/40 shadow-md ring-2 ring-clinic-primary/20'
                  : 'cursor-pointer border-gray-200 hover:border-clinic-light/80 bg-clinic-bg/40'
              }`}
            >
              <input
                type="radio"
                name="session"
                value="morning"
                disabled={isMorningUnavailable}
                checked={selectedSession === 'morning' && !isMorningUnavailable}
                onChange={() => setSelectedSession('morning')}
                className="mt-1 w-4 h-4 accent-clinic-primary shrink-0 disabled:cursor-not-allowed"
              />
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Sun className="w-4 h-4 text-amber-500 shrink-0" />
                  <span className="font-bold text-clinic-dark text-sm sm:text-base">Morning OPD</span>
                  {isSundaySelected && (
                    <span className="text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full bg-rose-100 text-rose-700">
                      Closed Sunday
                    </span>
                  )}
                </div>
                <div className="text-xs sm:text-sm font-bold text-clinic-primary font-mono">
                  9:30 AM – 2:00 PM (Mon – Sat)
                </div>
                <p className="text-xs text-gray-600 leading-relaxed pt-0.5">
                  {isSundaySelected
                    ? 'Morning OPD is closed on Sundays. Please choose Evening OPD below.'
                    : isMorningEndedToday
                    ? 'Morning OPD has ended for today (2:00 PM). Choose Evening OPD or another date.'
                    : 'Consultations for general fever, diagnostic checkups & routine medicine.'}
                </p>
              </div>
            </label>

            {/* Evening Session Option (Mon-Sun Open) */}
            <label
              className={`rounded-2xl p-4 sm:p-5 border-2 transition-all flex items-start gap-3.5 ${
                isEveningEndedToday
                  ? 'border-gray-200 bg-gray-50/90 opacity-65 cursor-not-allowed'
                  : selectedSession === 'evening'
                  ? 'cursor-pointer border-clinic-primary bg-clinic-tint/40 shadow-md ring-2 ring-clinic-primary/20'
                  : 'cursor-pointer border-gray-200 hover:border-clinic-light/80 bg-clinic-bg/40'
              }`}
            >
              <input
                type="radio"
                name="session"
                value="evening"
                disabled={isEveningEndedToday}
                checked={selectedSession === 'evening'}
                onChange={() => setSelectedSession('evening')}
                className="mt-1 w-4 h-4 accent-clinic-primary shrink-0 disabled:cursor-not-allowed"
              />
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Moon className="w-4 h-4 text-clinic-primary shrink-0" />
                  <span className="font-bold text-clinic-dark text-sm sm:text-base">Evening OPD</span>
                  <span className="text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                    Mon – Sun Open
                  </span>
                </div>
                <div className="text-xs sm:text-sm font-bold text-clinic-primary font-mono">
                  4:30 PM – 9:00 PM
                </div>
                <p className="text-xs text-gray-600 leading-relaxed pt-0.5">
                  {isEveningEndedToday
                    ? 'Evening OPD closed at 9:00 PM for today. Please choose tomorrow or a future date.'
                    : 'After-work & Sunday consultations, wound dressings, diabetes review & chronic care.'}
                </p>
              </div>
            </label>
          </div>

          {/* Available 15-min Slots within Chosen Session */}
          {slotsData.slots.length > 0 && (
            <div className="p-3.5 sm:p-4 rounded-2xl bg-clinic-bg/70 border border-gray-200/80 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-clinic-dark">
                  Preferred Time Slot ({selectedSession === 'evening' ? '4:30 PM – 9:00 PM' : '9:30 AM – 2:00 PM'})
                </span>
                <span className="text-[11px] text-gray-500">
                  Optional &bull; Last slot starts{' '}
                  {selectedSession === 'evening' ? '8:45 PM (closes 9:00 PM)' : '1:45 PM (closes 2:00 PM)'}
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setSelectedStartTime('')}
                  className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold border transition ${
                    !selectedStartTime
                      ? 'bg-clinic-primary text-white border-clinic-primary shadow-sm'
                      : 'bg-white text-gray-700 border-gray-200 hover:border-clinic-light'
                  }`}
                >
                  Next Queue Token
                </button>
                {slotsData.slots
                  .filter((slot) => slot.session === selectedSession)
                  .map((slot) => {
                    const isSelected = selectedStartTime === slot.start;
                    return (
                      <button
                        type="button"
                        key={slot.start}
                        disabled={!slot.available}
                        onClick={() => setSelectedStartTime(slot.start)}
                        className={`px-2.5 py-1.5 rounded-xl text-[11px] font-semibold font-mono border transition ${
                          !slot.available
                            ? 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed line-through'
                            : isSelected
                            ? 'bg-clinic-primary text-white border-clinic-primary shadow-sm'
                            : 'bg-white text-clinic-dark border-gray-200 hover:border-clinic-primary'
                        }`}
                        title={!slot.available ? slot.reason || 'Unavailable' : `${slot.label}`}
                      >
                        {slot.label}
                      </button>
                    );
                  })}
              </div>
            </div>
          )}

          {/* Afternoon break & Sunday note */}
          <div className="p-3 bg-amber-50/80 rounded-xl border border-amber-200/60 text-xs text-amber-900 flex items-center gap-2">
            <Clock className="w-4 h-4 text-amber-700 flex-shrink-0" />
            <span>
              Afternoon break: 2:00 PM – 4:30 PM. On Sundays, clinic is open for Evening OPD (4:30 PM – 9:00 PM).
            </span>
          </div>
        </div>

        {/* STEP 3: PATIENT INFORMATION */}
        <div className="space-y-4 pt-2 border-t border-gray-100">
          <div className="flex items-center gap-2.5">
            <span className="w-7 h-7 rounded-full bg-clinic-primary text-white text-xs font-bold flex items-center justify-center">
              3
            </span>
            <h2 className="text-base sm:text-lg font-bold text-clinic-dark">
              Enter Patient Information
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Name */}
            <div className="space-y-1">
              <label htmlFor="booking-name" className="text-xs font-bold text-gray-700">
                Patient Full Name <span className="text-clinic-red">*</span>
              </label>
              <div className="relative">
                <input
                  id="booking-name"
                  type="text"
                  name="name"
                  autoComplete="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="e.g. Ramesh Patil"
                  maxLength={80}
                  required
                  className="w-full pl-9 pr-3.5 py-3 bg-clinic-bg border border-gray-300 rounded-xl text-base sm:text-sm focus:bg-white focus:ring-2 focus:ring-clinic-primary outline-none"
                />
                <User className="w-4 h-4 text-gray-400 absolute left-3 top-3.5" />
              </div>
            </div>

            {/* Phone */}
            <div className="space-y-1">
              <label htmlFor="booking-phone" className="text-xs font-bold text-gray-700">
                10-Digit Mobile Number <span className="text-clinic-red">*</span>
              </label>
              <div className="relative">
                <input
                  id="booking-phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  placeholder="e.g. 9876543210"
                  maxLength={15}
                  required
                  className="w-full pl-9 pr-3.5 py-3 bg-clinic-bg border border-gray-300 rounded-xl text-base sm:text-sm focus:bg-white focus:ring-2 focus:ring-clinic-primary outline-none font-mono"
                />
                <Phone className="w-4 h-4 text-gray-400 absolute left-3 top-3.5" />
              </div>
            </div>

            {/* Email */}
            <div className="space-y-1 sm:col-span-2">
              <label htmlFor="booking-email" className="text-xs font-bold text-gray-700">
                Patient Email Address <span className="text-clinic-red">*</span>
              </label>
              <div className="relative">
                <input
                  id="booking-email"
                  type="email"
                  autoComplete="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="e.g. patient@gmail.com"
                  maxLength={120}
                  required
                  className="w-full pl-9 pr-3.5 py-3 bg-clinic-bg border border-gray-300 rounded-xl text-base sm:text-sm focus:bg-white focus:ring-2 focus:ring-clinic-primary outline-none"
                />
                <Mail className="w-4 h-4 text-gray-400 absolute left-3 top-3.5" />
              </div>
            </div>

            {/* Age */}
            <div className="space-y-1">
              <label htmlFor="booking-age" className="text-xs font-bold text-gray-700">
                Age <span className="text-gray-400 font-normal">(Years, optional)</span>
              </label>
              <input
                id="booking-age"
                type="number"
                inputMode="numeric"
                name="age"
                min={0}
                max={120}
                value={formData.age}
                onChange={handleInputChange}
                placeholder="e.g. 35"
                className="w-full px-3.5 py-3 bg-clinic-bg border border-gray-300 rounded-xl text-base sm:text-sm focus:bg-white focus:ring-2 focus:ring-clinic-primary outline-none"
              />
            </div>

            {/* Gender */}
            <div className="space-y-1">
              <label htmlFor="booking-gender" className="text-xs font-bold text-gray-700">
                Gender <span className="text-gray-400 font-normal">(Optional)</span>
              </label>
              <select
                id="booking-gender"
                name="gender"
                value={formData.gender}
                onChange={handleInputChange}
                className="w-full px-3.5 py-3 bg-clinic-bg border border-gray-300 rounded-xl text-base sm:text-sm focus:bg-white focus:ring-2 focus:ring-clinic-primary outline-none"
              >
                <option value="">Select Gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>

          {/* Chief Complaint / Reason */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label htmlFor="booking-reason" className="text-xs font-bold text-gray-700">
                Health Concern / Reason for Consultation <span className="text-clinic-red">*</span>
              </label>
              <span className="text-[11px] text-gray-400">{formData.reason.length}/300</span>
            </div>

            <div className="relative">
              <textarea
                id="booking-reason"
                name="reason"
                rows={3}
                value={formData.reason}
                onChange={handleInputChange}
                placeholder="Describe your symptoms or procedure (e.g. High fever for 2 days, trauma cut needing stitches, blood pressure check)..."
                maxLength={300}
                required
                className="w-full pl-9 pr-3.5 py-2.5 bg-clinic-bg border border-gray-300 rounded-xl text-base sm:text-sm focus:bg-white focus:ring-2 focus:ring-clinic-primary outline-none resize-none"
              />
              <MessageSquare className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
            </div>

            {/* Quick Reason Click Pills */}
            <div className="flex flex-wrap gap-2 pt-1.5">
              {quickReasons.map((qr) => {
                const active = formData.reason === qr;
                return (
                  <button
                    type="button"
                    key={qr}
                    onClick={() => setFormData((prev) => ({ ...prev, reason: qr }))}
                    className={`text-xs px-3 py-1.5 rounded-xl font-semibold transition ${
                      active
                        ? 'bg-clinic-primary text-white shadow-sm'
                        : 'bg-clinic-tint/60 hover:bg-clinic-tint text-clinic-dark'
                    }`}
                  >
                    + {qr}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Error Display */}
        {submitError && (
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs sm:text-sm flex items-center gap-2.5">
            <AlertCircle className="w-5 h-5 flex-shrink-0 text-rose-600" />
            <span>{submitError}</span>
          </div>
        )}

        {/* Submit Button */}
        <div className="pt-2">
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 sm:py-4 px-5 sm:px-8 rounded-full bg-clinic-primary hover:bg-clinic-dark text-white font-bold text-sm sm:text-base shadow-lg hover:shadow-xl transition-all transform active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-center"
          >
            {submitting ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin shrink-0" />
                <span>Transmitting Appointment Details...</span>
              </>
            ) : (
              <>
                <Send className="w-5 h-5 text-clinic-tint shrink-0" />
                <span>Confirm Appointment Request</span>
              </>
            )}
          </button>

          <div className="flex flex-col sm:flex-row items-center justify-between text-xs text-gray-500 mt-3 px-1 gap-1">
            <span className="flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-clinic-primary" />
              <span>Free online reservation &bull; Pay consultation fee at clinic</span>
            </span>
            <span className="text-[11px] text-gray-500">
              Recorded in Doctor Portal &bull; WhatsApp confirmation
            </span>
          </div>
        </div>
      </form>
    </div>
      )}
    </div>
  );
}
