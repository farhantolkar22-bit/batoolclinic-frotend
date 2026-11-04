import React from 'react';
import { 
  Stethoscope, 
  Bandage, 
  Thermometer, 
  Activity, 
  BriefcaseMedical, 
  HeartHandshake, 
  Wind, 
  Sparkles,
  ArrowRight
} from 'lucide-react';

export default function Specialties({ onSelectSpecialty }) {
  const specialties = [
    {
      id: 'general',
      title: 'General Checkup',
      tagline: 'Complete health evaluation for a healthier tomorrow.',
      desc: 'Routine screening, physical examination, preventative diagnostics, blood pressure, BMI and overall wellness assessment.',
      icon: Stethoscope,
      accent: 'border-emerald-200 hover:border-emerald-500'
    },
    {
      id: 'suturing',
      title: 'Suturing & Minor Stitches',
      tagline: 'Wound care and stitches with care and precision.',
      desc: 'Clean, sterile repair of lacerations, deep cuts, traumatic wounds, surgical dressing and safe suture removal.',
      icon: Bandage,
      accent: 'border-rose-200 hover:border-rose-500'
    },
    {
      id: 'cold_fever',
      title: 'Cold, Cough & Fever',
      tagline: 'Effective treatment for quick recovery.',
      desc: 'Fast diagnosis and prompt medical treatment for acute seasonal viral fevers, flu, pharyngitis, sinusitis and chronic cough.',
      icon: Thermometer,
      accent: 'border-amber-200 hover:border-amber-500'
    },
    {
      id: 'diabetes',
      title: 'Diabetes Treatment',
      tagline: 'Regular monitoring and proper management.',
      desc: 'Blood glucose assessment, individualized anti-diabetic medication, diet charts, neuropathy checks and HbA1c counseling.',
      icon: Activity,
      accent: 'border-blue-200 hover:border-blue-500'
    },
    {
      id: 'firstaid',
      title: 'First Aid Treatment',
      tagline: 'Immediate care for minor injuries and emergencies.',
      desc: 'Emergency attention for sprains, sports injuries, acute burns, insect bites, abrasions and quick trauma stabilization.',
      icon: BriefcaseMedical,
      accent: 'border-red-200 hover:border-red-500'
    },
    {
      id: 'hypertension',
      title: 'Hypertension Treatment',
      tagline: 'Control today, protect tomorrow.',
      desc: 'Blood pressure stabilization, heart health evaluation, salt restriction counseling, and anti-hypertensive medical management.',
      icon: HeartHandshake,
      accent: 'border-purple-200 hover:border-purple-500'
    },
    {
      id: 'asthma',
      title: 'Asthma Treatment',
      tagline: 'Better breathing, better living.',
      desc: 'Nebulization treatment on clinic premises, inhaler guidance, management of respiratory distress, bronchitis and wheezing.',
      icon: Wind,
      accent: 'border-cyan-200 hover:border-cyan-500'
    },
    {
      id: 'skin',
      title: 'Skin Infection Treatment',
      tagline: 'Healthy skin, confident you.',
      desc: 'Expert care for ringworm, fungal infections, allergic contact dermatitis, scabies, bacterial boils and heat rashes.',
      icon: Sparkles,
      accent: 'border-teal-200 hover:border-teal-500'
    }
  ];

  return (
    <section className="py-16 md:py-24 bg-clinic-bg border-b border-gray-100" id="specialties">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-14 space-y-3">
          <div className="text-xs uppercase tracking-widest font-bold text-clinic-red">
            Clinical Services
          </div>
          <h2 className="text-3xl sm:text-4xl font-serif font-bold text-clinic-dark">
            Our Key Specialities
          </h2>
          <p className="text-gray-600 text-sm md:text-base">
            Dedicated outpatient medical services provided with precision and care by Dr. Mohammad Amanulla Rahatwilkar at Batool Clinic.
          </p>
        </div>

        {/* 8 Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {specialties.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.id}
                className="bg-white rounded-2xl p-6 border border-gray-200/80 hover:shadow-lg transition-all duration-300 flex flex-col justify-between group"
              >
                <div className="space-y-4">
                  <div className="w-12 h-12 rounded-xl bg-clinic-tint/60 text-clinic-primary flex items-center justify-center group-hover:bg-clinic-primary group-hover:text-white transition-colors duration-200">
                    <Icon className="w-6 h-6" />
                  </div>

                  <div>
                    <h3 className="font-bold text-lg text-clinic-dark group-hover:text-clinic-primary transition-colors">
                      {item.title}
                    </h3>
                    <p className="text-xs font-semibold text-clinic-primary/90 mt-1 italic">
                      "{item.tagline}"
                    </p>
                  </div>

                  <p className="text-xs text-gray-600 leading-relaxed">
                    {item.desc}
                  </p>
                </div>

                <div className="pt-4 mt-6 border-t border-gray-100">
                  <button
                    onClick={() => onSelectSpecialty(item.title)}
                    className="w-full flex items-center justify-between text-xs font-bold text-clinic-dark hover:text-clinic-primary group-hover:translate-x-1 transition-all"
                  >
                    <span>Book for this</span>
                    <ArrowRight className="w-4 h-4 text-clinic-red" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}

