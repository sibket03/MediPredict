import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import {
  Activity,
  Lock,
  Mail,
  ArrowRight,
  UserCheck,
  Stethoscope,
  ShieldCheck,
  Eye,
  EyeOff,
} from 'lucide-react';
import Toast from '../components/Toast';

const Login = () => {
  const { t } = useLanguage();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Please enter both your email address and password.');
      return;
    }

    setLoading(true);
    try {
      const user = await login(email.trim(), password);
      if (user.role === 'admin') navigate('/admin-dashboard');
      else if (user.role === 'doctor') navigate('/doctor-dashboard');
      else navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.detail || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickFill = (demoEmail, demoPassword) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setError('');
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center py-8 sm:py-12">
      <div className="max-w-md w-full app-card p-7 sm:p-8 rounded-2xl space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex w-11 h-11 items-center justify-center bg-teal-600 rounded-xl text-white shadow-sm">
            <Activity className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white font-heading">
            {t('login_title')}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {t('login_sub')}
          </p>
        </div>

        {error && <Toast message={error} type="error" onClose={() => setError('')} autoHideMs={0} />}

        <form className="space-y-4" onSubmit={handleSubmit} noValidate>
          <div>
            <label htmlFor="login-email" className="form-label">
              {t('lbl_email')}
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="login-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="form-input pl-10"
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label htmlFor="login-password" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                {t('lbl_password')}
              </label>
              <Link to="/forgot-password" className="text-xs font-semibold text-teal-600 dark:text-teal-400 hover:underline">
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="form-input pl-10 pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-0.5"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full py-2.5">
            <span>{loading ? 'Signing in...' : t('btn_sign_in')}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Quick Fill Demo Accounts */}
        <div className="pt-5 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
          <p className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider text-center">
            {t('demo_portal_access')} (Click to fill)
          </p>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => handleQuickFill('patient@medipredict.com', 'Patient123!')}
              className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 hover:border-teal-500/60 hover:bg-teal-50/50 dark:hover:bg-teal-950/30 transition-colors text-center"
            >
              <UserCheck className="w-4 h-4 text-teal-600 dark:text-teal-400 mx-auto mb-1" />
              <span className="block text-[11px] font-semibold text-slate-800 dark:text-slate-200">Patient</span>
            </button>

            <button
              type="button"
              onClick={() => handleQuickFill('doctor@medipredict.com', 'Doctor123!')}
              className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 hover:border-indigo-500/60 hover:bg-indigo-50/50 dark:hover:bg-indigo-950/30 transition-colors text-center"
            >
              <Stethoscope className="w-4 h-4 text-indigo-600 dark:text-indigo-400 mx-auto mb-1" />
              <span className="block text-[11px] font-semibold text-slate-800 dark:text-slate-200">Doctor</span>
            </button>

            <button
              type="button"
              onClick={() => handleQuickFill('admin@medipredict.com', 'Admin123!')}
              className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 hover:border-purple-500/60 hover:bg-purple-50/50 dark:hover:bg-purple-950/30 transition-colors text-center"
            >
              <ShieldCheck className="w-4 h-4 text-purple-600 dark:text-purple-400 mx-auto mb-1" />
              <span className="block text-[11px] font-semibold text-slate-800 dark:text-slate-200">Admin</span>
            </button>
          </div>
        </div>

        <div className="text-center text-xs text-slate-500 dark:text-slate-400 space-y-1">
          <p>
            {t('no_account_prompt')}{' '}
            <Link to="/register-patient" className="font-semibold text-teal-600 dark:text-teal-400 hover:underline">
              {t('register_link')}
            </Link>
          </p>
          <p>
            Are you a physician?{' '}
            <Link to="/register-doctor" className="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
              {t('doctor_reg_link')}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
