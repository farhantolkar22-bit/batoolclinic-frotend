'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { Phone, Mail, MapPin, ShieldCheck } from 'lucide-react';

export default function Footer() {
  const pathname = usePathname();

  // Hide site footer on Admin Panel routes
  if (pathname?.startsWith('/admin')) {
    return null;
  }

  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-clinic-dark text-white pt-12 sm:pt-14 pb-8 border-t border-clinic-primary/40 overflow-x-clip">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          
          {/* Brand info */}
          <div className="sm:col-span-2 lg:col-span-4 space-y-4">
            <div className="flex items-center gap-3">
              <Image
                src="/assets/logo.png"
                alt="Batool Clinic Nagothane Logo"
                width={72}
                height={48}
                className="h-12 w-auto bg-white p-1 rounded-lg shadow-sm"
              />
              <div>
                <span className="font-serif text-2xl font-bold tracking-tight text-white block leading-tight">
                  Batool Clinic
                </span>
                <span className="text-xs sm:text-sm text-clinic-tint font-medium">
                  Your Health, Our Priority
                </span>
              </div>
            </div>

            <p className="text-sm text-gray-200/90 leading-relaxed max-w-md">
              Providing skilled family medicine, emergency trauma response, chronic disease management, and minor surgical care with compassion in Nagothane.
            </p>

            <div className="text-xs sm:text-sm text-clinic-light leading-relaxed">
              <strong className="text-white">Dr. Mohammad Amanulla Rahatwilkar</strong> &bull; M.B.B.S.<br />
              Family Physician &amp; Surgeon &bull; Reg. No. 2020042955
            </div>
          </div>

          {/* Quick Page Links */}
          <nav aria-label="Footer navigation" className="lg:col-span-2 space-y-3 text-sm text-gray-200">
            <h2 className="text-xs font-bold text-clinic-tint uppercase tracking-wider font-sans">
              Navigation
            </h2>
            <ul className="space-y-2">
              <li><Link href="/" className="hover:text-clinic-tint transition">Home</Link></li>
              <li><Link href="/about" className="hover:text-clinic-tint transition">About Doctor</Link></li>
              <li><Link href="/specialties" className="hover:text-clinic-tint transition">Specialities</Link></li>
              <li><Link href="/book" className="hover:text-white transition font-bold text-clinic-tint">Book Appointment</Link></li>
              <li><Link href="/contact" className="hover:text-clinic-tint transition">Contact &amp; Timings</Link></li>
              <li><Link href="/admin" className="hover:text-clinic-tint transition">Doctor Portal</Link></li>
            </ul>
          </nav>

          {/* Quick Contacts */}
          <div className="lg:col-span-3 space-y-3.5 text-sm text-gray-200">
            <h2 className="text-xs font-bold text-clinic-tint uppercase tracking-wider font-sans">
              Contact &amp; Location
            </h2>
            
            <p className="flex items-start gap-2.5 leading-relaxed">
              <MapPin className="w-4 h-4 text-clinic-light flex-shrink-0 mt-1" />
              <a
                href="https://maps.app.goo.gl/cUfenABsusq3E81y7"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white transition"
              >
                Near Apla Bazaar, Beside Sangeeta Milk Dairy, Nitya Chandra Darshan Society, Gandhi Chowk, Nagothane 402106
              </a>
            </p>

            <p className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-clinic-red flex-shrink-0" />
              <a href="tel:+918779622311" className="hover:text-white transition font-bold whitespace-nowrap">
                +91 87796 22311
              </a>
            </p>

            <p className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-clinic-light flex-shrink-0" />
              <a href="mailto:batool.clinic26@gmail.com" className="hover:text-white transition break-all text-xs sm:text-sm">
                batool.clinic26@gmail.com
              </a>
            </p>
          </div>

          {/* OPD Hours */}
          <div className="lg:col-span-3 space-y-3 text-sm text-gray-200">
            <h2 className="text-xs font-bold text-clinic-tint uppercase tracking-wider font-sans">
              OPD Timings
            </h2>
            <div className="space-y-2 text-xs sm:text-sm">
              <p><strong className="text-white">Morning (Mon–Sun, Except Fri):</strong> 9:30 AM – 2:00 PM</p>
              <p className="text-amber-300"><strong>Afternoon Break:</strong> 2:00 PM – 4:30 PM</p>
              <p><strong className="text-white">Evening (Mon–Sun):</strong> 4:30 PM – 9:00 PM</p>
              <p className="text-emerald-300"><strong>Friday:</strong> Open 4:30 PM – 9:00 PM (Evening Only)</p>
            </div>

            <div className="pt-1">
              <Link
                href="/admin"
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-clinic-tint transition text-xs font-semibold border border-white/10"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Doctor Login</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-clinic-primary/50 pt-6 flex flex-col sm:flex-row justify-between items-center text-xs sm:text-sm text-gray-300 gap-3 text-center sm:text-left">
          <p>&copy; {currentYear} Batool Clinic, Nagothane. All rights reserved.</p>
          <p className="flex flex-wrap items-center justify-center gap-1.5">
            <span>Official Healthcare Portal</span>
            <span>&bull;</span>
            <span className="text-clinic-tint font-medium">Dr. Mohammad Amanulla Rahatwilkar (M.B.B.S.)</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
