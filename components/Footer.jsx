'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Phone, Mail, MapPin, ShieldCheck } from 'lucide-react';

export default function Footer() {
  const pathname = usePathname();

  // Hide site footer on Admin Panel & Login pages
  if (pathname?.startsWith('/admin') || pathname?.startsWith('/login')) {
    return null;
  }

  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-clinic-dark text-white pt-14 pb-8 border-t border-clinic-primary/40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          
          {/* Brand info */}
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-3">
              <img
                src="/assets/logo.png"
                alt="Batool Clinic"
                className="h-12 w-auto bg-white p-1 rounded-lg"
              />
              <div>
                <span className="font-serif text-2xl font-bold tracking-tight text-white block">
                  Batool Clinic
                </span>
                <span className="text-xs text-clinic-tint font-medium">
                  Your Health, Our Priority
                </span>
              </div>
            </div>

            <p className="text-xs text-gray-300 leading-relaxed max-w-sm">
              Providing skilled family medicine, emergency trauma response, chronic disease management, and minor surgical care with compassion in Nagothane.
            </p>

            <div className="text-xs text-clinic-light">
              <strong>Dr. Mohammad Amanulla Rahatwilkar</strong> &bull; M.B.B.S.<br />
              Family Physician &amp; Surgeon &bull; Reg. No. 2020042955
            </div>
          </div>

          {/* Quick Page Links */}
          <div className="md:col-span-2 space-y-2 text-xs text-gray-300">
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-2">
              Navigation
            </h4>
            <ul className="space-y-1.5">
              <li><Link href="/" className="hover:text-clinic-tint transition">Home</Link></li>
              <li><Link href="/about" className="hover:text-clinic-tint transition">About Doctor</Link></li>
              <li><Link href="/specialties" className="hover:text-clinic-tint transition">Specialities</Link></li>
              <li><Link href="/book" className="hover:text-clinic-tint transition font-bold text-clinic-tint">Book Appointment</Link></li>
              <li><Link href="/contact" className="hover:text-clinic-tint transition">Contact &amp; Timings</Link></li>
              <li><Link href="/admin" className="hover:text-clinic-tint transition">Doctor Portal</Link></li>
            </ul>
          </div>

          {/* Quick Contacts */}
          <div className="md:col-span-3 space-y-3 text-xs text-gray-300">
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-2">
              Contact &amp; Location
            </h4>
            
            <p className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-clinic-light flex-shrink-0 mt-0.5" />
              <span>Near Apla Bazaar, Beside Sangeeta Milk Dairy, Nitya Chandra Darshan Society, Gandhi Chowk, Nagothane 402106</span>
            </p>

            <p className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-clinic-red flex-shrink-0" />
              <a href="tel:+918779622311" className="hover:text-white transition font-bold">
                +91 87796 22311
              </a>
            </p>

            <p className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-clinic-light flex-shrink-0" />
              <a href="mailto:dr.mohammed999777@gmail.com" className="hover:text-white transition break-all">
                dr.mohammed999777@gmail.com
              </a>
            </p>
          </div>

          {/* OPD Hours */}
          <div className="md:col-span-2 space-y-2 text-xs text-gray-300">
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-2">
              OPD Timings
            </h4>
            <p><strong>Morning:</strong><br />9:30 AM – 2:00 PM</p>
            <p className="text-amber-300"><strong>Lunch Break:</strong><br />2:00 PM – 4:00 PM</p>
            <p><strong>Evening:</strong><br />4:00 PM – 8:30 PM</p>
            <p className="text-rose-300"><strong>Sunday:</strong> Closed</p>

            <div className="pt-2">
              <Link
                href="/admin"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-clinic-tint transition text-[11px] font-semibold"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Doctor Login</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-clinic-primary/50 pt-6 flex flex-col sm:flex-row justify-between items-center text-xs text-gray-400 gap-3">
          <p>&copy; {currentYear} Batool Clinic, Nagothane. All rights reserved.</p>
          <p className="flex items-center gap-1">
            <span>Official Healthcare Portal</span>
            <span>&bull;</span>
            <span className="text-clinic-tint">Dr. Mohammad Amanulla Rahatwilkar (M.B.B.S.)</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
