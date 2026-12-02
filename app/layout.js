import './globals.css';
import { Plus_Jakarta_Sans, Playfair_Display } from 'next/font/google';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import JsonLd from '../components/JsonLd';
import GoogleAnalytics from '../components/GoogleAnalytics';
import { CLINIC_INFO, getSiteUrl, buildClinicJsonLd } from '../lib/seo';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-plus-jakarta',
  display: 'swap',
});

const playfairDisplay = Playfair_Display({
  subsets: ['latin'],
  weight: ['600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-playfair',
  display: 'swap',
});

const siteUrl = getSiteUrl();
const googleVerification = (process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || '').trim();

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${CLINIC_INFO.name} • ${CLINIC_INFO.doctor.name} (${CLINIC_INFO.doctor.qualification}) Nagothane`,
    template: `%s | ${CLINIC_INFO.name}`,
  },
  description:
    'Official website & OPD appointment booking for Batool Clinic, Gandhi Chowk, Nagothane. Dr. Mohammad Amanulla Rahatwilkar (M.B.B.S.), Family Physician & Surgeon with 10+ years experience.',
  keywords: [
    'Batool Clinic',
    'Batool Clinic Nagothane',
    'Dr Mohammad Amanulla Rahatwilkar',
    'Doctor in Nagothane',
    'Family Physician Nagothane',
    'OPD Nagothane',
    'Wound Suturing Nagothane',
    'Gandhi Chowk Nagothane Clinic',
  ],
  authors: [{ name: `${CLINIC_INFO.doctor.name} (${CLINIC_INFO.doctor.qualification})` }],
  creator: CLINIC_INFO.name,
  publisher: CLINIC_INFO.name,
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  alternates: {
    canonical: siteUrl,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
  ...(googleVerification ? { verification: { google: googleVerification } } : {}),
  openGraph: {
    title: `${CLINIC_INFO.name} • ${CLINIC_INFO.doctor.name} (${CLINIC_INFO.doctor.qualification})`,
    description:
      'Outpatient medical consultations, wound suturing, diabetes, blood pressure, fever & asthma care at Gandhi Chowk, Nagothane.',
    url: siteUrl,
    siteName: CLINIC_INFO.name,
    locale: 'en_IN',
    type: 'website',
    images: [
      {
        url: `${siteUrl}/assets/og-clinic.png`,
        width: 1200,
        height: 630,
        alt: `${CLINIC_INFO.name} — ${CLINIC_INFO.doctor.name} (${CLINIC_INFO.doctor.qualification})`,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${CLINIC_INFO.name} • Gandhi Chowk, Nagothane`,
    description:
      'Book OPD consultations online with Dr. Mohammad Amanulla Rahatwilkar (M.B.B.S.), Family Physician & Surgeon in Nagothane.',
    images: [`${siteUrl}/assets/og-clinic.png`],
  },
  icons: {
    icon: '/assets/logo.png',
    apple: '/assets/logo.png',
  },
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#235347',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${plusJakarta.variable} ${playfairDisplay.variable}`}>
      <body className="min-h-screen flex flex-col bg-clinic-bg text-gray-800 selection:bg-clinic-tint selection:text-clinic-dark">
        {/* Global Organization / MedicalClinic Structured Data */}
        <JsonLd data={buildClinicJsonLd()} />

        {/* Env-gated Google Analytics 4 */}
        <GoogleAnalytics />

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
