import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authService } from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';
import { User, Mail, Lock, Phone, ArrowRight, UserPlus } from 'lucide-react';
import Toast from '../components/Toast';

const RegisterPatient = () => {
  const { t } = useLanguage();
  const { showToast } = useToast();
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    password: '',
    phone: '',
    age: '',
    gender: 'Male',
    height_cm: '',
    weight_kg: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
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
      const payload = {
        ...formData,
        age: formData.age ? parseInt(formData.age, 10) : null,
        height_cm: formData.height_cm ? parseFloat(formData.height_cm) : null,
        weight_kg: formData.weight_kg ? parseFloat(formData.weight_kg) : null,
      };
      await authService.registerPatient(payload);
      showToast('Account created successfully. Please sign in.', 'success');
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.detail || 'Registration failed. Please verify your details.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center py-8 sm:py-12">
      <div className="max-w-xl w-full app-card p-7 sm:p-8 rounded-2xl space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex w-11 h-11 items-center justify-center bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 rounded-xl border border-teal-200/70 dark:border-teal-800/70">
            <UserPlus className="w-5 h-5" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white font-heading">
            {t('patient_reg_title')}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {t('patient_reg_sub')}
          </p>
        </div>

        {error && <Toast message={error} type="error" onClose={() => setError('')} autoHideMs={0} />}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="form-label">{t('lbl_full_name')}</label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  name="full_name"
                  required
                  value={formData.full_name}
                  onChange={handleChange}
                  placeholder="John Doe"
                  className="form-input pl-10"
                />
              </div>
            </div>

            <div>
              <label className="form-label">{t('lbl_email')}</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  name="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  className="form-input pl-10"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="form-label">{t('lbl_password')}</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  name="password"
                  required
                  minLength={6}
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Min. 6 characters"
                  className="form-input pl-10"
                />
              </div>
            </div>

            <div>
              <label className="form-label">{t('lbl_phone')} (Optional)</label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="+1 (555) 000-0000"
                  className="form-input pl-10"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="form-label">{t('lbl_age')}</label>
              <input
                type="number"
                name="age"
                min="1"
                max="120"
                value={formData.age}
                onChange={handleChange}
                placeholder="30"
                className="form-input"
              />
            </div>
            <div>
              <label className="form-label">{t('lbl_gender')}</label>
              <select
                name="gender"
                value={formData.gender}
                onChange={handleChange}
                className="form-select"
              >
                <option value="Male">{t('gender_male')}</option>
                <option value="Female">{t('gender_female')}</option>
              </select>
            </div>
            <div>
              <label className="form-label">{t('lbl_height')}</label>
              <input
                type="number"
                name="height_cm"
                min="50"
                max="260"
                step="0.5"
                value={formData.height_cm}
                onChange={handleChange}
                placeholder="175"
                className="form-input"
              />
            </div>
            <div>
              <label className="form-label">{t('lbl_weight')}</label>
              <input
                type="number"
                name="weight_kg"
                min="10"
                max="350"
                step="0.1"
                value={formData.weight_kg}
                onChange={handleChange}
                placeholder="70"
                className="form-input"
              />
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full py-2.5 mt-2">
            <span>{loading ? 'Creating Account...' : t('btn_register')}</span>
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

export default RegisterPatient;
