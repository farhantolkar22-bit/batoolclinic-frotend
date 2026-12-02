import React from 'react';
import Link from 'next/link';
import { 
  Calendar, 
  Award, 
  Clock, 
  MapPin, 
  CheckCircle2, 
  HeartPulse, 
  ArrowRight
} from 'lucide-react';

export default function HomePage() {
  const quickSpecialties = [
    { title: 'General Checkup', desc: 'Comprehensive full-body health screening & vitals assessment.' },
    { title: 'Suturing & Minor Surgery', desc: 'Precision wound care, sterile stitches & outpatient surgical care.' },
    { title: 'Cold, Cough & Fever', desc: 'Rapid viral & infection diagnosis with targeted recovery therapy.' },
    { title: 'Diabetes Management', desc: 'Blood sugar tracking, dietary planning & chronic care control.' },
    { title: 'First Aid & Trauma Care', desc: 'Immediate attention for accidental cuts, sprains, burns & injuries.' },
    { title: 'Hypertension Treatment', desc: 'Continuous BP regulation & cardiovascular disease prevention.' },
  ];

  return (
    <div className="space-y-12 sm:space-y-16 md:space-y-24 pb-16">
      
      {/* =========================================================================
          HERO SECTION — FEATURING DR. RAHATWILKAR'S PORTRAIT & CLINIC PHOTOS
          ========================================================================= */}
      <section className="relative overflow-hidden bg-gradient-to-b from-clinic-tint/35 via-white to-clinic-bg pt-6 pb-12 sm:pt-10 sm:pb-16 lg:pt-14 lg:pb-24 border-b border-gray-100">
        
        {/* Decorative background blurs */}
        <div className="absolute top-0 right-0 -mr-24 -mt-24 w-96 h-96 rounded-full bg-clinic-light/25 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 -ml-24 -mb-24 w-96 h-96 rounded-full bg-clinic-tint/40 blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            
            {/* Left Column: Doctor Presentation & Quick Stats */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              
              {/* Status Pill */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-clinic-tint border border-clinic-light/50 text-clinic-dark text-xs font-semibold shadow-sm">
                <span className="w-2 h-2 rounded-full bg-clinic-red animate-pulse" />
                <span>Batool Clinic &bull; Gandhi Chowk, Nagothane</span>
              </div>

              {/* Main Headline */}
              <h1 className="text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-serif font-bold text-clinic-dark leading-[1.15]">
                Trusted Family Healthcare,{' '}
                <span className="text-clinic-primary italic underline decoration-clinic-light/70 decoration-wavy decoration-2 underline-offset-4">
                  Personalized Care.
                </span>
              </h1>

              {/* Doctor Card Banner */}
              <div className="p-6 rounded-2xl bg-white border border-clinic-light/50 shadow-sm space-y-3 text-left">
                <div className="flex flex-wrap items-center gap-2.5 justify-center lg:justify-start">
                  <h2 className="text-xl sm:text-2xl font-bold text-clinic-dark font-serif">
                    Dr. Mohammad Amanulla Rahatwilkar
                  </h2>
                  <span className="bg-clinic-tint text-clinic-primary font-bold text-xs px-3 py-1 rounded-full">
                    M.B.B.S.
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2 justify-center lg:justify-start text-xs sm:text-[13px] font-bold text-clinic-red">
                  <span>Family Physician &amp; Surgeon</span>
                  <span>&bull;</span>
                  <span>10+ Years Experience</span>
                  <span>&bull;</span>
                  <span className="bg-clinic-redSoft px-2.5 py-0.5 rounded-md text-clinic-red font-mono">
                    Reg. No: 2020042955
                  </span>
                </div>

                <p className="text-sm text-gray-600 leading-relaxed pt-1 text-center lg:text-left">
                  Dedicated to providing compassionate clinical diagnoses, minor surgical procedures, sterile wound stitching, diabetes &amp; blood pressure management, and emergency primary care for patients of all age groups.
                </p>
              </div>

              {/* Quick OPD facts */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-1 text-left">
                <div className="p-4 rounded-2xl bg-white border border-gray-200/80 shadow-sm flex flex-col justify-between">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-clinic-primary uppercase tracking-wider">
                    <Clock className="w-4 h-4 shrink-0" />
                    <span>Morning OPD</span>
                  </div>
                  <div className="text-sm font-bold text-clinic-dark mt-1.5">9:30 AM – 2:00 PM</div>
                  <div className="text-xs text-gray-500 mt-0.5">18 Slots &bull; 15 mins</div>
                </div>

                <div className="p-4 rounded-2xl bg-white border border-gray-200/80 shadow-sm flex flex-col justify-between">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-clinic-primary uppercase tracking-wider">
                    <Clock className="w-4 h-4 shrink-0" />
                    <span>Evening OPD</span>
                  </div>
                  <div className="text-sm font-bold text-clinic-dark mt-1.5">4:00 PM – 8:30 PM</div>
                  <div className="text-xs text-gray-500 mt-0.5">18 Slots &bull; 15 mins</div>
                </div>

                <div className="p-4 rounded-2xl bg-clinic-redSoft/60 border border-clinic-red/20 shadow-sm flex flex-col justify-between">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-clinic-red uppercase tracking-wider">
                    <HeartPulse className="w-4 h-4 shrink-0" />
                    <span>Direct Slot</span>
                  </div>
                  <div className="text-sm font-bold text-clinic-dark mt-1.5">Guaranteed Token</div>
                  <div className="text-xs text-gray-600 mt-0.5">No waiting in line</div>
                </div>
              </div>

              {/* Call to Actions */}
              <div className="flex flex-col sm:flex-row items-center gap-3.5 pt-2 justify-center lg:justify-start">
                <Link
                  href="/book"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-6 sm:px-7 py-3.5 text-sm sm:text-base font-bold text-white bg-clinic-primary hover:bg-clinic-dark rounded-full shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-0.5 active:translate-y-0 text-center whitespace-normal leading-snug"
                >
                  <Calendar className="w-5 h-5 text-clinic-tint shrink-0" />
                  <span>Book Appointment Online</span>
                </Link>
                
                <Link
                  href="/about"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-3.5 text-sm font-bold text-clinic-dark bg-white border border-clinic-light hover:bg-clinic-tint/40 rounded-full transition text-center whitespace-normal leading-snug"
                >
                  <span>Dr. Rahatwilkar&apos;s Profile</span>
                  <ArrowRight className="w-4 h-4 text-clinic-primary shrink-0" />
                </Link>
              </div>

            </div>

            {/* Right Column: Doctor Portrait + Clinic Storefront Photos */}
            <div className="lg:col-span-5 relative">
              <div className="relative mx-auto max-w-sm sm:max-w-md lg:max-w-none space-y-4">
                
                {/* DOCTOR IMAGE SHOWCASE CARD */}
                <div className="relative rounded-3xl overflow-hidden shadow-2xl border-4 border-white bg-white group">
                  <div className="aspect-[4/5] overflow-hidden bg-gradient-to-t from-clinic-dark via-gray-100 to-white relative">
                    <img
                      src="/assets/doctor.jpg"
                      alt="Dr. Mohammad Amanulla Rahatwilkar (M.B.B.S.)"
                      className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                    />

                    {/* Gradient Overlay for Text */}
                    <div className="absolute inset-0 bg-gradient-to-t from-clinic-dark/90 via-transparent to-transparent" />

                    {/* Verified Tag */}
                    <div className="absolute top-4 left-4 bg-white/95 backdrop-blur-md px-3 py-1.5 rounded-full flex items-center gap-2 shadow-sm text-xs font-bold text-clinic-dark">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                      <span>Dr. M. A. Rahatwilkar &bull; M.B.B.S.</span>
                    </div>

                    {/* Bottom Caption on Doctor Photo */}
                    <div className="absolute bottom-4 left-4 right-4 text-white">
                      <div className="text-xs uppercase tracking-wider text-clinic-tint font-bold">
                        Family Physician &amp; Surgeon
                      </div>
                      <h3 className="text-xl font-serif font-bold text-white">
                        Dr. Mohammad Amanulla Rahatwilkar
                      </h3>
                      <p className="text-xs text-gray-200">
                        10 Years Practical Surgical &amp; Clinical Experience &bull; Reg. 2020042955
                      </p>
                    </div>
                  </div>
                </div>

                {/* CLINIC FRONT STOREFRONT MINI SHOWCASE */}
                <div className="rounded-2xl overflow-hidden border border-gray-200/80 shadow-lg bg-white flex items-center gap-4 p-3.5 hover:shadow-xl transition">
                  <img
                    src="/assets/clinic-front.jpg"
                    alt="Batool Clinic Front Entrance, Gandhi Chowk, Nagothane"
                    className="w-24 h-20 rounded-xl object-cover flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0 space-y-0.5">
                    <div className="text-[11px] font-bold text-clinic-red uppercase tracking-wide">
                      Clinic Premises &bull; Gandhi Chowk
                    </div>
                    <div className="text-sm font-bold text-clinic-dark truncate">
                      Batool Clinic (दवाखाना)
                    </div>
                    <div className="text-xs text-gray-600 truncate">
                      Beside Sangeeta Milk Dairy, Nagothane
                    </div>
                    <Link href="/contact" className="text-xs font-bold text-clinic-primary hover:underline pt-0.5 inline-block">
                      View Timings &amp; Location Map &rarr;
                    </Link>
                  </div>
                </div>

                {/* Floating Experience Badge */}
                <div className="absolute top-3 right-3 sm:-top-3 sm:-right-3 bg-clinic-primary text-white rounded-2xl px-3.5 py-2.5 shadow-xl border-2 border-white flex items-center gap-2 z-20">
                  <Award className="w-5 h-5 text-clinic-tint" />
                  <div>
                    <div className="text-xs font-extrabold leading-tight">10+ Years</div>
                    <div className="text-[10px] text-clinic-tint uppercase tracking-wider">Experience</div>
                  </div>
                </div>

              </div>
            </div>

          </div>
        </div>
      </section>

      {/* =========================================================================
          KEY CLINICAL SPECIALTIES HIGHLIGHT
          ========================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-4 mb-10 pb-4 border-b border-gray-200">
          <div className="space-y-1">
            <div className="text-xs uppercase tracking-widest font-bold text-clinic-red">
              Outpatient Services
            </div>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-clinic-dark">
              Core Specialities at Batool Clinic
            </h2>
          </div>
          <Link
            href="/specialties"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-clinic-primary hover:text-clinic-dark hover:underline whitespace-nowrap"
          >
            <span>Explore All 8 Specialities</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {quickSpecialties.map((item, idx) => (
            <div
              key={idx}
              className="p-6 sm:p-7 rounded-2xl bg-white border border-gray-200/80 hover:border-clinic-primary/60 shadow-sm hover:shadow-md transition group flex flex-col justify-between"
            >
              <div className="space-y-2.5">
                <div className="w-10 h-10 rounded-xl bg-clinic-tint text-clinic-primary flex items-center justify-center font-bold text-sm">
                  0{idx + 1}
                </div>
                <h3 className="font-bold text-lg text-clinic-dark group-hover:text-clinic-primary transition">
                  {item.title}
                </h3>
                <p className="text-sm text-gray-600 leading-relaxed">
                  {item.desc}
                </p>
              </div>

              <div className="pt-4 mt-5 border-t border-gray-100">
                <Link
                  href={`/book?reason=${encodeURIComponent(item.title)}`}
                  className="text-xs sm:text-sm font-bold text-clinic-red hover:underline flex items-center justify-between"
                >
                  <span>Book for this</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* =========================================================================
          DOCTOR EXPERIENCE TEASER SECTION
          ========================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-clinic-dark to-clinic-primary text-white rounded-3xl p-8 sm:p-12 shadow-xl relative overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            
            <div className="lg:col-span-8 space-y-4">
              <span className="inline-block bg-clinic-red text-white text-xs font-bold uppercase tracking-wider px-3.5 py-1 rounded-full">
                Professional Physician &amp; Surgeon
              </span>

              <h2 className="text-2xl sm:text-3xl font-serif font-bold text-white">
                Dr. Mohammad Amanulla Rahatwilkar (M.B.B.S.)
              </h2>

              <p className="text-sm sm:text-base text-gray-100/90 leading-relaxed">
                With a 10-year dedicated clinical career, Dr. Rahatwilkar combines deep clinical knowledge in treating fevers, respiratory infections, diabetes, and hypertension, along with outpatient surgical expertise in trauma suturing and emergency wound management.
              </p>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5 text-xs sm:text-sm text-clinic-tint pt-2">
                <span className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Maharashtra Medical Council (MMC) Registered</span>
                </span>
                <span className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Outpatient Minor Surgeries &amp; Suturing</span>
                </span>
                <span className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Family Healthcare For All Ages</span>
                </span>
              </div>
            </div>

            <div className="lg:col-span-4 flex flex-col items-center lg:items-end justify-center">
              <Link
                href="/about"
                className="w-full sm:w-auto inline-flex items-center justify-center px-6 sm:px-8 py-3.5 rounded-full bg-white text-clinic-dark hover:bg-clinic-tint font-bold text-sm shadow-md transition text-center whitespace-normal leading-snug"
              >
                Read Full Doctor Profile &rarr;
              </Link>
            </div>

          </div>
        </div>
      </section>

      {/* =========================================================================
          QUICK BOOKING BANNER
          ========================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
        <div className="p-6 sm:p-12 rounded-3xl bg-clinic-tint/50 border border-clinic-light/60 space-y-4">
          <h2 className="text-2xl sm:text-3xl font-serif font-bold text-clinic-dark">
            Ready to Schedule Your Consultation?
          </h2>
          <p className="text-sm text-gray-600 max-w-xl mx-auto">
            Book an appointment online in less than 60 seconds with instant WhatsApp confirmation.
          </p>
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/book"
              className="w-full sm:w-auto inline-flex items-center justify-center px-6 sm:px-8 py-3.5 bg-clinic-primary hover:bg-clinic-dark text-white font-bold text-sm sm:text-base rounded-full shadow-lg transition text-center whitespace-normal leading-snug"
            >
              Choose Date &amp; Time Slot
            </Link>
          </div>
        </div>
      </section>

    </div>
  );
}
