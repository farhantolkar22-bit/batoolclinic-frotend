import './globals.css';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || '').replace(/\/+$/, '');

export const metadata = {
  ...(siteUrl ? { metadataBase: new URL(siteUrl) } : {}),
  title: 'Batool Clinic • Dr. Mohammad Amanulla Rahatwilkar (M.B.B.S.) Nagothane',
  description:
    'Official website & OPD appointment booking for Batool Clinic, Gandhi Chowk, Nagothane. Dr. Mohammad Amanulla Rahatwilkar, Family Physician & Surgeon with 10 years experience.',
  keywords: [
    'Batool Clinic',
    'Dr Mohammad Amanulla Rahatwilkar',
    'Doctor Nagothane',
    'Clinic Nagothane',
    'Family Physician Nagothane',
    'OPD Nagothane',
    'Suturing Nagothane',
    'Gandhi Chowk Nagothane',
  ],
  authors: [{ name: 'Dr. Mohammad Amanulla Rahatwilkar' }],
  icons: {
    icon: '/assets/logo.png',
  },
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#235347',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col bg-clinic-bg text-gray-800 selection:bg-clinic-tint selection:text-clinic-dark">
        {/* Global Navigation Bar */}
        <Navbar />

        {/* Dynamic Route Pages (clip horizontal overflow here instead of html/body so sticky header & touch scroll stay native) */}
        <main className="flex-1 overflow-x-clip">{children}</main>

        {/* Global Clinic Footer */}
        <Footer />
      </body>
    </html>
  );
}
