import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Calendar,
  CheckCircle2,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import JsonLd from '../../components/JsonLd';
import {
  buildPageMetadata,
  buildPhysicianJsonLd,
  buildBreadcrumbJsonLd,
} from '../../lib/seo';

export const metadata = buildPageMetadata({
  title: 'About Dr. Mohammad Amanulla Rahatwilkar (M.B.B.S.)',
  description:
    'Medical credentials, 10+ years clinical and minor surgical experience, MMC Reg. No. 2020042955, and family healthcare philosophy of Dr. Mohammad Amanulla Rahatwilkar at Batool Clinic, Nagothane.',
  path: '/about',
  keywords: [
    'Dr Mohammad Amanulla Rahatwilkar',
    'MMC Reg 2020042955',
    'MBBS Doctor Nagothane',
    'Family Physician Raigad',
    'Batool Clinic Doctor Profile',
  ],
});

export default function AboutPage() {
  const clinicalSkills = [
    {
      title: 'Precision Wound Suturing & Minor Surgical Care',
      desc: 'Expert clinical training in trauma wound closure, laceration suturing with minimal scarring, sterile incision and drainage of abscesses, cyst excision, and post-operative surgical wound dressings.'
    },
    {
      title: 'Comprehensive Diagnostic Physical Examinations',
      desc: 'Methodical diagnostic evaluation of complex symptoms, systemic examinations (cardiovascular, respiratory, neurological, gastrointestinal), and targeted investigation plans.'
    },
    {
      title: 'Diabetes, Hypertension & Metabolic Disorders',
      desc: 'Long-term glycemic monitoring, HbA1c optimization, personalized antihypertensive regimens, prevention of cardiovascular complications, and patient dietary counseling.'
    },
    {
      title: 'Acute Fever, Seasonal Illnesses & Infectious Diseases',
      desc: 'Rapid identification and protocol-driven treatment of viral fevers, typhoid, malaria, dengue, tonsillitis, pharyngitis, gastroenteritis, and seasonal influenza.'
    },
    {
      title: 'Asthma, Bronchitis & Respiratory Medicine',
      desc: 'On-site nebulization therapy for acute wheezing and breathlessness, inhaler counseling, chronic asthma management, and bronchitis relief.'
    },
    {
      title: 'Family, Pediatric & Geriatric Healthcare',
      desc: 'Caring, patient-centered consultations tailored to infants, young children, working adults, and elderly patients with multiple co-morbidities.'
    }
  ];

  return (
    <>
      <JsonLd data={buildPhysicianJsonLd()} />
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: 'About Doctor', path: '/about' },
        ])}
      />

      <div className="pt-5 pb-12 sm:pt-7 sm:pb-14 md:pt-8 md:pb-16 space-y-10 sm:space-y-14">
        {/* =========================================================================
            DOCTOR PROFILE HERO — HIGH-RES PORTRAIT & CREDENTIALS
            ========================================================================= */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-3xl border border-gray-200/80 shadow-xl overflow-hidden">
            <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
              
              {/* Left: Doctor Portrait Photo */}
              <div className="lg:col-span-5 bg-gradient-to-b from-clinic-tint/35 to-clinic-bg p-4 sm:p-6 flex items-center justify-center">
                <div className="relative rounded-2xl overflow-hidden shadow-2xl border-4 border-white max-w-sm w-full">
                  <Image
                    src="/assets/doctor.jpg"
                    alt="Dr. Mohammad Amanulla Rahatwilkar, M.B.B.S., Family Physician and Surgeon at Batool Clinic"
                    width={935}
                    height={1024}
                    priority
                    sizes="(max-width: 1024px) 100vw, 384px"
                    className="w-full h-auto object-cover object-top scale-[1.02] origin-bottom"
                  />
                
                {/* Floating Reg Badge */}
                <div className="absolute bottom-3 left-3 right-3 bg-white/95 backdrop-blur-md p-3.5 rounded-xl border border-gray-200 shadow-md text-xs sm:text-sm">
                  <div className="font-bold text-clinic-dark">
                    Dr. Mohammad Amanulla Rahatwilkar
                  </div>
                  <div className="text-xs text-clinic-red font-semibold mt-0.5">
                    M.B.B.S. &bull; Reg. No: 2020042955
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Detailed Qualifications & Journey */}
            <div className="lg:col-span-7 p-5 sm:p-10 space-y-6 flex flex-col justify-center">
              
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="bg-clinic-tint text-clinic-primary font-bold text-xs px-3 py-1 rounded-full uppercase tracking-wider">
                    Physician &amp; Surgeon
                  </span>
                  <span className="bg-clinic-redSoft text-clinic-red font-bold text-xs px-3 py-1 rounded-full">
                    10+ Years Experience
                  </span>
                </div>

                <h1 className="text-2xl sm:text-4xl font-serif font-bold text-clinic-dark leading-tight">
                  Dr. Mohammad Amanulla Rahatwilkar
                </h1>
                <p className="text-sm sm:text-base font-bold text-clinic-primary">
                  M.B.B.S. &bull; Family Physician &amp; Surgeon &bull; Batool Clinic, Nagothane
                </p>
              </div>

              <div className="space-y-4 text-sm sm:text-[15px] text-gray-700 leading-relaxed">
                <p>
                  <strong>Dr. Mohammad Amanulla Rahatwilkar</strong> is a highly respected Family Physician and Surgeon serving the people of Nagothane and the wider Raigad district. With over <strong>a decade of rigorous clinical experience</strong>, he combines primary care diagnostics with minor surgical competency to offer complete outpatient healthcare under one roof.
                </p>
                <p>
                  He completed his <strong>M.B.B.S. degree</strong> and is formally registered with the <strong>Maharashtra Medical Council (MMC Reg. No. 2020042955)</strong>. Throughout his 10 years of clinical practice, Dr. Rahatwilkar has successfully treated thousands of patients suffering from both common infections and chronic lifestyle diseases.
                </p>
                <p>
                  At Batool Clinic, Dr. Rahatwilkar’s philosophy centers around <em>ethical medicine, listening with patience, thorough examinations, and avoiding unnecessary tests or over-prescription</em>.
                </p>
              </div>

              {/* Key Credentials Badges */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-2">
                <div className="p-4 bg-clinic-bg rounded-xl border border-clinic-light/40">
                  <div className="text-xs text-gray-600 font-semibold uppercase tracking-wider">Experience</div>
                  <div className="text-lg font-bold font-serif text-clinic-dark mt-0.5">10+ Years</div>
                </div>
                <div className="p-4 bg-clinic-bg rounded-xl border border-clinic-light/40">
                  <div className="text-xs text-gray-600 font-semibold uppercase tracking-wider">Registration</div>
                  <div className="text-lg font-bold font-mono text-clinic-primary mt-0.5">2020042955</div>
                </div>
                <div className="p-4 bg-clinic-redSoft/60 rounded-xl border border-clinic-red/20">
                  <div className="text-xs text-gray-600 font-semibold uppercase tracking-wider">Consultations</div>
                  <div className="text-lg font-bold text-clinic-red mt-0.5">15 Min / Patient</div>
                </div>
              </div>

              {/* Action Button */}
              <div className="pt-2">
                <Link
                  href="/book"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 sm:px-7 py-3.5 rounded-2xl sm:rounded-full bg-clinic-primary hover:bg-clinic-dark text-white font-bold text-xs sm:text-sm shadow-md hover:shadow-lg transition text-center whitespace-normal leading-snug"
                >
                  <Calendar className="w-4 h-4 text-clinic-tint shrink-0" />
                  <span>Book Consultation With Dr. Rahatwilkar</span>
                </Link>
              </div>

            </div>

          </div>
        </div>
      </section>

      {/* =========================================================================
          DETAILED ANALYSIS: WHAT DR. RAHATWILKAR CAN DO AS A DOCTOR
          ========================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="text-xs uppercase tracking-widest font-bold text-clinic-red">
            Clinical Scope &amp; Capabilities
          </div>
          <h2 className="text-2xl sm:text-4xl font-serif font-bold text-clinic-dark">
            Medical &amp; Minor Surgical Expertise
          </h2>
          <p className="text-gray-600 text-sm md:text-base">
            An in-depth analysis of medical conditions treated and procedures performed by Dr. Rahatwilkar at Batool Clinic.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {clinicalSkills.map((item, idx) => (
            <div
              key={idx}
              className="p-5 sm:p-7 rounded-2xl bg-white border border-gray-200/80 hover:border-clinic-primary/50 shadow-sm hover:shadow-md transition flex flex-col space-y-3"
            >
              <div className="w-10 h-10 rounded-xl bg-clinic-tint text-clinic-primary flex items-center justify-center font-bold text-sm">
                0{idx + 1}
              </div>
              <h3 className="font-bold text-lg text-clinic-dark leading-snug">
                {item.title}
              </h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                {item.desc}
              </p>
            </div>
          ))}
        </div>

      </section>

      {/* =========================================================================
          CLINIC STANDARDS & VALUES
          ========================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-clinic-bg rounded-3xl p-5 sm:p-12 border border-gray-200 space-y-6 sm:space-y-8">
          <h2 className="text-2xl sm:text-3xl font-serif font-bold text-clinic-dark text-center">
            Our Practice Principles at Batool Clinic
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-center">
            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-2.5">
              <div className="w-12 h-12 bg-clinic-tint/60 rounded-2xl mx-auto flex items-center justify-center text-clinic-primary">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-base text-clinic-dark">15-Minute Dedicated Slots</h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                You receive undivided medical attention without rushed consultations or overcrowding.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-2.5">
              <div className="w-12 h-12 bg-clinic-tint/60 rounded-2xl mx-auto flex items-center justify-center text-clinic-primary">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-base text-clinic-dark">Ethical Healthcare</h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                Transparent guidance with rational medicine choices and only strictly necessary tests.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-2.5">
              <div className="w-12 h-12 bg-clinic-tint/60 rounded-2xl mx-auto flex items-center justify-center text-clinic-primary">
                <UserCheck className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-base text-clinic-dark">Full Family Care</h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                Continuity of care for children, working adults, pregnant mothers, and elderly citizens.
              </p>
            </div>
          </div>
        </div>
      </section>

      </div>
    </>
  );
}
