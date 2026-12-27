import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authService } from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import { Stethoscope, ArrowRight, Clock, ShieldCheck } from 'lucide-react';
import Toast from '../components/Toast';

const RegisterDoctor = () => {
  const { t } = useLanguage();
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    password: '',
    phone: '',
    specialization: '',
    license_number: '',
    hospital_affiliation: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    setLoading(true);
    try {
      await authService.registerDoctor(formData);
      setIsSubmitted(true);
    } catch (err) {
      setError(err.response?.data?.detail || 'Doctor registration failed.');
    } finally {
      setLoading(false);
    }
  };

  if (isSubmitted) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center py-8 sm:py-12">
        <div className="max-w-md w-full app-card p-8 rounded-2xl text-center space-y-6">
          <div className="inline-flex p-4 bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 rounded-2xl border border-amber-200 dark:border-amber-800/70">
            <Clock className="w-8 h-8" />
          </div>
          <div className="space-y-2">
            <h1 className="text-xl font-bold text-slate-900 dark:text-white font-heading">
              Registration Pending Admin Approval
            </h1>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Thank you, <span className="font-semibold text-slate-900 dark:text-white">{formData.full_name}</span>. Your credentials (License: <span className="font-mono font-semibold">{formData.license_number}</span>) have been submitted for verification.
            </p>
          </div>
          <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700 text-left text-xs text-slate-600 dark:text-slate-300 space-y-2">
            <div className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white">
              <ShieldCheck className="w-4 h-4 text-teal-600 dark:text-teal-400" />
              What happens next?
            </div>
            <ul className="list-disc list-inside space-y-1 text-slate-500 dark:text-slate-400">
              <li>An administrator reviews your medical license and affiliation.</li>
              <li>Once approved, your account status becomes Verified.</li>
              <li>Sign in with your email and password to access the Doctor Portal.</li>
            </ul>
          </div>
          <button type="button" onClick={() => navigate('/login')} className="btn-primary w-full py-2.5">
            <span>Go to Sign In</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[75vh] flex items-center justify-center py-8 sm:py-12">
      <div className="max-w-xl w-full app-card p-7 sm:p-8 rounded-2xl space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex w-11 h-11 items-center justify-center bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 rounded-xl border border-indigo-200/70 dark:border-indigo-800/70">
            <Stethoscope className="w-5 h-5" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white font-heading">
            {t('doctor_reg_title')}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {t('doctor_reg_sub')}
          </p>
        </div>

        {error && <Toast message={error} type="error" onClose={() => setError('')} autoHideMs={0} />}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="form-label">{t('lbl_full_name')}</label>
              <input
                type="text"
                name="full_name"
                required
                value={formData.full_name}
                onChange={handleChange}
                placeholder="Dr. Sarah Jenkins"
                className="form-input"
              />
            </div>

            <div>
              <label className="form-label">{t('lbl_email')}</label>
              <input
                type="email"
                name="email"
                required
                value={formData.email}
                onChange={handleChange}
                placeholder="doctor@hospital.org"
                className="form-input"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="form-label">{t('lbl_password')}</label>
              <input
                type="password"
                name="password"
                required
                minLength={6}
                value={formData.password}
                onChange={handleChange}
                placeholder="Min. 6 characters"
                className="form-input"
              />
            </div>

            <div>
              <label className="form-label">{t('lbl_license')}</label>
              <input
                type="text"
                name="license_number"
                required
                value={formData.license_number}
                onChange={handleChange}
                placeholder="MD-12345"
                className="form-input font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="form-label">{t('lbl_specialization')}</label>
              <input
                type="text"
                name="specialization"
                required
                value={formData.specialization}
                onChange={handleChange}
                placeholder="Oncology & Endocrinology"
                className="form-input"
              />
            </div>

            <div>
              <label className="form-label">{t('lbl_hospital')}</label>
              <input
                type="text"
                name="hospital_affiliation"
                value={formData.hospital_affiliation}
                onChange={handleChange}
                placeholder="City General Hospital"
                className="form-input"
              />
            </div>
          </div>

          <div>
            <label className="form-label">{t('lbl_phone')} (Optional)</label>
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="+1 (555) 000-0000"
              className="form-input"
            />
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full py-2.5 mt-2">
            <span>{loading ? 'Submitting Credentials...' : 'Submit for Verification'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <p className="text-center text-xs text-slate-500 dark:text-slate-400">
          {t('already_account')}{' '}
          <Link to="/login" className="font-semibold text-teal-600 dark:text-teal-400 hover:underline">
            {t('sign_in_link')}
          </Link>
        </p>
      </div>
    </div>
  );
};

export default RegisterDoctor;
