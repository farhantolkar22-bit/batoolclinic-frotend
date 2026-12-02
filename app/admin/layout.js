import React from 'react';

export const metadata = {
  title: 'Doctor OPD Portal (Private)',
  description: 'Restricted clinical administration portal for Batool Clinic.',
  alternates: {
    canonical: null,
  },
  robots: {
    index: false,
    follow: false,
    nocache: true,
    noarchive: true,
    nosnippet: true,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true,
    },
  },
};

export default function AdminLayout({ children }) {
  return <>{children}</>;
}
