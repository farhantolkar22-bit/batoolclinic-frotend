'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { AlertCircle, RotateCcw, Home } from 'lucide-react';

export default function ErrorBoundary({ error, reset }) {
  useEffect(() => {
    console.error('Unhandled UI exception in Next.js:', error);
  }, [error]);

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-16">
      <div className="max-w-md w-full bg-white rounded-3xl p-8 border border-red-100 shadow-xl text-center space-y-6">
        <div className="w-16 h-16 bg-red-50 text-clinic-red rounded-full mx-auto flex items-center justify-center">
          <AlertCircle className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-serif font-bold text-clinic-dark">
            Temporary System Notice
          </h2>
          <p className="text-xs text-gray-600 leading-relaxed">
            An unexpected error occurred while loading this page. Please refresh or return to the clinic homepage.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            onClick={() => reset()}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-clinic-primary text-white text-xs font-bold hover:bg-clinic-dark transition shadow"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Try Again</span>
          </button>
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-clinic-bg text-clinic-dark text-xs font-bold hover:bg-clinic-tint transition border border-gray-200"
          >
            <Home className="w-3.5 h-3.5" />
            <span>Clinic Home</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
