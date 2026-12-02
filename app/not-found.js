import React from 'react';
import Link from 'next/link';
import { Stethoscope, Home, Calendar } from 'lucide-react';

export const metadata = {
  title: 'Page Not Found (404)',
  description: 'The requested page on Batool Clinic could not be found.',
  robots: {
    index: false,
    follow: false,
  },
};

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-16">
      <div className="max-w-md w-full bg-white rounded-3xl p-8 border border-gray-200/80 shadow-xl text-center space-y-6">
        <div className="w-16 h-16 bg-clinic-tint text-clinic-primary rounded-full mx-auto flex items-center justify-center shadow-inner">
          <Stethoscope className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <span className="text-[11px] font-bold uppercase tracking-widest text-clinic-red">
            404 &bull; Page Not Found
          </span>
          <h1 className="text-3xl font-serif font-bold text-clinic-dark">
            Page Does Not Exist
          </h1>
          <p className="text-xs text-gray-600 leading-relaxed">
            The page you requested could not be located. You can navigate back to the home page or book a doctor consultation.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-clinic-primary text-white text-xs font-bold hover:bg-clinic-dark transition shadow"
          >
            <Home className="w-3.5 h-3.5" />
            <span>Go to Home</span>
          </Link>
          <Link
            href="/book"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-clinic-tint text-clinic-primary text-xs font-bold hover:bg-clinic-light/40 transition"
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Book Appointment</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
