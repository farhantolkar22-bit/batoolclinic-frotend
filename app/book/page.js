'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import confetti from 'canvas-confetti';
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
  Sparkles, 
  ShieldCheck, 
  Sun, 
  Moon, 
  Send,
  Mail
} from 'lucide-react';
import { clinicApi } from '../../lib/api';
import { getISTNow, addDaysISO, getISTDateISO, weekdayOfISO } from '../../lib/date';

function BookingContent() {
  const searchParams = useSearchParams();
  const prefillReason = searchParams ? (searchParams.get('reason') || '') : '';

  const [selectedDate, setSelectedDate] = useState('');
  const [selectedSession, setSelectedSession] = useState('morning'); // 'morning' | 'evening'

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

  // Default to today in IST or next open clinic day (if past 8:30 PM IST or Sunday, auto-advance)
  useEffect(() => {
    const { dateISO, minutes } = getISTNow();
    let candidate = dateISO;
    let movedToNextDay = false;

    // If past 8:30 PM IST (20:30), move to tomorrow
    if (minutes >= 20 * 60 + 30) {
      candidate = addDaysISO(candidate, 1);
      movedToNextDay = true;
    }

    // If Sunday, move to Monday
    if (weekdayOfISO(candidate) === 0) {
      candidate = addDaysISO(candidate, 1);
      movedToNextDay = true;
    }

    setSelectedDate(candidate);

    // If booking same-day after Morning OPD ends (2:00 PM IST), default to Evening OPD
    if (!movedToNextDay && minutes >= 14 * 60) {
      setSelectedSession('evening');
    }
  }, []);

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

    // Check Sunday using timezone-safe IST calendar check
    if (weekdayOfISO(selectedDate) === 0) {
      setSubmitError('Batool Clinic is closed on Sundays. Please select Monday to Saturday.');
      return;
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
      });

      // Celebration confetti
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
        });
      } catch {}
    } catch (err) {
      setSubmitting(false);
      setSubmitError(err?.error || 'Network failure connecting to clinic server. Please check your internet connection.');
    }
  };

  const resetBookingForm = () => {
    setConfirmedAppt(null);
    setFormData({
      name: '',
      phone: '',
      email: '',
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
        ? 'Evening OPD (4:00 PM – 8:30 PM)'
        : 'Morning OPD (9:30 AM – 2:00 PM)';

    const dStr = confirmedAppt.date.replace(/-/g, '');
    const startTimeStr = confirmedAppt.session === 'evening' ? '160000' : '093000';
    const endTimeStr = confirmedAppt.session === 'evening' ? '203000' : '140000';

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

  return (
    <div className="py-8 sm:py-12 md:py-16 bg-clinic-bg min-h-[85vh]">
      <div className="max-w-4xl mx-auto px-3 sm:px-6 lg:px-8 space-y-8 sm:space-y-10">
        
        {/* Title Header */}
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <div className="inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-2xl sm:rounded-full bg-clinic-tint text-clinic-primary text-xs font-bold uppercase tracking-wider max-w-full text-center leading-snug">
            <Sparkles className="w-3.5 h-3.5 text-clinic-red shrink-0" />
            <span>Direct Appointment Booking &bull; Dr. Rahatwilkar (M.B.B.S.)</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-serif font-bold text-clinic-dark">
            Book Clinic Consultation
          </h1>
          <p className="text-gray-600 text-sm md:text-base">
            Select your consultation date and preferred OPD session. Your appointment and patient details are sent directly to Dr. Rahatwilkar&apos;s clinic portal.
          </p>
        </div>

        {/* =========================================================================
            CONFIRMED VIEW
            ========================================================================= */}
        {confirmedAppt ? (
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
                  {confirmedAppt.session === 'evening' ? 'Evening OPD (4:00 PM – 8:30 PM)' : 'Morning OPD (9:30 AM – 2:00 PM)'}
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
                Your booking and patient details are now live in Dr. Rahatwilkar&apos;s Admin Portal. Please tap below to send your booking details directly to the clinic&apos;s WhatsApp.
              </p>
            </div>

            {/* Actions: Primary WhatsApp Button */}
            <div className="space-y-3 pt-2">
              <a
                href={
                  confirmedAppt.whatsAppLinks?.doctorWhatsAppUrl ||
                  `https://wa.me/918779622311?text=${encodeURIComponent(
                    `*Batool Clinic - Appointment Request*\nPatient: ${confirmedAppt.name}\nPhone: +91 ${confirmedAppt.phone}\nDate: ${confirmedAppt.date}\nSession: ${confirmedAppt.session === 'evening' ? 'Evening OPD (4:00 PM – 8:30 PM)' : 'Morning OPD (9:30 AM – 2:00 PM)'}\nReason: ${confirmedAppt.reason || 'General Consultation'}`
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
          /* =========================================================================
              MAIN APPOINTMENT BOOKING FORM
              ========================================================================= */
          <div className="bg-white rounded-3xl p-4 sm:p-8 lg:p-10 border border-gray-200/90 shadow-xl space-y-6 sm:space-y-8">
            <form onSubmit={handleFormSubmit} className="space-y-6 sm:space-y-8">
              
              {/* HIDDEN HONEYPOT FIELD (Spam Bot Trap) */}
              <input
                type="text"
                name="website_hp"
                value={formData.website_hp}
                onChange={handleInputChange}
                style={{ display: 'none' }}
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
                      value={selectedDate}
                      min={getISTDateISO(0)}
                      max={getISTDateISO(30)}
                      onChange={(e) => setSelectedDate(e.target.value)}
                      required
                      className="block min-w-0 appearance-none w-full pl-10 pr-4 py-3 bg-clinic-bg border border-gray-300 rounded-xl text-base sm:text-sm font-bold text-clinic-dark focus:bg-white focus:ring-2 focus:ring-clinic-primary outline-none transition"
                    />
                  </div>
                  
                  <span className="text-xs sm:text-sm text-gray-600">
                    OPD open Mon – Sat &bull; <strong className="text-clinic-red">Sunday Closed</strong>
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
                  {/* Morning Session Option */}
                  <label
                    className={`cursor-pointer rounded-2xl p-4 sm:p-5 border-2 transition-all flex items-start gap-3.5 ${
                      selectedSession === 'morning'
                        ? 'border-clinic-primary bg-clinic-tint/40 shadow-md ring-2 ring-clinic-primary/20'
                        : 'border-gray-200 hover:border-clinic-light/80 bg-clinic-bg/40'
                    }`}
                  >
                    <input
                      type="radio"
                      name="session"
                      value="morning"
                      checked={selectedSession === 'morning'}
                      onChange={() => setSelectedSession('morning')}
                      className="mt-1 w-4 h-4 accent-clinic-primary shrink-0"
                    />
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <Sun className="w-4 h-4 text-amber-500 shrink-0" />
                        <span className="font-bold text-clinic-dark text-sm sm:text-base">Morning OPD</span>
                      </div>
                      <div className="text-xs sm:text-sm font-bold text-clinic-primary font-mono">
                        9:30 AM – 2:00 PM
                      </div>
                      <p className="text-xs text-gray-600 leading-relaxed pt-0.5">
                        Consultations for general fever, diagnostic checkups &amp; routine medicine.
                      </p>
                    </div>
                  </label>

                  {/* Evening Session Option */}
                  <label
                    className={`cursor-pointer rounded-2xl p-4 sm:p-5 border-2 transition-all flex items-start gap-3.5 ${
                      selectedSession === 'evening'
                        ? 'border-clinic-primary bg-clinic-tint/40 shadow-md ring-2 ring-clinic-primary/20'
                        : 'border-gray-200 hover:border-clinic-light/80 bg-clinic-bg/40'
                    }`}
                  >
                    <input
                      type="radio"
                      name="session"
                      value="evening"
                      checked={selectedSession === 'evening'}
                      onChange={() => setSelectedSession('evening')}
                      className="mt-1 w-4 h-4 accent-clinic-primary shrink-0"
                    />
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <Moon className="w-4 h-4 text-clinic-primary shrink-0" />
                        <span className="font-bold text-clinic-dark text-sm sm:text-base">Evening OPD</span>
                      </div>
                      <div className="text-xs sm:text-sm font-bold text-clinic-primary font-mono">
                        4:00 PM – 8:30 PM
                      </div>
                      <p className="text-xs text-gray-600 leading-relaxed pt-0.5">
                        After-work consultations, wound dressings, diabetes review &amp; chronic care.
                      </p>
                    </div>
                  </label>
                </div>

                {/* Lunch break advisory */}
                <div className="p-3 bg-amber-50/80 rounded-xl border border-amber-200/60 text-xs text-amber-900 flex items-center gap-2">
                  <Clock className="w-4 h-4 text-amber-700 flex-shrink-0" />
                  <span>Note: Clinic is closed for lunch break between 2:00 PM and 4:00 PM.</span>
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
                    <label className="text-xs font-bold text-gray-700">
                      Patient Full Name <span className="text-clinic-red">*</span>
                    </label>
                    <div className="relative">
                      <input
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
                    <label className="text-xs font-bold text-gray-700">
                      10-Digit Mobile Number <span className="text-clinic-red">*</span>
                    </label>
                    <div className="relative">
                      <input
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
                    <label className="text-xs font-bold text-gray-700">
                      Patient Email Address <span className="text-clinic-red">*</span>
                    </label>
                    <div className="relative">
                      <input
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
                    <label className="text-xs font-bold text-gray-700">
                      Age <span className="text-gray-400 font-normal">(Years, optional)</span>
                    </label>
                    <input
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
                    <label className="text-xs font-bold text-gray-700">
                      Gender <span className="text-gray-400 font-normal">(Optional)</span>
                    </label>
                    <select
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
                    <label className="text-xs font-bold text-gray-700">
                      Health Concern / Reason for Consultation <span className="text-clinic-red">*</span>
                    </label>
                    <span className="text-[11px] text-gray-400">{formData.reason.length}/300</span>
                  </div>

                  <div className="relative">
                    <textarea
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
                  <span className="text-[11px] text-gray-400">
                    Recorded in Doctor Portal &bull; WhatsApp confirmation
                  </span>
                </div>
              </div>

            </form>
          </div>
        )}

      </div>
    </div>
  );
}

export default function BookAppointmentPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[70vh] flex items-center justify-center">
          <div className="w-10 h-10 border-4 border-clinic-tint border-t-clinic-primary rounded-full animate-spin" />
        </div>
      }
    >
      <BookingContent />
    </Suspense>
  );
}
