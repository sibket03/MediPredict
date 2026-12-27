import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import {
  Activity,
  Sun,
  Moon,
  LogOut,
  User,
  ChevronDown,
  PhoneCall,
  Globe,
  Menu,
  LayoutDashboard,
  Stethoscope,
  ShieldCheck,
  Check,
} from 'lucide-react';
import EmergencyModal from './EmergencyModal';

const LANGUAGES = [
  { code: 'en', label: 'English', short: 'EN' },
  { code: 'hi', label: 'हिंदी', short: 'HI' },
  { code: 'kn', label: 'ಕನ್ನಡ', short: 'KN' },
];

const Navbar = ({ onMenuClick }) => {
  const { user, logout } = useAuth();
  const { darkMode, toggleTheme } = useTheme();
  const { language, changeLanguage, t } = useLanguage();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);
  const [emergencyOpen, setEmergencyOpen] = useState(false);
  const navigate = useNavigate();

  const userMenuRef = useRef(null);
  const langMenuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
      if (langMenuRef.current && !langMenuRef.current.contains(e.target)) {
        setLangDropdownOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setDropdownOpen(false);
        setLangDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleLogout = () => {
    setDropdownOpen(false);
    logout();
    navigate('/login');
  };

  const currentLang = LANGUAGES.find((l) => l.code === language) || LANGUAGES[0];
  const homePath = user
    ? user.role === 'admin'
      ? '/admin-dashboard'
      : user.role === 'doctor'
        ? '/doctor-dashboard'
        : '/dashboard'
    : '/';

  return (
    <>
      <header className="sticky top-0 z-40 h-16 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 transition-colors">
        <div className="max-w-[1440px] mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-3">
          {/* Left: Mobile Menu + Brand */}
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            {user && (
              <button
                type="button"
                onClick={onMenuClick}
                className="lg:hidden p-2 -ml-1 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                aria-label="Open navigation menu"
              >
                <Menu className="w-5 h-5" />
              </button>
            )}

            <Link to={homePath} className="flex items-center gap-2.5 group min-w-0">
              <div className="w-9 h-9 bg-teal-600 group-hover:bg-teal-700 rounded-xl text-white flex items-center justify-center shadow-sm transition-colors flex-shrink-0">
                <Activity className="w-5 h-5" />
              </div>
              <div className="flex flex-col leading-none min-w-0">
                <span className="font-heading text-base font-bold tracking-tight text-slate-900 dark:text-white truncate">
                  {t('brand_title')}
                </span>
                <span className="hidden sm:block text-[10px] font-semibold uppercase tracking-wider text-teal-600 dark:text-teal-400 mt-0.5">
                  Clinical Platform
                </span>
              </div>
            </Link>
          </div>

          {/* Right: Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 flex-shrink-0">
            {user && (
              <button
                type="button"
                onClick={() => setEmergencyOpen(true)}
                className="inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-2 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 active:bg-rose-800 rounded-xl shadow-sm transition-colors"
                title={t('emergency_call')}
              >
                <PhoneCall className="w-4 h-4" />
                <span className="hidden sm:inline">{t('emergency_call')}</span>
              </button>
            )}

            {/* Language Dropdown */}
            <div className="relative" ref={langMenuRef}>
              <button
                type="button"
                onClick={() => { setLangDropdownOpen((v) => !v); setDropdownOpen(false); }}
                className="inline-flex items-center gap-1.5 px-2.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 transition-colors"
                aria-label="Select language"
                aria-expanded={langDropdownOpen}
              >
                <Globe className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                <span className="hidden sm:inline">{currentLang.label}</span>
                <span className="sm:hidden">{currentLang.short}</span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden sm:block" />
              </button>

              {langDropdownOpen && (
                <div className="absolute right-0 mt-2 w-40 bg-white dark:bg-slate-900 rounded-xl shadow-lg border border-slate-200 dark:border-slate-700 py-1.5 z-50">
                  {LANGUAGES.map((l) => (
                    <button
                      key={l.code}
                      type="button"
                      onClick={() => { changeLanguage(l.code); setLangDropdownOpen(false); }}
                      className={`w-full text-left px-3.5 py-2 text-xs font-medium flex items-center justify-between transition-colors ${
                        language === l.code
                          ? 'bg-teal-50 dark:bg-teal-950/50 text-teal-700 dark:text-teal-300 font-semibold'
                          : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      <span>{l.label}</span>
                      {language === l.code ? (
                        <Check className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                      ) : (
                        <span className="text-[10px] text-slate-400">{l.short}</span>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              className="p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 transition-colors"
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              title={darkMode ? 'Light mode' : 'Dark mode'}
            >
              {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
            </button>

            {/* User Menu / Auth Buttons */}
            {user ? (
              <div className="relative" ref={userMenuRef}>
                <button
                  type="button"
                  onClick={() => { setDropdownOpen((v) => !v); setLangDropdownOpen(false); }}
                  className="flex items-center gap-2 pl-1.5 pr-2 py-1 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 border border-transparent hover:border-slate-200 dark:hover:border-slate-700 transition-colors"
                  aria-expanded={dropdownOpen}
                >
                  <div className="w-8 h-8 rounded-full bg-teal-600 flex items-center justify-center text-white font-semibold text-xs overflow-hidden flex-shrink-0">
                    {user.profile_picture ? (
                      <img src={user.profile_picture} alt={user.full_name} className="w-full h-full object-cover" />
                    ) : (
                      (user.full_name?.charAt(0) || 'U').toUpperCase()
                    )}
                  </div>
                  <div className="hidden md:block text-left max-w-[140px]">
                    <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                      {user.full_name}
                    </div>
                    <div className="text-[10px] font-medium text-slate-500 dark:text-slate-400 capitalize">
                      {user.role}
                    </div>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden sm:block" />
                </button>

                {dropdownOpen && (
                  <div className="absolute right-0 mt-2 w-60 bg-white dark:bg-slate-900 rounded-xl shadow-lg border border-slate-200 dark:border-slate-700 py-1.5 z-50">
                    <div className="px-4 py-2.5 border-b border-slate-100 dark:border-slate-800">
                      <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">{user.full_name}</p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">{user.email}</p>
                    </div>

                    <div className="py-1">
                      <Link
                        to={homePath}
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                      >
                        {user.role === 'admin' ? (
                          <ShieldCheck className="w-4 h-4 text-slate-500" />
                        ) : user.role === 'doctor' ? (
                          <Stethoscope className="w-4 h-4 text-slate-500" />
                        ) : (
                          <LayoutDashboard className="w-4 h-4 text-slate-500" />
                        )}
                        <span>
                          {user.role === 'admin' ? 'Admin Portal' : user.role === 'doctor' ? 'Doctor Portal' : 'Dashboard'}
                        </span>
                      </Link>

                      <Link
                        to="/profile"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                      >
                        <User className="w-4 h-4 text-slate-500" />
                        <span>{t('profile_settings')}</span>
                      </Link>
                    </div>

                    <div className="border-t border-slate-100 dark:border-slate-800 pt-1">
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-left transition-colors"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>{t('sign_out')}</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-1.5 sm:gap-2">
                <Link
                  to="/login"
                  className="px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors"
                >
                  {t('sign_in')}
                </Link>
                <Link
                  to="/register-patient"
                  className="px-3.5 py-2 text-xs font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-xl shadow-sm transition-colors"
                >
                  {t('get_started')}
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      <EmergencyModal isOpen={emergencyOpen} onClose={() => setEmergencyOpen(false)} />
    </>
  );
};

export default Navbar;
