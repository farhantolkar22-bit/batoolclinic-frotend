'use client';

import React, { useState, useEffect } from 'react';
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
  Mail
} from 'lucide-react';
import { API_BASE_URL } from '../lib/api';

export default function BookingSection({ prefilledReason = '', onClearPrefill }) {
  const [selectedDate, setSelectedDate] = useState('');
  const [slotsData, setSlotsData] = useState({ morning: [], evening: [], availableCount: 0 });
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [slotError, setSlotError] = useState(null);

  // Form fields
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    age: '',
    gender: '',
    reason: prefilledReason || ''
  });

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [confirmedAppt, setConfirmedAppt] = useState(null);

  // Set default date to today
  useEffect(() => {
    const today = new Date();
    // If Sunday, offer Monday
    if (today.getDay() === 0) {
      today.setDate(today.getDate() + 1);
    }
    const iso = today.toISOString().slice(0, 10);
    setSelectedDate(iso);
  }, []);

  // Update reason if prefilled changed
  useEffect(() => {
    if (prefilledReason) {
      setFormData((prev) => ({ ...prev, reason: prefilledReason }));
      const el = document.getElementById('booking-section');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  }, [prefilledReason]);

  // Fetch slots whenever selectedDate changes
  useEffect(() => {
    if (!selectedDate) return;
    setLoadingSlots(true);
    setSlotError(null);
    setSelectedSlot(null);

    fetch(`${API_BASE_URL}/api/slots?date=${encodeURIComponent(selectedDate)}`)
      .then((res) => res.json())
      .then((data) => {
        setLoadingSlots(false);
        if (!data.ok) {
          setSlotError(data.error || 'Could not fetch clinic slots for this date.');
          return;
        }

        const morning = data.slots.filter((s) => s.session === 'morning');
        const evening = data.slots.filter((s) => s.session === 'evening');

        setSlotsData({
          morning,
          evening,
          availableCount: data.availableCount
        });
      })
      .catch((err) => {
        setLoadingSlots(false);
        setSlotError('Network connection issue. Please check your connection.');
      });
  }, [selectedDate]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setSubmitError(null);

    if (!formData.name.trim()) {
      setSubmitError("Please provide the patient's full name.");
      return;
    }
    const cleanPhone = formData.phone.replace(/\D/g, '').slice(-10);
    if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      setSubmitError('Please enter a valid 10-digit Indian mobile number (e.g. 8779622311).');
      return;
    }
    const cleanEmail = formData.email.trim();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail)) {
      setSubmitError('Please enter a valid patient email address.');
      return;
    }
    if (!selectedSlot) {
      setSubmitError('Please select a consultation time slot.');
      return;
    }

    setSubmitting(true);

    try {
      const res = await fetch(`${API_BASE_URL}/api/appointments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name.trim(),
          phone: cleanPhone,
          email: cleanEmail,
          age: formData.age ? Number(formData.age) : null,
          gender: formData.gender,
          reason: formData.reason.trim(),
          date: selectedDate,
          startTime: selectedSlot.start
        })
      });

      const result = await res.json();
      setSubmitting(false);

      if (!result.ok) {
        setSubmitError(result.error || 'Could not reserve slot. Please select another time.');
        // Refresh slots
        setSelectedSlot(null);
        return;
      }

      // Success
      setConfirmedAppt(result.appointment);
      confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 } });
    } catch (err) {
      setSubmitting(false);
      setSubmitError('Server connection error. Please try again.');
    }
  };

  const handleDownloadCalendar = () => {
    if (!confirmedAppt) return;
    const stamp = (d, t) => d.replace(/-/g, '') + 'T' + t.replace(':', '') + '00';
    const icsContent = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Batool Clinic//Appointment//EN',
      'BEGIN:VEVENT',
      `UID:${confirmedAppt.reference}@batoolclinic.com`,
      `DTSTAMP:${stamp(confirmedAppt.date, '09:00')}`,
      `DTSTART;TZID=Asia/Kolkata:${stamp(confirmedAppt.date, confirmedAppt.startTime)}`,
      `DTEND;TZID=Asia/Kolkata:${stamp(confirmedAppt.date, confirmedAppt.endTime)}`,
      `SUMMARY:Batool Clinic - Token #${confirmedAppt.tokenNumber}`,
      'LOCATION:Beside Sangeeta Milk Dairy, Gandhi Chowk, Nagothane 402106',
      `DESCRIPTION:Appointment with Dr. Mohammad Amanulla Rahatwilkar (M.B.B.S.)\\nPatient: ${confirmedAppt.name}\\nReference: ${confirmedAppt.reference}`,
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `BatoolClinic_${confirmedAppt.reference}.ics`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const resetBookingForm = () => {
    setConfirmedAppt(null);
    setSelectedSlot(null);
    setFormData({
      name: '',
      phone: '',
      email: '',
      age: '',
      gender: '',
      reason: ''
    });
    if (onClearPrefill) onClearPrefill();
  };

  return (
    <section className="py-16 md:py-24 bg-white border-b border-gray-100" id="booking-section">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Title */}
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-clinic-tint text-clinic-primary text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5 text-clinic-red" />
            <span>Fast &bull; Confirmed Token &bull; No Double Booking</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-serif font-bold text-clinic-dark">
            Book Your Doctor Visit
          </h2>
          <p className="text-gray-600 text-sm md:text-base">
            Choose your preferred date, select an open 15-minute consultation slot, and receive instant token confirmation on WhatsApp and Screen.
          </p>
        </div>

        {/* If Confirmation Card is Active */}
        {confirmedAppt ? (
          <div className="max-w-2xl mx-auto bg-gradient-to-b from-clinic-tint/30 to-white rounded-3xl p-6 sm:p-10 border-2 border-clinic-primary/30 shadow-2xl space-y-6 text-center animate-fade-in">
            <div className="w-16 h-16 bg-clinic-primary text-white rounded-full mx-auto flex items-center justify-center shadow-md">
              <CheckCircle className="w-8 h-8 text-clinic-tint" />
            </div>

            <div className="space-y-1">
              <span className="text-xs font-bold text-clinic-primary uppercase tracking-widest">
                Appointment Confirmed
              </span>
              <h3 className="text-2xl sm:text-3xl font-serif font-bold text-clinic-dark">
                Thank You, {confirmedAppt.name}!
              </h3>
              <p className="text-sm text-gray-600">
                Your consultation with Dr. Mohammad Amanulla Rahatwilkar is confirmed.
              </p>
            </div>

            {/* Token Badge */}
            <div className="bg-white rounded-2xl p-5 border border-clinic-light/60 shadow-sm flex flex-col sm:flex-row items-center justify-around gap-4">
              <div>
                <div className="text-xs text-gray-500 font-semibold uppercase">Daily Token No.</div>
                <div className="text-4xl font-bold font-serif text-clinic-primary">
                  #{confirmedAppt.tokenNumber}
                </div>
              </div>

              <div className="hidden sm:block w-px h-12 bg-gray-200" />

              <div>
                <div className="text-xs text-gray-500 font-semibold uppercase">Booking Reference</div>
                <div className="text-2xl font-bold tracking-wider font-mono text-clinic-dark">
                  {confirmedAppt.reference}
                </div>
              </div>

              <div className="hidden sm:block w-px h-12 bg-gray-200" />

              <div>
                <div className="text-xs text-gray-500 font-semibold uppercase">Scheduled Time</div>
                <div className="text-lg font-bold text-clinic-red">
                  {confirmedAppt.date} &bull; {confirmedAppt.startTime}
                </div>
              </div>
            </div>

            {/* Crucial Instructions */}
            <div className="text-xs text-gray-600 text-left bg-amber-50 border border-amber-200 p-4 rounded-xl space-y-1">
              <p className="font-bold text-amber-900">Patient Instructions:</p>
              <ul className="list-disc pl-4 space-y-0.5 text-amber-800">
                <li>Please arrive at the clinic <strong>5 minutes before {confirmedAppt.startTime}</strong>.</li>
                <li>Show Reference code <strong>{confirmedAppt.reference}</strong> at reception.</li>
                <li>Bring previous medical reports or prescription slips if you have any.</li>
              </ul>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
              {/* WhatsApp Button */}
              <a
                href={`https://wa.me/918779622311?text=${encodeURIComponent(
                  `*Batool Clinic Appointment Confirmed*\nName: ${confirmedAppt.name}\nToken: #${confirmedAppt.tokenNumber}\nRef: ${confirmedAppt.reference}\nDate: ${confirmedAppt.date} at ${confirmedAppt.startTime}\nDoctor: Dr. Mohammad Amanulla Rahatwilkar`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-md transition"
              >
                <Share2 className="w-4 h-4" />
                <span>Confirm on WhatsApp (+91 87796 22311)</span>
              </a>

              <button
                onClick={handleDownloadCalendar}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-white border border-gray-300 hover:bg-gray-50 text-gray-800 font-bold text-sm shadow-sm transition"
              >
                <Download className="w-4 h-4 text-clinic-primary" />
                <span>Add to Calendar</span>
              </button>
            </div>

            <div className="pt-2">
              <button
                onClick={resetBookingForm}
                className="inline-flex items-center gap-1.5 text-xs text-clinic-primary hover:underline font-semibold"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Book Another Appointment</span>
              </button>
            </div>
          </div>
        ) : (
          /* Main 3-Step Booking Form */
          <div className="max-w-4xl mx-auto bg-clinic-bg rounded-3xl p-6 sm:p-10 border border-gray-200 shadow-xl space-y-8">
            <form onSubmit={handleFormSubmit} className="space-y-8">
              
              {/* STEP 1: DATE PICKER */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="w-7 h-7 rounded-full bg-clinic-primary text-white text-xs font-bold flex items-center justify-center">
                      1
                    </span>
                    <h3 className="text-base sm:text-lg font-bold text-clinic-dark">
                      Select Appointment Date
                    </h3>
                  </div>
                  <span className="text-xs text-gray-500 font-medium hidden sm:inline">
                    Advance booking up to 30 days
                  </span>
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-4">
                  <div className="relative w-full sm:w-72">
                    <input
                      type="date"
                      value={selectedDate}
                      min={new Date().toISOString().slice(0, 10)}
                      onChange={(e) => setSelectedDate(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 bg-white border border-gray-300 rounded-xl font-medium text-sm text-clinic-dark focus:ring-2 focus:ring-clinic-primary focus:border-clinic-primary transition outline-none shadow-sm cursor-pointer"
                    />
                    <CalendarIcon className="w-4 h-4 text-clinic-primary absolute left-3.5 top-3.5 pointer-events-none" />
                  </div>

                  <div className="text-xs text-gray-500 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-clinic-primary" />
                    <span>Sundays are weekly off. Morning &amp; Evening sessions run Mon–Sat.</span>
                  </div>
                </div>
              </div>

              {/* STEP 2: TIME SLOTS */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="w-7 h-7 rounded-full bg-clinic-primary text-white text-xs font-bold flex items-center justify-center">
                      2
                    </span>
                    <h3 className="text-base sm:text-lg font-bold text-clinic-dark">
                      Choose Consultation Slot
                    </h3>
                  </div>
                  {slotsData.availableCount > 0 && (
                    <span className="text-xs bg-emerald-100 text-emerald-800 font-bold px-2.5 py-0.5 rounded-full">
                      {slotsData.availableCount} Slots Available
                    </span>
                  )}
                </div>

                {loadingSlots ? (
                  <div className="py-8 text-center text-sm text-gray-500 flex items-center justify-center gap-2">
                    <div className="w-4 h-4 border-2 border-clinic-primary border-t-transparent rounded-full animate-spin" />
                    <span>Fetching live availability for {selectedDate}...</span>
                  </div>
                ) : slotError ? (
                  <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-center gap-2">
                    <AlertCircle className="w-5 h-5 flex-shrink-0" />
                    <span>{slotError}</span>
                  </div>
                ) : (
                  <div className="space-y-6 pt-2">
                    
                    {/* Morning Session */}
                    <div className="bg-white rounded-2xl p-4 sm:p-5 border border-gray-200 space-y-3">
                      <div className="flex items-center justify-between pb-2 border-b border-gray-100">
                        <div className="flex items-center gap-2 text-sm font-bold text-clinic-dark">
                          <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                          <span>Morning Session (9:30 AM – 2:00 PM)</span>
                        </div>
                        <span className="text-xs text-gray-500">18 Slots &bull; 15 mins</span>
                      </div>

                      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
                        {slotsData.morning.map((slot) => {
                          const isSelected = selectedSlot?.start === slot.start;
                          return (
                            <button
                              type="button"
                              key={slot.start}
                              disabled={!slot.available}
                              onClick={() => setSelectedSlot(slot)}
                              className={`py-2 px-1 text-xs font-bold rounded-lg transition-all text-center ${
                                isSelected
                                  ? 'bg-clinic-primary text-white shadow-md ring-2 ring-clinic-primary ring-offset-1'
                                  : slot.available
                                  ? 'bg-clinic-tint/50 text-clinic-dark hover:bg-clinic-tint hover:border-clinic-primary border border-clinic-light/50'
                                  : 'bg-gray-100 text-gray-400 cursor-not-allowed line-through'
                              }`}
                              title={slot.available ? 'Click to select' : slot.reason || 'Booked'}
                            >
                              {slot.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Lunch Break Notice */}
                    <div className="bg-amber-50 border border-amber-200/80 rounded-xl p-3 flex items-center justify-center gap-2 text-xs font-semibold text-amber-900">
                      <Clock className="w-4 h-4 text-amber-700" />
                      <span>Clinic Closed for Lunch Break: 2:00 PM – 4:00 PM</span>
                    </div>

                    {/* Evening Session */}
                    <div className="bg-white rounded-2xl p-4 sm:p-5 border border-gray-200 space-y-3">
                      <div className="flex items-center justify-between pb-2 border-b border-gray-100">
                        <div className="flex items-center gap-2 text-sm font-bold text-clinic-dark">
                          <span className="w-2.5 h-2.5 rounded-full bg-clinic-primary" />
                          <span>Evening Session (4:00 PM – 8:30 PM)</span>
                        </div>
                        <span className="text-xs text-gray-500">18 Slots &bull; 15 mins</span>
                      </div>

                      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
                        {slotsData.evening.map((slot) => {
                          const isSelected = selectedSlot?.start === slot.start;
                          return (
                            <button
                              type="button"
                              key={slot.start}
                              disabled={!slot.available}
                              onClick={() => setSelectedSlot(slot)}
                              className={`py-2 px-1 text-xs font-bold rounded-lg transition-all text-center ${
                                isSelected
                                  ? 'bg-clinic-primary text-white shadow-md ring-2 ring-clinic-primary ring-offset-1'
                                  : slot.available
                                  ? 'bg-clinic-tint/50 text-clinic-dark hover:bg-clinic-tint hover:border-clinic-primary border border-clinic-light/50'
                                  : 'bg-gray-100 text-gray-400 cursor-not-allowed line-through'
                              }`}
                              title={slot.available ? 'Click to select' : slot.reason || 'Booked'}
                            >
                              {slot.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                  </div>
                )}
              </div>

              {/* STEP 3: PATIENT DETAILS */}
              <div className="space-y-4 pt-2">
                <div className="flex items-center gap-2.5">
                  <span className="w-7 h-7 rounded-full bg-clinic-primary text-white text-xs font-bold flex items-center justify-center">
                    3
                  </span>
                  <h3 className="text-base sm:text-lg font-bold text-clinic-dark">
                    Enter Patient Information
                  </h3>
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
                        value={formData.name}
                        onChange={handleInputChange}
                        placeholder="e.g. Farhan Tolkar"
                        maxLength={80}
                        required
                        className="w-full pl-9 pr-3.5 py-2.5 bg-white border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-clinic-primary focus:border-clinic-primary outline-none"
                      />
                      <User className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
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
                        name="phone"
                        value={formData.phone}
                        onChange={handleInputChange}
                        placeholder="e.g. 8779622311"
                        maxLength={15}
                        required
                        className="w-full pl-9 pr-3.5 py-2.5 bg-white border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-clinic-primary focus:border-clinic-primary outline-none"
                      />
                      <Phone className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                    </div>
                  </div>

                  {/* Email */}
                  <div className="sm:col-span-2 space-y-1">
                    <label className="text-xs font-bold text-gray-700">
                      Patient Email Address <span className="text-clinic-red">*</span>
                    </label>
                    <div className="relative">
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        placeholder="e.g. patient@gmail.com"
                        maxLength={120}
                        required
                        className="w-full pl-9 pr-3.5 py-2.5 bg-white border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-clinic-primary focus:border-clinic-primary outline-none"
                      />
                      <Mail className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                    </div>
                  </div>

                  {/* Age */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-700">
                      Age <span className="text-gray-400 font-normal">(Years, optional)</span>
                    </label>
                    <input
                      type="number"
                      name="age"
                      min={0}
                      max={120}
                      value={formData.age}
                      onChange={handleInputChange}
                      placeholder="e.g. 32"
                      className="w-full px-3.5 py-2.5 bg-white border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-clinic-primary focus:border-clinic-primary outline-none"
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
                      className="w-full px-3.5 py-2.5 bg-white border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-clinic-primary focus:border-clinic-primary outline-none cursor-pointer"
                    >
                      <option value="">Prefer not to state</option>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                    </select>
                  </div>

                  {/* Reason */}
                  <div className="sm:col-span-2 space-y-1">
                    <label className="text-xs font-bold text-gray-700">
                      Reason for Consultation / Health Problem <span className="text-gray-400 font-normal">(Optional)</span>
                    </label>
                    <div className="relative">
                      <textarea
                        name="reason"
                        value={formData.reason}
                        onChange={handleInputChange}
                        rows={2}
                        maxLength={300}
                        placeholder="e.g. High fever for 2 days, chest congestion, BP check, or wound dressing"
                        className="w-full pl-9 pr-3.5 py-2.5 bg-white border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-clinic-primary focus:border-clinic-primary outline-none resize-none"
                      />
                      <MessageSquare className="w-4 h-4 text-gray-400 absolute left-3 top-3.5" />
                    </div>
                  </div>
                </div>

              </div>

              {/* Selected Slot Summary Strip */}
              {selectedSlot && (
                <div className="p-4 rounded-xl bg-clinic-tint/60 border border-clinic-light/60 flex flex-wrap items-center justify-between gap-3 text-sm">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-clinic-primary" />
                    <span>Booking for <strong>{selectedDate}</strong> at <strong className="text-clinic-dark font-serif text-base">{selectedSlot.label}</strong></span>
                  </div>
                  <span className="text-xs font-bold text-clinic-primary bg-white px-2.5 py-1 rounded-full border border-clinic-light">
                    15 Min Consultation
                  </span>
                </div>
              )}

              {/* Error Box */}
              {submitError && (
                <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 flex-shrink-0" />
                  <span>{submitError}</span>
                </div>
              )}

              {/* Submit Button */}
              <div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-4 px-8 rounded-full bg-clinic-primary hover:bg-clinic-dark text-white font-bold text-base shadow-lg hover:shadow-xl transition-all transform active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {submitting ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Confirming Consultation Token...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle className="w-5 h-5 text-clinic-tint" />
                      <span>Confirm Appointment &bull; Get Token</span>
                    </>
                  )}
                </button>
                <p className="text-center text-xs text-gray-500 mt-2">
                  Free online token reservation. No advance fee required. Show token at reception.
                </p>
              </div>

            </form>
          </div>
        )}

      </div>
    </section>
  );
}

