import React from 'react';
import Link from 'next/link';
import { 
  Calendar, 
  CheckCircle2, 
  ShieldCheck, 
  UserCheck 
} from 'lucide-react';

export const metadata = {
  title: 'About Dr. Mohammad Amanulla Rahatwilkar (M.B.B.S.) • Batool Clinic',
  description:
    'Profile, clinical qualifications, 10 years medical and surgical experience of Dr. Mohammad Amanulla Rahatwilkar, Family Physician & Surgeon at Batool Clinic, Nagothane.',
};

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
    <div className="py-12 md:py-20 space-y-16">
      
      {/* =========================================================================
          DOCTOR PROFILE HERO — HIGH-RES PORTRAIT & CREDENTIALS
          ========================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-3xl border border-gray-200/80 shadow-xl overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            
            {/* Left: Doctor Portrait Photo */}
            <div className="lg:col-span-5 bg-gradient-to-b from-clinic-tint/30 to-clinic-bg p-6 sm:p-8 flex items-center justify-center">
              <div className="relative rounded-2xl overflow-hidden shadow-2xl border-4 border-white max-w-sm w-full">
                <img
                  src="/assets/doctor.jpg"
                  alt="Dr. Mohammad Amanulla Rahatwilkar, M.B.B.S. Family Physician & Surgeon"
                  className="w-full h-auto object-cover object-top"
                />
                
                {/* Floating Reg Badge */}
                <div className="absolute bottom-3 left-3 right-3 bg-white/95 backdrop-blur-md p-3 rounded-xl border border-gray-200 shadow-md text-xs">
                  <div className="font-bold text-clinic-dark">
                    Dr. Mohammad Amanulla Rahatwilkar
                  </div>
                  <div className="text-[11px] text-clinic-red font-semibold">
                    M.B.B.S. &bull; Reg. No: 2020042955
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Detailed Qualifications & Journey */}
            <div className="lg:col-span-7 p-6 sm:p-10 space-y-6">
              
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="bg-clinic-tint text-clinic-primary font-bold text-xs px-3 py-1 rounded-full uppercase tracking-wider">
                    Physician &amp; Surgeon
                  </span>
                  <span className="bg-clinic-redSoft text-clinic-red font-bold text-xs px-3 py-1 rounded-full">
                    10+ Years Experience
                  </span>
                </div>

                <h1 className="text-3xl sm:text-4xl font-serif font-bold text-clinic-dark">
                  Dr. Mohammad Amanulla Rahatwilkar
                </h1>
                <p className="text-sm font-bold text-clinic-primary">
                  M.B.B.S. &bull; Family Physician &amp; Surgeon &bull; Batool Clinic, Nagothane
                </p>
              </div>

              <div className="space-y-4 text-sm text-gray-700 leading-relaxed">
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
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
                <div className="p-3 bg-clinic-bg rounded-xl border border-gray-100">
                  <div className="text-xs text-gray-500 font-semibold">Experience</div>
                  <div className="text-base font-bold font-serif text-clinic-dark">10+ Years</div>
                </div>
                <div className="p-3 bg-clinic-bg rounded-xl border border-gray-100">
                  <div className="text-xs text-gray-500 font-semibold">Registration</div>
                  <div className="text-base font-bold font-mono text-clinic-primary">2020042955</div>
                </div>
                <div className="p-3 bg-clinic-bg rounded-xl border border-gray-100 col-span-2 sm:col-span-1">
                  <div className="text-xs text-gray-500 font-semibold">Consultations</div>
                  <div className="text-base font-bold text-clinic-red">15 Min / Patient</div>
                </div>
              </div>

              {/* Action Button */}
              <div className="pt-2">
                <Link
                  href="/book"
                  className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-clinic-primary hover:bg-clinic-dark text-white font-bold text-sm shadow-md hover:shadow-lg transition"
                >
                  <Calendar className="w-4 h-4 text-clinic-tint" />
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
          <h2 className="text-3xl sm:text-4xl font-serif font-bold text-clinic-dark">
            Medical &amp; Minor Surgical Expertise
          </h2>
          <p className="text-gray-600 text-sm md:text-base">
            An in-depth analysis of medical conditions treated and procedures performed by Dr. Rahatwilkar at Batool Clinic.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {clinicalSkills.map((item, idx) => (
            <div
              key={idx}
              className="p-6 rounded-2xl bg-white border border-gray-200/80 hover:border-clinic-primary/50 shadow-sm hover:shadow-md transition space-y-3"
            >
              <div className="w-10 h-10 rounded-xl bg-clinic-tint text-clinic-primary flex items-center justify-center font-bold text-sm">
                0{idx + 1}
              </div>
              <h3 className="font-bold text-base text-clinic-dark">
                {item.title}
              </h3>
              <p className="text-xs text-gray-600 leading-relaxed">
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
        <div className="bg-clinic-bg rounded-3xl p-8 sm:p-12 border border-gray-200 space-y-6">
          <h3 className="text-2xl font-serif font-bold text-clinic-dark text-center">
            Our Practice Principles at Batool Clinic
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-4 text-center">
            <div className="space-y-2">
              <div className="w-12 h-12 bg-white rounded-2xl mx-auto flex items-center justify-center text-clinic-primary shadow-sm">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h4 className="font-bold text-sm text-clinic-dark">15-Minute Dedicated Slots</h4>
              <p className="text-xs text-gray-600">
                You receive undivided medical attention without rushed consultations or overcrowding.
              </p>
            </div>

            <div className="space-y-2">
              <div className="w-12 h-12 bg-white rounded-2xl mx-auto flex items-center justify-center text-clinic-primary shadow-sm">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h4 className="font-bold text-sm text-clinic-dark">Ethical Healthcare</h4>
              <p className="text-xs text-gray-600">
                Transparent guidance with rational medicine choices and only strictly necessary tests.
              </p>
            </div>

            <div className="space-y-2">
              <div className="w-12 h-12 bg-white rounded-2xl mx-auto flex items-center justify-center text-clinic-primary shadow-sm">
                <UserCheck className="w-6 h-6" />
              </div>
              <h4 className="font-bold text-sm text-clinic-dark">Full Family Care</h4>
              <p className="text-xs text-gray-600">
                Continuity of care for children, working adults, pregnant mothers, and elderly citizens.
              </p>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}
