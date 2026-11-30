import React from 'react';

export default function Loading() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-4">
      <div className="w-12 h-12 border-4 border-clinic-tint border-t-clinic-primary rounded-full animate-spin" />
      <p className="text-xs font-semibold uppercase tracking-wider text-clinic-primary">
        Loading Batool Clinic...
      </p>
    </div>
  );
}
