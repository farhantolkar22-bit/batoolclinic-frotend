import React from 'react';
import { Award, Stethoscope, Activity, Scissors, Syringe, HeartPulse, ShieldAlert, Sparkles, UserCheck } from 'lucide-react';

export default function DoctorAnalysis({ onOpenBooking }) {
  const capabilities = [
    {
      icon: Stethoscope,
      title: 'Accurate Clinical Diagnosis',
      desc: 'Thorough physical examination, diagnostic assessment of acute & chronic illnesses, vital health parameter monitoring and personalized treatment plans.'
    },
    {
      icon: Scissors,
      title: 'Minor Surgery & Precision Suturing',
      desc: 'Trained surgical expertise in delicate wound stitching, trauma lacerations, dressing, abscess drainage, sebaceous cyst excision and safe minor surgical procedures.'
    },
    {
      icon: Activity,
      title: 'Diabetes & Hypertension Management',
      desc: 'Comprehensive blood sugar control, HbA1c guidance, continuous BP monitoring, cardiovascular protection, and preventative dietary counseling.'
    },
    {
      icon: Syringe,
      title: 'Emergency First Aid & Trauma Care',
      desc: 'Immediate clinical stabilization for accidental injuries, acute cuts, burn dressings, sprains, dehydration, shock management and emergency medication.'
    },
    {
      icon: HeartPulse,
      title: 'Asthma & Respiratory Relief',
      desc: 'On-site nebulization therapy, wheezing management, bronchodilator prescription, seasonal allergy care and pediatric asthma relief.'
    },
    {
      icon: ShieldAlert,
      title: 'Infectious Disease & Fever Care',
      desc: 'Targeted treatment for persistent fevers, viral infections, typhoid, seasonal colds, throat infections, coughs and gastrointestinal disorders.'
    }
  ];

  return (
    <section className="py-16 md:py-24 bg-white border-b border-gray-100" id="doctor">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Heading */}
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-clinic-tint text-clinic-primary text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5 text-clinic-red" />
            <span>Doctor Clinical Profile &amp; Experience Analysis</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-serif font-bold text-clinic-dark">
            What Dr. Rahatwilkar Can Do For You
          </h2>
          <p className="text-gray-600 text-sm md:text-base leading-relaxed">
            With a comprehensive 10-year track record as both Family Physician and Surgeon, Dr. Mohammad Amanulla Rahatwilkar combines diagnostic precision with surgical competence to treat both everyday ailments and minor surgical needs under one roof.
          </p>
        </div>

        {/* Doctor Spotlight Card */}
        <div className="bg-gradient-to-br from-clinic-dark via-clinic-primary to-clinic-dark text-white rounded-3xl p-6 sm:p-10 md:p-12 mb-16 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-80 h-80 bg-clinic-light/10 rounded-full blur-2xl pointer-events-none" />
          
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center relative z-10">
            <div className="md:col-span-8 space-y-4">
              <div className="flex flex-wrap items-center gap-3">
                <span className="bg-clinic-red text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                  M.B.B.S. Reg. No: 2020042955
                </span>
                <span className="bg-white/10 text-clinic-tint text-xs font-semibold px-3 py-1 rounded-full">
                  10 Years Practical Experience
                </span>
              </div>

              <h3 className="text-2xl sm:text-3xl font-serif font-bold text-white">
                Dr. Mohammad Amanulla Rahatwilkar
              </h3>
              <p className="text-clinic-tint font-medium text-base">
                Family Physician &amp; Surgeon &bull; Batool Clinic, Nagothane
              </p>

              <p className="text-gray-200 text-sm sm:text-base leading-relaxed">
                "My practice at Batool Clinic is built on patient trust, accurate diagnoses, and immediate, effective relief. Whether a child has a sudden high fever, an adult needs long-term blood pressure control, or someone suffers a deep laceration requiring painless stitches, we ensure gentle, professional, and ethical care."
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <div className="flex items-center gap-2 text-sm text-clinic-tint">
                  <UserCheck className="w-4 h-4 text-emerald-400" />
                  <span>Children, Adults &amp; Senior Citizens</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-clinic-tint">
                  <Award className="w-4 h-4 text-amber-400" />
                  <span>Maharashtra Medical Council Registered</span>
                </div>
              </div>
            </div>

            <div className="md:col-span-4 flex flex-col items-center md:items-end justify-center space-y-3">
              <div className="w-full max-w-xs bg-white/10 backdrop-blur-md rounded-2xl p-5 border border-white/20 text-center">
                <div className="text-3xl font-serif font-bold text-white mb-1">
                  10+ Years
                </div>
                <div className="text-xs text-clinic-tint uppercase tracking-wider font-semibold mb-3">
                  Dedicated Patient Care
                </div>
                <button
                  onClick={onOpenBooking}
                  className="w-full py-2.5 px-4 rounded-xl bg-white text-clinic-dark font-bold text-xs hover:bg-clinic-tint transition shadow"
                >
                  Book Consultation Now
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Clinical Capabilities Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {capabilities.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="p-6 rounded-2xl bg-clinic-bg border border-clinic-light/30 hover:border-clinic-primary/50 transition-all duration-300 hover:shadow-md group flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="w-12 h-12 rounded-xl bg-white border border-clinic-light/40 flex items-center justify-center text-clinic-primary group-hover:bg-clinic-primary group-hover:text-white transition-colors duration-200">
                    <Icon className="w-6 h-6" />
                  </div>
                  <h4 className="text-lg font-bold text-clinic-dark group-hover:text-clinic-primary transition-colors">
                    {item.title}
                  </h4>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
                <div className="pt-4 mt-4 border-t border-gray-100 flex items-center justify-between text-xs font-semibold text-clinic-primary">
                  <span>Available in OPD</span>
                  <button onClick={onOpenBooking} className="hover:underline text-clinic-red">
                    Schedule Visit &rarr;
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

