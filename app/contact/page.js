import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  ExternalLink,
  ShieldCheck,
  Calendar,
  Navigation,
  Compass,
  AlertTriangle,
  Building,
} from 'lucide-react';
import JsonLd from '../../components/JsonLd';
import {
  buildPageMetadata,
  buildContactJsonLd,
  buildBreadcrumbJsonLd,
} from '../../lib/seo';

export const metadata = buildPageMetadata({
  title: 'Clinic Location, Map & OPD Timings — Gandhi Chowk, Nagothane',
  description:
    'Visit Batool Clinic near Apla Bazaar, Beside Sangeeta Milk Dairy, Nitya Chandra Darshan Society, Gandhi Chowk, Nagothane 402106. Morning OPD 9:30 AM–2:00 PM (Mon–Sat), Evening OPD 4:30 PM–9:00 PM (Mon–Sun Open). Call +91 87796 22311.',
  path: '/contact',
  keywords: [
    'Batool Clinic Address',
    'Batool Clinic Gandhi Chowk Nagothane',
    'Batool Clinic Timings',
    'Doctor Phone Number Nagothane',
    'Raigad 402106 Clinic',
  ],
});

export default function ContactPage() {
  return (
    <>
      <JsonLd data={buildContactJsonLd()} />
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: 'Contact & Timings', path: '/contact' },
        ])}
      />

      <div className="pt-5 pb-12 sm:pt-7 sm:pb-14 md:pt-8 md:pb-16 space-y-10 sm:space-y-14">
        {/* =========================================================================
            PAGE HEADER
            ========================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-clinic-tint border border-clinic-light/60 text-clinic-dark text-xs font-bold">
            <MapPin className="w-3.5 h-3.5 text-clinic-red" />
            <span>Gandhi Chowk, Nagothane, Raigad</span>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold text-clinic-dark">
            Clinic Location &amp; OPD Timings
          </h1>

          <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
            Visit Batool Clinic in Nagothane for OPD consultations, wound suturing, and chronic disease management. Find exact directions, daily consultation hours, and direct doctor contact channels below.
          </p>
        </div>
      </section>

      {/* =========================================================================
          MAIN CONTACT & LOCATION GRID
          ========================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Clinic Contact Details & Timings (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Address & Landmark Card */}
            <div className="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-7 border border-gray-200/80 shadow-sm space-y-5">
              <div className="flex items-start gap-3.5 sm:gap-4">
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-clinic-tint text-clinic-primary flex items-center justify-center flex-shrink-0 shadow-inner">
                  <Building className="w-5 h-5 sm:w-6 sm:h-6 text-clinic-primary" />
                </div>
                <div className="space-y-1 min-w-0 flex-1">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-clinic-red block">
                    Exact Address &bull; Raigad
                  </span>
                  <h2 className="text-base sm:text-lg font-bold text-clinic-dark font-serif">
                    Batool Clinic (दवाखाना)
                  </h2>
                  <p className="text-xs sm:text-sm text-gray-700 leading-relaxed pt-1">
                    Near Apla Bazaar, Beside Sangeeta Milk Dairy,<br />
                    Nitya Chandra Darshan Society, Gandhi Chowk,<br />
                    Nagothane, Raigad, Maharashtra — <strong>402106</strong>
                  </p>
                </div>
              </div>

              {/* Landmark badges */}
              <div className="bg-clinic-bg p-3.5 rounded-2xl border border-gray-200/60 text-xs space-y-2">
                <div className="font-bold text-clinic-dark text-[11px] uppercase tracking-wider">
                  Key Surrounding Landmarks:
                </div>
                <div className="flex flex-wrap gap-2 text-[11px] text-gray-600">
                  <span className="bg-white px-2.5 py-1 rounded-lg border border-gray-200 font-medium">
                    &bull; Beside Sangeeta Milk Dairy
                  </span>
                  <span className="bg-white px-2.5 py-1 rounded-lg border border-gray-200 font-medium">
                    &bull; Near Apla Bazaar
                  </span>
                  <span className="bg-white px-2.5 py-1 rounded-lg border border-gray-200 font-medium">
                    &bull; Gandhi Chowk Center
                  </span>
                </div>
              </div>

              <div className="pt-1">
                <a
                  href="https://www.google.com/maps/search/?api=1&query=Batool+Clinic+Gandhi+Chowk+Nagothane+Raigad+402106"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 sm:px-5 rounded-2xl bg-clinic-primary hover:bg-clinic-dark text-white text-xs sm:text-sm font-bold shadow-md hover:shadow-lg transition text-center leading-snug"
                >
                  <Navigation className="w-4 h-4 text-clinic-tint shrink-0" />
                  <span>Navigate in Google Maps</span>
                  <ExternalLink className="w-3.5 h-3.5 opacity-80 shrink-0" />
                </a>
              </div>
            </div>

            {/* Direct Doctor & Clinic Contacts */}
            <div className="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-7 border border-gray-200/80 shadow-sm space-y-5">
              <h2 className="text-sm font-bold text-clinic-dark uppercase tracking-wider flex items-center gap-2 border-b border-gray-100 pb-3 font-sans">
                <Phone className="w-4 h-4 text-clinic-red" />
                <span>Direct Contact Channels</span>
              </h2>

              <div className="space-y-4 text-xs sm:text-sm">
                {/* Phone */}
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-clinic-tint text-clinic-primary flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Phone className="w-5 h-5 text-clinic-red" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-[11px] font-bold uppercase text-gray-500">
                      Mobile &amp; WhatsApp
                    </div>
                    <a
                      href="tel:+918779622311"
                      className="text-base font-bold text-clinic-dark hover:text-clinic-primary transition"
                    >
                      +91 87796 22311
                    </a>
                    <div className="text-xs text-gray-500 mt-0.5">
                      Doctor consultations &bull; WhatsApp booking confirmations
                    </div>
                  </div>
                </div>

                {/* Email */}
                <div className="flex items-start gap-3.5 pt-3 border-t border-gray-100">
                  <div className="w-10 h-10 rounded-xl bg-clinic-tint text-clinic-primary flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-[11px] font-bold uppercase text-gray-500">
                      Doctor Email
                    </div>
                    <a
                      href="mailto:batool.clinic26@gmail.com"
                      className="text-sm font-bold text-clinic-dark hover:text-clinic-primary transition break-all"
                    >
                      batool.clinic26@gmail.com
                    </a>
                    <div className="text-xs text-gray-500 mt-0.5">
                      Reports, medical summaries &amp; official correspondence
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* OPD Daily Timings Schedule */}
            <div className="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-7 border border-gray-200/80 shadow-sm space-y-4">
              <div className="flex items-center gap-2 pb-3 border-b border-gray-100">
                <Clock className="w-5 h-5 text-clinic-primary" />
                <h2 className="text-sm font-bold text-clinic-dark uppercase tracking-wider font-sans">
                  Daily Consultation Schedule
                </h2>
              </div>

              <div className="space-y-3 text-xs sm:text-sm">
                {/* Morning Session */}
                <div className="p-3.5 rounded-2xl bg-clinic-bg border border-gray-100 flex flex-wrap items-center justify-between gap-2.5">
                  <div>
                    <div className="font-bold text-clinic-dark">Morning OPD Session (Mon – Sat)</div>
                    <div className="text-xs text-gray-500">18 Slots &bull; 15 min consultations</div>
                  </div>
                  <div className="w-full sm:w-auto flex sm:block items-center justify-between gap-2 text-left sm:text-right">
                    <div className="font-bold text-clinic-primary font-mono whitespace-nowrap">9:30 AM – 2:00 PM</div>
                    <span className="inline-block text-[11px] bg-emerald-100 text-emerald-800 font-bold px-2.5 py-0.5 rounded-full sm:mt-0.5">
                      Open
                    </span>
                  </div>
                </div>

                {/* Afternoon Break - Closed */}
                <div className="p-3.5 rounded-2xl bg-amber-50/80 border border-amber-200/70 flex flex-wrap items-center justify-between gap-2.5 text-amber-900">
                  <div>
                    <div className="font-bold">Afternoon Lunch Break</div>
                    <div className="text-xs text-amber-800">Strictly no OPD consultations</div>
                  </div>
                  <div className="w-full sm:w-auto flex sm:block items-center justify-between gap-2 text-left sm:text-right">
                    <div className="font-bold font-mono whitespace-nowrap">2:00 PM – 4:30 PM</div>
                    <span className="inline-block text-[11px] bg-amber-200 text-amber-900 font-bold px-2.5 py-0.5 rounded-full sm:mt-0.5">
                      Closed
                    </span>
                  </div>
                </div>

                {/* Evening Session */}
                <div className="p-3.5 rounded-2xl bg-clinic-bg border border-gray-100 flex flex-wrap items-center justify-between gap-2.5">
                  <div>
                    <div className="font-bold text-clinic-dark">Evening OPD Session (Mon – Sun)</div>
                    <div className="text-xs text-gray-500">18 Slots &bull; 15 min consultations</div>
                  </div>
                  <div className="w-full sm:w-auto flex sm:block items-center justify-between gap-2 text-left sm:text-right">
                    <div className="font-bold text-clinic-primary font-mono whitespace-nowrap">4:30 PM – 9:00 PM</div>
                    <span className="inline-block text-[11px] bg-emerald-100 text-emerald-800 font-bold px-2.5 py-0.5 rounded-full sm:mt-0.5">
                      Open
                    </span>
                  </div>
                </div>

                {/* Sunday Schedule */}
                <div className="p-3.5 rounded-2xl bg-clinic-tint/50 border border-clinic-light/60 flex flex-wrap items-center justify-between gap-2.5 text-clinic-dark">
                  <div>
                    <div className="font-bold">Sunday Evening OPD</div>
                    <div className="text-xs text-gray-600">Morning closed &bull; Evening consultations open</div>
                  </div>
                  <div className="w-full sm:w-auto flex sm:block items-center justify-between gap-2 text-left sm:text-right">
                    <div className="font-bold text-clinic-primary font-mono whitespace-nowrap">4:30 PM – 9:00 PM</div>
                    <span className="inline-block text-[11px] bg-emerald-100 text-emerald-800 font-bold px-2.5 py-0.5 rounded-full sm:mt-0.5">
                      Open
                    </span>
                  </div>
                </div>
              </div>
            </div>

          </div>

          {/* Right Column: Google Maps Interactive Embed & Storefront (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Embedded Google Map */}
            <div className="bg-white rounded-3xl p-4 sm:p-5 border border-gray-200/80 shadow-md space-y-4">
              <div className="flex items-center justify-between px-2">
                <div className="flex items-center gap-2">
                  <Compass className="w-5 h-5 text-clinic-primary" />
                  <span className="font-bold text-xs uppercase tracking-wider text-clinic-dark">
                    Live Interactive Map &bull; Gandhi Chowk Nagothane
                  </span>
                </div>
                <span className="text-[11px] text-gray-500 hidden sm:inline">
                  Raigad, MH 402106
                </span>
              </div>

              <div className="relative w-full h-[280px] sm:h-[400px] lg:h-[460px] rounded-2xl overflow-hidden border border-gray-200 shadow-inner">
                <iframe
                  title="Batool Clinic Location Gandhi Chowk Nagothane"
                  src="https://maps.google.com/maps?q=Gandhi+Chowk,+Nagothane,+Maharashtra+402106&t=&z=16&ie=UTF8&iwloc=&output=embed"
                  className="w-full h-full border-0"
                  allowFullScreen=""
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>

              <div className="p-3.5 rounded-2xl bg-clinic-bg border border-gray-200/70 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 text-clinic-dark font-semibold">
                  <MapPin className="w-4 h-4 text-clinic-red flex-shrink-0" />
                  <span>Batool Clinic (दवाखाना) &bull; Beside Sangeeta Milk Dairy, Gandhi Chowk</span>
                </div>
                <span className="text-clinic-primary font-bold whitespace-nowrap">
                  Nagothane 402106
                </span>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-1 text-xs sm:text-[13px] text-gray-600">
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-clinic-primary flex-shrink-0" />
                  <span>Two-wheeler &amp; auto drop-off available right outside the clinic.</span>
                </div>
                <a
                  href="https://www.google.com/maps/search/?api=1&query=Batool+Clinic+Gandhi+Chowk+Nagothane+Raigad+402106"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold text-clinic-primary hover:text-clinic-dark hover:underline flex items-center gap-1 whitespace-nowrap"
                >
                  <span>Open Full Screen Map</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            {/* Clinic Storefront Photo Showcase */}
            <div className="bg-white rounded-3xl p-6 sm:p-7 border border-gray-200/80 shadow-sm space-y-4">
              <h2 className="text-sm font-bold text-clinic-dark uppercase tracking-wider flex items-center gap-2 font-sans">
                <Building className="w-4 h-4 text-clinic-primary" />
                <span>Clinic Storefront &amp; Entrance</span>
              </h2>

              <div className="rounded-2xl overflow-hidden border border-gray-200 shadow-sm relative group">
                <Image
                  src="/assets/clinic-front.jpg"
                  alt="Batool Clinic front board and entrance beside Sangeeta Milk Dairy at Gandhi Chowk, Nagothane"
                  width={768}
                  height={1024}
                  sizes="(max-width: 1024px) 100vw, 700px"
                  className="w-full h-72 sm:h-80 object-cover object-center group-hover:scale-105 transition duration-500"
                />
                <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent p-4 text-white text-xs sm:text-sm">
                  <div className="font-bold text-sm sm:text-base">Batool Clinic Signboard (दवाखाना)</div>
                  <div className="text-clinic-tint text-xs mt-0.5">
                    Look for the red cross signboard beside Sangeeta Milk Dairy at Gandhi Chowk.
                  </div>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                The clinic features a clean, air-ventilated waiting hall, sterile surgical suturing and examination cubicle, and structured queue scheduling for hassle-free consultations.
              </p>
            </div>

            {/* CTA Box */}
            <div className="p-6 rounded-3xl bg-clinic-tint/60 border border-clinic-light/60 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="space-y-1 text-center sm:text-left">
                <h3 className="font-bold text-sm text-clinic-dark font-serif">
                  Schedule your consultation in advance
                </h3>
                <p className="text-xs text-gray-600">
                  Book your preferred OPD time slot online in less than 60 seconds.
                </p>
              </div>
              <Link
                href="/book"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-clinic-primary hover:bg-clinic-dark text-white font-bold text-xs sm:text-sm shadow-md transition sm:whitespace-nowrap text-center"
              >
                <Calendar className="w-4 h-4 text-clinic-tint shrink-0" />
                <span>Book Appointment</span>
              </Link>
            </div>

          </div>

        </div>
      </section>

      {/* =========================================================================
          EMERGENCY NOTICE
          ========================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="p-5 rounded-2xl bg-rose-50 border border-rose-200/80 flex items-start gap-3.5 text-xs text-rose-900">
          <AlertTriangle className="w-5 h-5 text-clinic-red flex-shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h2 className="font-bold uppercase tracking-wider text-clinic-red text-[11px] font-sans">
              Critical Medical Emergency Advisory
            </h2>
            <p className="leading-relaxed">
              Batool Clinic provides primary care, outpatient wound suturing, and chronic illness consultations. For severe trauma, massive arterial hemorrhage, acute stroke symptoms, or cardiac arrest, please immediately rush the patient to the nearest multi-specialty hospital casualty with intensive emergency resuscitation facilities.
            </p>
          </div>
        </div>
      </section>

      </div>
    </>
  );
}
