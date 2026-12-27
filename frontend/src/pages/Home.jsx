import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import {
  Activity,
  Dna,
  Stethoscope,
  FileText,
  ArrowRight,
  PhoneCall,
  Scale,
  ShieldCheck,
  CheckCircle2,
  UserCheck,
} from 'lucide-react';

const Home = () => {
  const { user } = useAuth();
  const { t } = useLanguage();

  const portalPath = user
    ? user.role === 'admin'
      ? '/admin-dashboard'
      : user.role === 'doctor'
        ? '/doctor-dashboard'
        : '/dashboard'
    : '/register-patient';

  const features = [
    {
      icon: Activity,
      title: t('feature_diabetes_title'),
      desc: t('feature_diabetes_desc'),
      iconClass: 'bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400',
    },
    {
      icon: Dna,
      title: t('feature_cancer_title'),
      desc: t('feature_cancer_desc'),
      iconClass: 'bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400',
    },
    {
      icon: FileText,
      title: t('feature_pdf_title'),
      desc: t('feature_pdf_desc'),
      iconClass: 'bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400',
    },
    {
      icon: Scale,
      title: t('feature_diet_title'),
      desc: t('feature_diet_desc'),
      iconClass: 'bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400',
    },
    {
      icon: Stethoscope,
      title: t('feature_doctor_title'),
      desc: t('feature_doctor_desc'),
      iconClass: 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400',
    },
    {
      icon: PhoneCall,
      title: t('feature_emergency_title'),
      desc: t('feature_emergency_desc'),
      iconClass: 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400',
    },
  ];

  const roles = [
    {
      icon: UserCheck,
      title: 'For Patients',
      points: [
        'Run diabetes and 5-type cancer risk screenings',
        'View SHAP explanations and download PDF reports',
        'Track BMI, daily hydration, and TDEE meal plans',
      ],
      cta: 'Create Patient Account',
      to: '/register-patient',
    },
    {
      icon: Stethoscope,
      title: 'For Physicians',
      points: [
        'Review patient diagnostic histories and risk trends',
        'Attach signed clinical notes to screening reports',
        'Communicate directly via consultation inbox',
      ],
      cta: 'Register as Physician',
      to: '/register-doctor',
    },
    {
      icon: ShieldCheck,
      title: 'For Administrators',
      points: [
        'Verify and approve physician license credentials',
        'Monitor real-time screening and risk distributions',
        'Manage user accounts and platform governance',
      ],
      cta: 'Sign In to Portal',
      to: '/login',
    },
  ];

  return (
    <div className="max-w-6xl mx-auto py-6 sm:py-10 space-y-14">
      {/* Hero Section */}
      <section className="app-card rounded-3xl p-8 sm:p-12 lg:p-14">
        <div className="max-w-3xl space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-50 dark:bg-teal-950/60 border border-teal-200 dark:border-teal-800/70 text-teal-700 dark:text-teal-300 text-xs font-semibold">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Explainable Clinical Risk Platform</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold font-heading tracking-tight text-slate-900 dark:text-white leading-[1.12]">
            {t('hero_title_1')}{' '}
            <span className="text-teal-600 dark:text-teal-400">
              {t('hero_title_2')}
            </span>
          </h1>

          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
            {t('hero_desc')}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link to={portalPath} className="btn-primary py-3 px-6">
              <span>{user ? t('btn_go_dashboard') : t('btn_start_check')}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            {user ? (
              <a href="tel:102" className="btn-danger py-3 px-6">
                <PhoneCall className="w-4 h-4" />
                <span>{t('btn_call_ambulance')}</span>
              </a>
            ) : (
              <Link to="/login" className="btn-secondary py-3 px-6">
                {t('btn_signin_access')}
              </Link>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-3 text-xs font-medium text-slate-500 dark:text-slate-400">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-teal-600 dark:text-teal-400" />
              6 ML Prediction Models
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-teal-600 dark:text-teal-400" />
              SHAP Feature Explainability
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-teal-600 dark:text-teal-400" />
              Role-Based Portals
            </span>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="space-y-6">
        <div className="text-center max-w-xl mx-auto space-y-1.5">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white font-heading">
            {t('key_medical_features')}
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {t('key_features_sub')}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map((f) => {
            const Icon = f.icon;
            return (
              <div key={f.title} className="app-card glass-card-hover rounded-2xl p-6 space-y-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${f.iconClass}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white font-heading">
                  {f.title}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {f.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Role-Based Access Cards */}
      {!user && (
        <section className="space-y-6">
          <div className="text-center max-w-xl mx-auto space-y-1.5">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white font-heading">
              Built for Every Care Stakeholder
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Dedicated workflows with strict role-based access control.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {roles.map((r) => {
              const Icon = r.icon;
              return (
                <div key={r.title} className="app-card rounded-2xl p-6 flex flex-col justify-between gap-5">
                  <div className="space-y-4">
                    <div className="flex items-center gap-2.5">
                      <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-teal-600 dark:text-teal-400">
                        <Icon className="w-5 h-5" />
                      </div>
                      <h3 className="text-base font-bold text-slate-900 dark:text-white font-heading">
                        {r.title}
                      </h3>
                    </div>
                    <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-400">
                      {r.points.map((pt) => (
                        <li key={pt} className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-teal-600 dark:text-teal-400 flex-shrink-0 mt-0.5" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <Link to={r.to} className="btn-secondary w-full text-xs py-2.5">
                    {r.cta}
                  </Link>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
};

export default Home;
