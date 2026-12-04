import React, { Suspense } from 'react';
import { Sparkles } from 'lucide-react';
import BookingClient from '../../components/BookingClient';
import JsonLd from '../../components/JsonLd';
import {
  buildPageMetadata,
  buildBookingJsonLd,
  buildBreadcrumbJsonLd,
} from '../../lib/seo';

export const metadata = buildPageMetadata({
  title: 'Book OPD Appointment Online — Dr. Rahatwilkar Nagothane',
  description:
    'Book an OPD consultation slot online at Batool Clinic, Gandhi Chowk, Nagothane. Morning OPD 9:30 AM – 2:00 PM (Mon–Sun, Except Fri) & Evening OPD 4:30 PM – 9:00 PM (Mon–Sun Open). Free online reservation.',
  path: '/book',
  keywords: [
    'Book Appointment Batool Clinic',
    'Doctor Appointment Nagothane',
    'OPD Booking Nagothane',
    'Dr Rahatwilkar Appointment',
    'Batool Clinic Timings',
  ],
});

export default function BookAppointmentPage() {
  return (
    <>
      <JsonLd data={buildBookingJsonLd()} />
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: 'Book Appointment', path: '/book' },
        ])}
      />

      <div className="pt-5 pb-10 sm:pt-7 sm:pb-12 md:pt-8 md:pb-14 bg-clinic-bg min-h-[85vh]">
        <div className="max-w-4xl mx-auto px-3 sm:px-6 lg:px-8 space-y-6 sm:space-y-8">
        {/* Title Header (SSR for SEO) */}
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <div className="inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-2xl sm:rounded-full bg-clinic-tint text-clinic-primary text-xs font-bold uppercase tracking-wider max-w-full text-center leading-snug">
            <Sparkles className="w-3.5 h-3.5 text-clinic-red shrink-0" />
            <span>Direct Appointment Booking &bull; Dr. Rahatwilkar (M.B.B.S.)</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-serif font-bold text-clinic-dark">
            Book Clinic Consultation
          </h1>
          <p className="text-gray-600 text-sm md:text-base">
            Select your consultation date and preferred OPD session. Your appointment and patient details are sent directly to Dr. Rahatwilkar&apos;s clinic portal.
          </p>
        </div>

        <Suspense
          fallback={
            <div className="min-h-[40vh] flex items-center justify-center">
              <div className="w-10 h-10 border-4 border-clinic-tint border-t-clinic-primary rounded-full animate-spin" />
            </div>
          }
        >
          <BookingClient />
        </Suspense>
        </div>
      </div>
    </>
  );
}
