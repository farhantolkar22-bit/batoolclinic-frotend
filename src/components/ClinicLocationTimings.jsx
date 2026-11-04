import React from 'react';
import { MapPin, Phone, Mail, Clock, ExternalLink, ShieldCheck } from 'lucide-react';

export default function ClinicLocationTimings() {
  return (
    <section className="py-16 md:py-24 bg-clinic-bg border-b border-gray-100" id="location">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Title */}
        <div className="text-center max-w-2xl mx-auto mb-14 space-y-3">
          <div className="text-xs uppercase tracking-widest font-bold text-clinic-red">
            Find &amp; Visit Us
          </div>
          <h2 className="text-3xl sm:text-4xl font-serif font-bold text-clinic-dark">
            Clinic Location &amp; OPD Timings
          </h2>
          <p className="text-gray-600 text-sm md:text-base">
            Conveniently situated at Gandhi Chowk, Nagothane, easily accessible from all neighboring villages and towns in Raigad.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Details Cards */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Address Card */}
            <div className="bg-white rounded-2xl p-6 border border-gray-200/80 shadow-sm space-y-4">
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-clinic-tint text-clinic-primary flex items-center justify-center flex-shrink-0 mt-0.5">
                  <MapPin className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500">
                    Clinic Address
                  </h4>
                  <p className="text-sm font-semibold text-clinic-dark leading-relaxed">
                    Near Apla Bazaar, Beside Sangeeta Milk Dairy,<br />
                    Nitya Chandra Darshan Society, Gandhi Chowk,<br />
                    Nagothane, Raigad, Maharashtra — 402106
                  </p>
                </div>
              </div>

              <div className="pt-2">
                <a
                  href="https://www.google.com/maps/search/?api=1&query=Batool+Clinic+Gandhi+Chowk+Nagothane+Raigad+402106"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-clinic-tint/60 hover:bg-clinic-tint text-clinic-dark text-xs font-bold transition border border-clinic-light/40"
                >
                  <span>Open in Google Maps</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            {/* Direct Contact Card */}
            <div className="bg-white rounded-2xl p-6 border border-gray-200/80 shadow-sm space-y-4">
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-clinic-tint text-clinic-primary flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Phone className="w-5 h-5 text-clinic-red" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500">
                    Phone &amp; WhatsApp
                  </h4>
                  <p className="text-sm font-bold text-clinic-dark">
                    <a href="tel:+918779622311" className="hover:text-clinic-primary transition">
                      +91 87796 22311
                    </a>
                  </p>
                  <p className="text-xs text-gray-500">
                    Available during OPD hours for urgent queries &amp; appointments.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 pt-2 border-t border-gray-100">
                <div className="w-10 h-10 rounded-xl bg-clinic-tint text-clinic-primary flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Mail className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500">
                    Official Email
                  </h4>
                  <p className="text-sm font-bold text-clinic-dark">
                    <a href="mailto:dr.mohammed999777@gmail.com" className="hover:text-clinic-primary transition break-all">
                      dr.mohammed999777@gmail.com
                    </a>
                  </p>
                </div>
              </div>
            </div>

            {/* Timings Table */}
            <div className="bg-white rounded-2xl p-6 border border-gray-200/80 shadow-sm space-y-4">
              <div className="flex items-center gap-2 pb-2 border-b border-gray-100">
                <Clock className="w-5 h-5 text-clinic-primary" />
                <h4 className="text-sm font-bold text-clinic-dark uppercase tracking-wider">
                  OPD Schedule
                </h4>
              </div>

              <div className="space-y-2.5 text-xs">
                <div className="flex items-center justify-between py-1 border-b border-gray-50">
                  <span className="font-semibold text-gray-700">Morning Session</span>
                  <span className="font-bold text-clinic-dark">9:30 AM – 2:00 PM</span>
                </div>
                
                <div className="flex items-center justify-between py-1 bg-amber-50/70 p-2 rounded-lg text-amber-900 border border-amber-200/60">
                  <span className="font-bold">Lunch Break</span>
                  <span className="font-semibold">2:00 PM – 4:00 PM (Closed)</span>
                </div>

                <div className="flex items-center justify-between py-1 border-b border-gray-50">
                  <span className="font-semibold text-gray-700">Evening Session</span>
                  <span className="font-bold text-clinic-dark">4:00 PM – 8:30 PM</span>
                </div>

                <div className="flex items-center justify-between py-1 text-rose-700">
                  <span className="font-semibold">Sunday</span>
                  <span className="font-bold">Closed (Weekly Off)</span>
                </div>
              </div>
            </div>

          </div>

          {/* Right Column: Google Maps Embed & Visuals */}
          <div className="lg:col-span-7">
            <div className="bg-white rounded-3xl p-4 border border-gray-200/80 shadow-md space-y-4">
              
              <div className="relative w-full h-[380px] sm:h-[460px] rounded-2xl overflow-hidden border border-gray-200">
                <iframe
                  title="Batool Clinic Location Gandhi Chowk Nagothane"
                  src="https://maps.google.com/maps?q=Gandhi+Chowk,+Nagothane,+Maharashtra+402106&t=&z=16&ie=UTF8&iwloc=&output=embed"
                  className="w-full h-full border-0"
                  allowFullScreen=""
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />

                {/* Overlay Card on top of map */}
                <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-md p-3 rounded-xl border border-gray-200 shadow-md max-w-xs text-xs space-y-1">
                  <div className="font-bold text-clinic-dark flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-clinic-red" />
                    <span>Batool Clinic &bull; Gandhi Chowk</span>
                  </div>
                  <div className="text-[11px] text-gray-600">
                    Beside Sangeeta Milk Dairy &bull; Dr. Rahatwilkar
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-2 text-xs text-gray-600">
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-clinic-primary flex-shrink-0" />
                  <span>Ample nearby two-wheeler parking available at Gandhi Chowk</span>
                </div>
                <a
                  href="https://www.google.com/maps/search/?api=1&query=Batool+Clinic+Gandhi+Chowk+Nagothane+Raigad+402106"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold text-clinic-primary hover:underline flex items-center gap-1"
                >
                  <span>Get Driving Directions</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>

            </div>
          </div>

        </div>

      </div>
    </section>
  );
}

