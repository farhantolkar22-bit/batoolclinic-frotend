import React from 'react';
import Link from 'next/link';
import { 
  Stethoscope, 
  Bandage, 
  Thermometer, 
  Activity, 
  BriefcaseMedical, 
  HeartHandshake, 
  Wind, 
  Sparkles, 
  Calendar, 
  CheckCircle2,
} from 'lucide-react';
import JsonLd from '../../components/JsonLd';
import {
  buildPageMetadata,
  buildSpecialtiesJsonLd,
  buildBreadcrumbJsonLd,
} from '../../lib/seo';

export const metadata = buildPageMetadata({
  title: 'Clinical Specialities & Treatments — Batool Clinic Nagothane',
  description:
    'Outpatient treatments at Batool Clinic, Nagothane: General Health Checkups, Trauma Wound Suturing, Fever & Viral Care, Diabetes, Hypertension, Asthma Nebulization, First Aid & Skin Infections.',
  path: '/specialties',
  keywords: [
    'Batool Clinic Specialities',
    'Suturing Clinic Nagothane',
    'Diabetes Doctor Nagothane',
    'Hypertension Treatment Nagothane',
    'Asthma Nebulization Nagothane',
    'Skin Infection Doctor Nagothane',
  ],
});

export default function SpecialtiesPage() {
  const specialties = [
    {
      id: 'general',
      title: 'General Checkup & Health Screening',
      posterTitle: 'General Checkup',
      tagline: 'Complete health evaluation for a healthier tomorrow.',
      icon: Stethoscope,
      overview: 'Routine physical screening to detect early stages of chronic disorders, track baseline vitals, and maintain overall physical vitality.',
      symptoms: ['Unexplained fatigue & weakness', 'Routine executive health screening', 'Weight fluctuations', 'Annual family medical checkup'],
      approach: 'Complete head-to-toe examination, blood pressure measurement, pulse and oxygen saturation assessment, BMI calculation, and preventative lifestyle guidance.'
    },
    {
      id: 'suturing',
      title: 'Suturing & Minor Surgical Procedures',
      posterTitle: 'Suturing',
      tagline: 'Wound care and stitches with care and precision.',
      icon: Bandage,
      overview: 'Sterile outpatient surgical treatment for deep skin cuts, accidental lacerations, minor lumps, abscesses, and trauma wound repair.',
      symptoms: ['Deep bleeding cuts and lacerations', 'Household or industrial sharp-object wounds', 'Painful infected boils/abscesses requiring drainage', 'Suture removal from previous surgeries'],
      approach: 'Local anesthesia for painless procedure, sterile surgical debridement, precision suturing to minimize cosmetic scarring, and sterile antibiotic dressing.'
    },
    {
      id: 'cold_fever',
      title: 'Cold, Cough, Flu & Acute Fevers',
      posterTitle: 'Cold, Cough & Fever',
      tagline: 'Effective treatment for quick recovery.',
      icon: Thermometer,
      overview: 'Rapid clinical diagnosis and targeted medical therapy for viral fevers, seasonal infections, respiratory bugs, and throat inflammation.',
      symptoms: ['High fever & body aches', 'Persistent dry or phlegm cough', 'Sore throat, tonsillitis & runny nose', 'Suspected viral, malaria, or typhoid fever'],
      approach: 'Thorough ear-nose-throat examination, chest auscultation, fever temperature tracking, and targeted medication to restore strength and speed recovery.'
    },
    {
      id: 'diabetes',
      title: 'Diabetes Treatment & Glucose Care',
      posterTitle: 'Diabetes Treatment',
      tagline: 'Regular monitoring and proper management.',
      icon: Activity,
      overview: 'Personalized medical management for Type 2 and Type 1 Diabetes to stabilize blood glucose levels and prevent severe complications.',
      symptoms: ['Frequent urination & excessive thirst', 'Slow-healing skin sores or wounds', 'Numbness or tingling in feet/hands', 'High random blood sugar readings'],
      approach: 'Fasting and post-prandial blood sugar review, HbA1c target setting, anti-diabetic prescription adjustment, diabetic foot screening, and dietary guidance.'
    },
    {
      id: 'firstaid',
      title: 'Emergency First Aid Treatment',
      posterTitle: 'First Aid Treatment',
      tagline: 'Immediate care for minor injuries and emergencies.',
      icon: BriefcaseMedical,
      overview: 'Prompt clinical response for sudden domestic injuries, minor trauma, burns, sprains, insect stings, and acute pain.',
      symptoms: ['Sudden sprained ankle or wrist', 'Minor burns, scalds, or chemical abrasions', 'Deep scratches, puncture wounds, or bites', 'Severe sudden abdominal spasms or acute vomiting'],
      approach: 'Rapid triage, pain relief medication, antiseptic dressing, tetanus toxoid (TT) vaccination if needed, and stabilization before tertiary care transfer if required.'
    },
    {
      id: 'hypertension',
      title: 'Hypertension (High BP) Management',
      posterTitle: 'Hypertension Treatment',
      tagline: 'Control today, protect tomorrow.',
      icon: HeartHandshake,
      overview: 'Comprehensive monitoring and treatment to maintain blood pressure within safe physiological thresholds and safeguard heart and kidney health.',
      symptoms: ['Persistent morning headaches', 'Occasional dizziness or blurred vision', 'Chest heaviness or palpitation', 'Family history of early cardiovascular disease'],
      approach: 'Standardized BP measurements across multiple visits, cardiac auscultation, lifestyle/sodium reduction counseling, and tailored antihypertensive drug therapy.'
    },
    {
      id: 'asthma',
      title: 'Asthma Treatment & Nebulization',
      posterTitle: 'Asthma Treatment',
      tagline: 'Better breathing, better living.',
      icon: Wind,
      overview: 'Fast-acting respiratory interventions and long-term preventive treatment for bronchial asthma, bronchitis, and allergic wheezing.',
      symptoms: ['Shortness of breath & wheezing sounds', 'Nighttime coughing spasms', 'Chest tightness during seasonal changes', 'Breathlessness triggered by dust or cold air'],
      approach: 'On-site clinical nebulization for acute bronchospasm relief, inhaler technique correction, pulmonary assessment, and seasonal allergy defense planning.'
    },
    {
      id: 'skin',
      title: 'Skin Infection & Dermatological Care',
      posterTitle: 'Skin Infections',
      tagline: 'Healthy skin, confident you.',
      icon: Sparkles,
      overview: 'Accurate dermatological diagnosis and targeted topical/oral therapy for common skin infections, allergies, and rashes.',
      symptoms: ['Itchy circular fungal ringworm (tinea)', 'Painful bacterial boils or folliculitis', 'Allergic contact dermatitis or hives', 'Scabies, fungal sweat rash, or eczema flare-ups'],
      approach: 'Visual lesion inspection, diagnosis of fungal vs bacterial vs allergic causes, prescription of safe antifungal/antibacterial regimens, and hygiene protocols.'
    }
  ];

  return (
    <>
      <JsonLd data={buildSpecialtiesJsonLd()} />
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: 'Specialities', path: '/specialties' },
        ])}
      />

      <div className="pt-5 pb-12 sm:pt-7 sm:pb-14 md:pt-8 md:pb-16 space-y-10 sm:space-y-12">
        {/* Page Header */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-clinic-tint text-clinic-primary text-xs font-bold uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5 text-clinic-red shrink-0" />
          <span>Batool Clinic Official Specialities</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-serif font-bold text-clinic-dark leading-tight">
          Our Clinical Specialities &amp; Services
        </h1>
        <p className="text-gray-600 text-sm md:text-base max-w-2xl mx-auto leading-relaxed">
          Every speciality displayed on our clinic signboard is provided with professional care and personal dedication by Dr. Mohammad Amanulla Rahatwilkar (M.B.B.S.).
        </p>
      </section>

      {/* Specialties Cards List */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
          {specialties.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.id}
                className="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-8 border border-gray-200/90 hover:border-clinic-primary/60 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between space-y-5 sm:space-y-6"
              >
                <div className="space-y-4">
                  
                  {/* Top Header */}
                  <div className="flex items-start gap-3.5 sm:gap-4">
                    <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-clinic-tint text-clinic-primary flex items-center justify-center flex-shrink-0 shadow-sm">
                      <Icon className="w-6 h-6 sm:w-7 sm:h-7" />
                    </div>
                    <div className="space-y-1 min-w-0">
                      <span className="text-xs font-bold uppercase tracking-wider text-clinic-red block">
                        Clinical Care &bull; {item.posterTitle}
                      </span>
                      <h2 className="text-lg sm:text-2xl font-bold text-clinic-dark font-serif leading-snug">
                        {item.title}
                      </h2>
                      <p className="text-xs sm:text-sm font-semibold text-clinic-primary italic">
                        &quot;{item.tagline}&quot;
                      </p>
                    </div>
                  </div>

                  {/* Overview */}
                  <p className="text-sm text-gray-700 leading-relaxed">
                    {item.overview}
                  </p>

                  {/* Common symptoms */}
                  <div className="space-y-2 pt-1">
                    <h3 className="text-xs font-bold text-clinic-dark uppercase tracking-wider">
                      Common Symptoms &amp; When to Consult:
                    </h3>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs sm:text-[13px] text-gray-700">
                      {item.symptoms.map((sym, sIdx) => (
                        <li key={sIdx} className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-clinic-primary flex-shrink-0 mt-0.5" />
                          <span>{sym}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Doctor's Approach */}
                  <div className="p-4 rounded-2xl bg-clinic-bg text-xs sm:text-[13px] text-gray-700 border border-clinic-light/30 leading-relaxed">
                    <strong className="text-clinic-dark block mb-1">Clinical Approach:</strong>
                    {item.approach}
                  </div>

                </div>

                {/* Bottom CTA */}
                <div className="pt-3 border-t border-gray-100">
                  <Link
                    href={`/book?reason=${encodeURIComponent(item.title)}`}
                    className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 sm:px-6 rounded-2xl sm:rounded-full bg-clinic-primary hover:bg-clinic-dark text-white font-bold text-xs sm:text-sm shadow-md transition text-center whitespace-normal leading-snug"
                  >
                    <Calendar className="w-4 h-4 text-clinic-tint shrink-0" />
                    <span>Book Appointment for {item.posterTitle}</span>
                  </Link>
                </div>

              </div>
            );
          })}
        </div>
      </section>

      {/* Need Help Banner */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
        <div className="bg-clinic-tint/40 p-6 sm:p-8 rounded-3xl border border-clinic-light/60 space-y-3">
          <h2 className="text-xl sm:text-2xl font-bold font-serif text-clinic-dark">
            Unsure Which Speciality Fits Your Problem?
          </h2>
          <p className="text-xs sm:text-sm text-gray-600">
            You can always book a general consultation, or call the clinic reception directly for assistance.
          </p>
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/book"
              className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3 rounded-full bg-clinic-primary hover:bg-clinic-dark text-white font-bold text-xs sm:text-sm shadow transition text-center"
            >
              Book General Consultation
            </Link>
            <a
              href="tel:+918779622311"
              className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3 rounded-full bg-white border border-clinic-light hover:bg-clinic-bg text-clinic-dark font-bold text-xs sm:text-sm transition text-center"
            >
              Call Clinic: +91 87796 22311
            </a>
          </div>
        </div>

        <p className="text-xs text-gray-500 max-w-2xl mx-auto leading-relaxed">
          Clinical service information reviewed by{' '}
          <strong className="text-clinic-dark">
            Dr. Mohammad Amanulla Rahatwilkar (M.B.B.S., MMC Reg. No. 2020042955)
          </strong>
          . Content is for patient orientation and does not replace an in-person clinical examination.
        </p>
      </section>

      </div>
    </>
  );
}
