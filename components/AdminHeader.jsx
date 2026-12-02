'use client';

import React from 'react';
import Link from 'next/link';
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
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-clinic-primary flex items-center justify-center text-clinic-tint font-bold text-xl flex-shrink-0 shadow-inner">
            BC
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-serif font-bold text-xl sm:text-2xl text-white">
                Batool Clinic &bull; Doctor OPD Portal
              </h1>
              <span className="bg-emerald-500/20 text-emerald-300 text-[10px] uppercase font-bold tracking-wider px-2.5 py-0.5 rounded-full border border-emerald-400/30">
                Active
              </span>
            </div>
            <p className="text-xs text-clinic-tint mt-0.5">
              Dr. Mohammad Amanulla Rahatwilkar (M.B.B.S.) &bull; Reg. 2020042955
            </p>
            <p className="text-[11px] text-gray-300">
              Gandhi Chowk, Nagothane &bull; Phone: +91 87796 22311
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start md:self-center">
          <button
            onClick={() => window.print()}
            className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition flex items-center gap-2 border border-white/10"
          >
            <Printer className="w-3.5 h-3.5 text-clinic-light" />
            <span>{printLabel}</span>
          </button>

          <button
            onClick={onLogout}
            className="px-4 py-2 rounded-xl bg-rose-600/80 hover:bg-rose-600 text-white text-xs font-bold transition flex items-center gap-2"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Admin Portal Section Navigation */}
      <nav className="bg-white p-2 rounded-2xl border border-gray-200 shadow-sm inline-flex flex-wrap gap-2">
        <Link
          href="/admin"
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition ${
            isBookings
              ? 'bg-clinic-primary text-white shadow'
              : 'text-gray-600 hover:bg-clinic-bg hover:text-clinic-dark'
          }`}
        >
          <Calendar className="w-4 h-4" />
          <span>OPD Bookings</span>
        </Link>

        <Link
          href="/admin/patients"
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition ${
            isPatients
              ? 'bg-clinic-primary text-white shadow'
              : 'text-gray-600 hover:bg-clinic-bg hover:text-clinic-dark'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Patient / User Details</span>
        </Link>
      </nav>
    </div>
  );
}
