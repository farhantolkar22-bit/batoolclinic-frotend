import React from 'react';
import { Calendar, Award, Clock, MapPin, CheckCircle2, ShieldCheck, HeartPulse } from 'lucide-react';

export default function Hero({ onOpenBooking }) {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-clinic-tint/30 via-white to-clinic-bg pt-8 pb-16 md:pt-14 md:pb-24 border-b border-gray-100">
      {/* Decorative background blurs */}
      <div className="absolute top-0 right-0 -mr-24 -mt-24 w-96 h-96 rounded-full bg-clinic-light/20 blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 -ml-24 -mb-24 w-96 h-96 rounded-full bg-clinic-tint/40 blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          
          {/* Left Column: Doctor & Clinic Highlights */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            {/* Pill */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-clinic-tint border border-clinic-light/50 text-clinic-dark text-xs font-semibold shadow-sm">
              <span className="w-2 h-2 rounded-full bg-clinic-red animate-pulse" />
              <span>Online Appointments Now Open &bull; Nagothane</span>
            </div>

            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-serif font-bold text-clinic-dark leading-tight">
              Compassionate Healthcare,{' '}
              <span className="text-clinic-primary italic underline decoration-clinic-light/60 decoration-wavy decoration-2">
                Close to Home.
              </span>
            </h1>

            <div className="p-4 md:p-5 rounded-2xl bg-white border border-clinic-light/40 shadow-sm space-y-2">
              <div className="flex flex-wrap items-center gap-2 justify-center lg:justify-start">
                <span className="text-lg md:text-xl font-bold text-clinic-dark">
                  Dr. Mohammad Amanulla Rahatwilkar
                </span>
                <span className="bg-clinic-primary/10 text-clinic-primary font-bold text-xs px-2.5 py-0.5 rounded-full">
                  M.B.B.S.
                </span>
              </div>
              <p className="text-sm font-semibold text-clinic-red">
                Family Physician &amp; Surgeon &bull; Reg. No. 2020042955
              </p>
              <p className="text-sm text-gray-600 leading-relaxed">
                With <strong>over 10 years of clinical and surgical experience</strong>, Dr. Rahatwilkar provides dedicated care for colds, fevers, diabetes, hypertension, asthma, precision suturing, and emergency minor surgical procedures.
              </p>
            </div>

            {/* Quick check facts */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2 text-left">
              <div className="flex items-start gap-2 p-3 rounded-xl bg-white/80 border border-gray-100 shadow-sm">
                <Clock className="w-4 h-4 text-clinic-primary mt-0.5 flex-shrink-0" />
                <div>
                  <div className="text-xs font-bold text-gray-900">OPD Timings</div>
                  <div className="text-[11px] text-gray-600">9:30 AM – 2:00 PM<br/>4:00 PM – 8:30 PM</div>
                </div>
              </div>

              <div className="flex items-start gap-2 p-3 rounded-xl bg-white/80 border border-gray-100 shadow-sm">
                <HeartPulse className="w-4 h-4 text-clinic-red mt-0.5 flex-shrink-0" />
                <div>
                  <div className="text-xs font-bold text-gray-900">15-Min Slots</div>
                  <div className="text-[11px] text-gray-600">Dedicated doctor time, zero double booking</div>
                </div>
              </div>

              <div className="flex items-start gap-2 p-3 rounded-xl bg-white/80 border border-gray-100 shadow-sm col-span-2 sm:col-span-1">
                <MapPin className="w-4 h-4 text-clinic-primary mt-0.5 flex-shrink-0" />
                <div>
                  <div className="text-xs font-bold text-gray-900">Gandhi Chowk</div>
                  <div className="text-[11px] text-gray-600">Beside Sangeeta Dairy, Nagothane</div>
                </div>
              </div>
            </div>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row items-center gap-3 pt-2 justify-center lg:justify-start">
              <button
                onClick={onOpenBooking}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-3.5 text-base font-bold text-white bg-clinic-primary hover:bg-clinic-dark rounded-full shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-0.5 active:translate-y-0"
              >
                <Calendar className="w-5 h-5 text-clinic-tint" />
                <span>Book Appointment Online</span>
              </button>
              
              <a
                href="#specialties"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-clinic-dark bg-white border border-clinic-light hover:bg-clinic-tint/30 rounded-full transition"
              >
                <span>View Specialities &amp; Care</span>
              </a>
            </div>

          </div>

          {/* Right Column: High Quality Visual Showcase of Clinic */}
          <div className="lg:col-span-5 relative">
            <div className="relative mx-auto max-w-md lg:max-w-none">
              
              {/* Main Clinic Card */}
              <div className="relative rounded-3xl overflow-hidden shadow-2xl border-4 border-white bg-white group">
                <img
                  src="/assets/clinic-front.jpg"
                  alt="Batool Clinic Front Entrance, Nagothane"
                  className="w-full h-[380px] sm:h-[420px] object-cover group-hover:scale-105 transition-transform duration-500"
                />
                
                {/* Gradient overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-clinic-dark/85 via-clinic-dark/20 to-transparent" />

                {/* Top Clinic Status Tag */}
                <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-full flex items-center gap-2 shadow-sm text-xs font-bold text-clinic-dark">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                  <span>Dawakhaana &bull; Clean &amp; Modern Clinic</span>
                </div>

                {/* Bottom Content on Image */}
                <div className="absolute bottom-4 left-4 right-4 text-white p-2">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs uppercase tracking-wider text-clinic-tint font-bold">
                      Family Physician &amp; Minor Surgery
                    </span>
                    <span className="text-xs bg-clinic-red text-white font-bold px-2 py-0.5 rounded">
                      Reg: 2020042955
                    </span>
                  </div>
                  <h3 className="text-xl font-serif font-bold text-white mb-1">
                    Batool Clinic, Nagothane
                  </h3>
                  <p className="text-xs text-gray-200 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-clinic-light flex-shrink-0" />
                    <span>Nitya Chandra Darshan Society, Gandhi Chowk</span>
                  </p>
                </div>
              </div>

              {/* Floating Doctor Experience Badge */}
              <div className="absolute -bottom-6 -left-4 sm:-left-6 bg-white rounded-2xl p-4 shadow-xl border border-clinic-light/50 flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-xl bg-clinic-primary text-white flex items-center justify-center font-bold font-serif text-xl shadow-inner">
                  10+
                </div>
                <div>
                  <div className="text-xs uppercase tracking-wider text-gray-500 font-bold">
                    Years Experience
                  </div>
                  <div className="text-sm font-bold text-clinic-dark">
                    Dr. M. A. Rahatwilkar
                  </div>
                  <div className="text-[11px] text-clinic-primary font-medium">
                    M.B.B.S. Surgeon
                  </div>
                </div>
              </div>

              {/* Floating Verified Badge */}
              <div className="absolute -top-4 -right-4 sm:-right-6 bg-white/95 backdrop-blur-md rounded-2xl p-3 shadow-lg border border-gray-100 flex items-center gap-2 text-xs font-bold text-clinic-dark">
                <ShieldCheck className="w-5 h-5 text-clinic-primary" />
                <span>Verified Reg. Doctor</span>
              </div>

            </div>
          </div>

        </div>
      </div>
    </section>
  );
}

