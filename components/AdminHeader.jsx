'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { Calendar, Users, Printer, LogOut } from 'lucide-react';

export default function AdminHeader({ onLogout, printLabel = 'Print Sheet' }) {
  const pathname = usePathname();
  const isBookings = pathname === '/admin';
  const isPatients = pathname === '/admin/patients';

  return (
    <div className="space-y-4">
      {/* Main Admin Banner */}
      <div className="bg-clinic-dark text-white rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-xl border border-white/10">
        <div className="flex items-start sm:items-center gap-4">
          <Link
            href="/"
            title="View Batool Clinic Website"
            className="bg-white p-1.5 sm:p-2 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-md hover:scale-105 transition-transform"
          >
            <Image
              src="/assets/logo.png"
              alt="Batool Clinic Logo"
              width={72}
              height={48}
              priority
              className="h-10 sm:h-12 w-auto object-contain"
            />
          </Link>
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-serif font-bold text-xl sm:text-2xl text-white">
                Batool Clinic &bull; Doctor OPD Portal
              </h1>
              <span className="bg-emerald-500/20 text-emerald-300 text-[11px] uppercase font-bold tracking-wider px-2.5 py-0.5 rounded-full border border-emerald-400/30">
                Active
              </span>
            </div>
            <p className="text-xs sm:text-sm text-clinic-tint font-medium">
              Dr. Mohammad Amanulla Rahatwilkar (M.B.B.S.) &bull; Reg. 2020042955
            </p>
            <p className="text-xs text-gray-300">
              Gandhi Chowk, Nagothane &bull; Phone: +91 87796 22311
            </p>
          </div>
        </div>

        <div className="w-full md:w-auto grid grid-cols-2 md:flex items-center gap-2.5 self-start md:self-center shrink-0">
          <button
            onClick={() => window.print()}
            className="px-3 sm:px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs sm:text-sm font-bold transition flex items-center justify-center gap-2 border border-white/10 text-center sm:whitespace-nowrap"
          >
            <Printer className="w-4 h-4 text-clinic-light shrink-0" />
            <span>{printLabel}</span>
          </button>

          <button
            onClick={onLogout}
            className="px-3 sm:px-4 py-2.5 rounded-xl bg-clinic-red hover:bg-rose-700 text-white text-xs sm:text-sm font-bold transition flex items-center justify-center gap-2 text-center sm:whitespace-nowrap shadow-sm"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Admin Portal Section Navigation */}
      <nav className="w-full md:w-auto bg-white p-1.5 rounded-2xl border border-gray-200 shadow-sm grid grid-cols-2 md:inline-flex gap-1.5">
        <Link
          href="/admin"
          className={`inline-flex items-center justify-center gap-1.5 sm:gap-2 px-2.5 sm:px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-center sm:whitespace-nowrap transition ${
            isBookings
              ? 'bg-clinic-primary text-white shadow-sm'
              : 'text-gray-600 hover:bg-clinic-bg hover:text-clinic-dark'
          }`}
        >
          <Calendar className="w-4 h-4 shrink-0" />
          <span>OPD Bookings</span>
        </Link>

        <Link
          href="/admin/patients"
          className={`inline-flex items-center justify-center gap-1.5 sm:gap-2 px-2.5 sm:px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-center sm:whitespace-nowrap transition ${
            isPatients
              ? 'bg-clinic-primary text-white shadow-sm'
              : 'text-gray-600 hover:bg-clinic-bg hover:text-clinic-dark'
          }`}
        >
          <Users className="w-4 h-4 shrink-0" />
          <span>Patient Details</span>
        </Link>
      </nav>
    </div>
  );
}
