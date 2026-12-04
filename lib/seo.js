/**
 * Central verified SEO, Healthcare E-E-A-T, and Schema.org configuration for Batool Clinic.
 * All doctor credentials, clinic timings, address, and services are verified against backend/config/clinic.js.
 */

export const CLINIC_INFO = {
  name: 'Batool Clinic',
  legalName: 'Batool Clinic - Family Physician & Outpatient Surgery Center',
  tagline: 'Your Health, Our Priority',
  doctor: {
    name: 'Dr. Mohammad Amanulla Rahatwilkar',
    shortName: 'Dr. M. A. Rahatwilkar',
    qualification: 'M.B.B.S.',
    designation: 'Family Physician & Surgeon',
    experienceYears: 10,
    regNo: '2020042955',
    registryBody: 'Maharashtra Medical Council (MMC)',
  },
  contact: {
    phoneE164: '+918779622311',
    phoneDisplay: '+91 87796 22311',
    email: 'batool.clinic26@gmail.com',
  },
  address: {
    street: 'Near Apla Bazaar, Beside Sangeeta Milk Dairy, Nitya Chandra Darshan Society, Gandhi Chowk',
    locality: 'Nagothane',
    district: 'Raigad',
    state: 'Maharashtra',
    postalCode: '402106',
    country: 'IN',
    full: 'Near Apla Bazaar, Beside Sangeeta Milk Dairy, Nitya Chandra Darshan Society, Gandhi Chowk, Nagothane, Raigad, Maharashtra 402106',
  },
  mapUrl: 'https://maps.app.goo.gl/cUfenABsusq3E81y7',
  geo: {
    latitude: 18.5438683,
    longitude: 73.1350624,
  },
  openingHours: [
    { days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], opens: '09:30', closes: '14:00' },
    { days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], opens: '16:30', closes: '21:00' },
  ],
  specialties: [
    'General Checkup & Health Screening',
    'Suturing & Minor Surgical Procedures',
    'Cold, Cough, Flu & Acute Fevers',
    'Diabetes Treatment & Glucose Care',
    'Emergency First Aid Treatment',
    'Hypertension (High BP) Management',
    'Asthma Treatment & Nebulization',
    'Skin Infection & Dermatological Care',
  ],
};

export function getSiteUrl() {
  const configured = (process.env.NEXT_PUBLIC_SITE_URL || '').trim().replace(/\/+$/, '');
  if (configured) return configured;

  const vercelUrl = (process.env.VERCEL_URL || '').trim().replace(/\/+$/, '');
  if (vercelUrl) {
    return vercelUrl.startsWith('http') ? vercelUrl : `https://${vercelUrl}`;
  }

  return 'http://localhost:3000';
}

export function buildPageMetadata({
  title,
  description,
  path = '/',
  keywords = [],
  noIndex = false,
}) {
  const siteUrl = getSiteUrl();
  const normalizedPath = path === '/' ? '/' : `/${path.replace(/^\/+|\/+$/g, '')}`;
  const canonicalUrl = `${siteUrl}${normalizedPath === '/' ? '' : normalizedPath}`;

  return {
    title,
    description,
    ...(keywords.length > 0 ? { keywords } : {}),
    alternates: {
      canonical: canonicalUrl,
    },
    robots: noIndex
      ? {
          index: false,
          follow: false,
          nocache: true,
          noarchive: true,
          googleBot: {
            index: false,
            follow: false,
            noimageindex: true,
          },
        }
      : {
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
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: CLINIC_INFO.name,
      locale: 'en_IN',
      type: 'website',
      images: [
        {
          url: `${siteUrl}/assets/og-clinic.png`,
          width: 1200,
          height: 630,
          alt: `${CLINIC_INFO.name} — ${CLINIC_INFO.doctor.name} (${CLINIC_INFO.doctor.qualification}), Nagothane`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [`${siteUrl}/assets/og-clinic.png`],
    },
  };
}

export function buildClinicJsonLd() {
  const siteUrl = getSiteUrl();
  return {
    '@context': 'https://schema.org',
    '@type': 'MedicalClinic',
    '@id': `${siteUrl}/#clinic`,
    name: CLINIC_INFO.name,
    description:
      'Outpatient clinic in Gandhi Chowk, Nagothane providing general consultations, minor surgical wound suturing, acute fever care, diabetes, blood pressure, asthma nebulization, and dermatological care.',
    url: siteUrl,
    telephone: CLINIC_INFO.contact.phoneE164,
    email: CLINIC_INFO.contact.email,
    image: `${siteUrl}/assets/clinic-storefront.jpg`,
    logo: `${siteUrl}/assets/logo.png`,
    hasMap: CLINIC_INFO.mapUrl,
    geo: {
      '@type': 'GeoCoordinates',
      latitude: CLINIC_INFO.geo.latitude,
      longitude: CLINIC_INFO.geo.longitude,
    },
    medicalSpecialty: [
      'PrimaryCare',
      'GeneralPractice',
      'FamilyMedicine',
      'Surgical',
      'Dermatology',
    ],
    address: {
      '@type': 'PostalAddress',
      streetAddress: CLINIC_INFO.address.street,
      addressLocality: CLINIC_INFO.address.locality,
      addressRegion: CLINIC_INFO.address.state,
      postalCode: CLINIC_INFO.address.postalCode,
      addressCountry: CLINIC_INFO.address.country,
    },
    areaServed: {
      '@type': 'Place',
      name: 'Nagothane, Raigad, Maharashtra',
    },
    openingHoursSpecification: CLINIC_INFO.openingHours.map((slot) => ({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: slot.days,
      opens: slot.opens,
      closes: slot.closes,
    })),
    employee: {
      '@type': 'Physician',
      '@id': `${siteUrl}/about#physician`,
      name: CLINIC_INFO.doctor.name,
      honorificSuffix: CLINIC_INFO.doctor.qualification,
      jobTitle: CLINIC_INFO.doctor.designation,
      identifier: {
        '@type': 'PropertyValue',
        name: CLINIC_INFO.doctor.registryBody,
        value: CLINIC_INFO.doctor.regNo,
      },
      url: `${siteUrl}/about`,
      image: `${siteUrl}/assets/doctor.jpg`,
    },
    availableService: CLINIC_INFO.specialties.map((serviceName) => ({
      '@type': 'MedicalProcedure',
      name: serviceName,
    })),
    potentialAction: {
      '@type': 'ReserveAction',
      target: `${siteUrl}/book`,
      name: 'Book OPD Appointment',
    },
  };
}

export function buildPhysicianJsonLd() {
  const siteUrl = getSiteUrl();
  return {
    '@context': 'https://schema.org',
    '@type': 'Physician',
    '@id': `${siteUrl}/about#physician`,
    name: CLINIC_INFO.doctor.name,
    honorificSuffix: CLINIC_INFO.doctor.qualification,
    jobTitle: CLINIC_INFO.doctor.designation,
    description:
      'M.B.B.S. Family Physician & Surgeon with over 10 years of outpatient clinical and minor surgical experience serving Nagothane and Raigad district.',
    medicalSpecialty: ['FamilyMedicine', 'PrimaryCare', 'GeneralPractice'],
    identifier: {
      '@type': 'PropertyValue',
      name: CLINIC_INFO.doctor.registryBody,
      value: CLINIC_INFO.doctor.regNo,
    },
    telephone: CLINIC_INFO.contact.phoneE164,
    email: CLINIC_INFO.contact.email,
    image: `${siteUrl}/assets/doctor.jpg`,
    url: `${siteUrl}/about`,
    worksFor: {
      '@id': `${siteUrl}/#clinic`,
    },
    address: {
      '@type': 'PostalAddress',
      streetAddress: CLINIC_INFO.address.street,
      addressLocality: CLINIC_INFO.address.locality,
      addressRegion: CLINIC_INFO.address.state,
      postalCode: CLINIC_INFO.address.postalCode,
      addressCountry: CLINIC_INFO.address.country,
    },
  };
}

export function buildSpecialtiesJsonLd() {
  const siteUrl = getSiteUrl();
  return {
    '@context': 'https://schema.org',
    '@type': 'MedicalWebPage',
    url: `${siteUrl}/specialties`,
    name: 'Clinical Specialities & Outpatient Treatments — Batool Clinic Nagothane',
    about: {
      '@id': `${siteUrl}/#clinic`,
    },
    author: {
      '@id': `${siteUrl}/about#physician`,
    },
    reviewedBy: {
      '@id': `${siteUrl}/about#physician`,
    },
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: CLINIC_INFO.specialties.map((item, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: item,
      })),
    },
  };
}

export function buildContactJsonLd() {
  const siteUrl = getSiteUrl();
  return {
    '@context': 'https://schema.org',
    '@type': 'ContactPage',
    url: `${siteUrl}/contact`,
    name: 'Clinic Location, Map & OPD Timings — Batool Clinic Nagothane',
    mainEntity: {
      '@id': `${siteUrl}/#clinic`,
    },
  };
}

export function buildBookingJsonLd() {
  const siteUrl = getSiteUrl();
  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    url: `${siteUrl}/book`,
    name: 'Book OPD Appointment Online — Batool Clinic Nagothane',
    about: {
      '@id': `${siteUrl}/#clinic`,
    },
    potentialAction: {
      '@type': 'ReserveAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${siteUrl}/book`,
        actionPlatform: [
          'http://schema.org/DesktopWebPlatform',
          'http://schema.org/MobileWebPlatform',
        ],
      },
      result: {
        '@type': 'Reservation',
        name: 'Batool Clinic OPD Consultation Slot',
      },
    },
  };
}

export function buildBreadcrumbJsonLd(items = []) {
  const siteUrl = getSiteUrl();
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: `${siteUrl}${item.path === '/' ? '' : item.path}`,
    })),
  };
}
