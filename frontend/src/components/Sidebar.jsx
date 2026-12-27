import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { messageService } from '../services/api';
import {
  LayoutDashboard,
  Activity,
  Dna,
  Scale,
  Utensils,
  Droplet,
  History,
  MessageSquare,
  Stethoscope,
  ShieldCheck,
  Bot,
  User,
  X,
} from 'lucide-react';

const Sidebar = ({ mobileOpen = false, onClose }) => {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [totalUnread, setTotalUnread] = useState(0);

  useEffect(() => {
    if (!user || user.role === 'admin') return;
    let cancelled = false;

    const checkUnread = async () => {
      if (document.hidden) return;
      try {
        const contacts = await messageService.getContacts();
        if (!cancelled && Array.isArray(contacts)) {
          setTotalUnread(contacts.reduce((acc, c) => acc + (c.unread_count || 0), 0));
        }
      } catch {
        // Silent background refresh
      }
    };

    checkUnread();
    const interval = setInterval(checkUnread, 8000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [user]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen, onClose]);

  if (!user) return null;

  const role = (user.role || '').toLowerCase().trim();
  const isDoctor = role === 'doctor';
  const isAdmin = role === 'admin';

  const sections = isAdmin
    ? [
        {
          title: t('admin_portal') || 'Administration',
          items: [
            { to: '/admin-dashboard', label: t('nav_admin_analytics') || 'Analytics & Users', icon: ShieldCheck },
          ],
        },
        {
          title: 'Account',
          items: [
            { to: '/profile', label: t('profile_settings'), icon: User },
          ],
        },
      ]
    : isDoctor
      ? [
          {
            title: t('doctor_portal') || 'Clinical Practice',
            items: [
              { to: '/doctor-dashboard', label: t('nav_doctor_portal') || 'Doctor Portal', icon: Stethoscope },
              { to: '/inbox', label: t('nav_patient_consultations') || 'Consultations', icon: MessageSquare, badge: totalUnread },
            ],
          },
          {
            title: 'Account',
            items: [
              { to: '/profile', label: t('profile_settings'), icon: User },
            ],
          },
        ]
      : [
          {
            title: 'Overview',
            items: [
              { to: '/dashboard', label: t('nav_dashboard'), icon: LayoutDashboard },
              { to: '/prediction-history', label: t('nav_reports'), icon: History },
              { to: '/inbox', label: t('nav_inbox'), icon: MessageSquare, badge: totalUnread },
            ],
          },
          {
            title: 'AI Diagnostics',
            items: [
              { to: '/diabetes-prediction', label: t('nav_diabetes'), icon: Activity },
              { to: '/cancer-prediction', label: t('nav_cancer'), icon: Dna },
              { to: '/chatbot', label: t('nav_chatbot') || 'AI Health Assistant', icon: Bot },
            ],
          },
          {
            title: 'Wellness & Care',
            items: [
              { to: '/bmi-calculator', label: t('nav_bmi'), icon: Scale },
              { to: '/diet-recommendation', label: t('nav_diet'), icon: Utensils },
              { to: '/water-tracker', label: t('nav_water'), icon: Droplet },
            ],
          },
        ];

  const renderNavContent = (isMobile = false) => (
    <div className="flex flex-col h-full">
      {isMobile && (
        <div className="flex items-center justify-between px-4 h-16 border-b border-slate-200 dark:border-slate-800 flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-teal-600 rounded-lg text-white flex items-center justify-center">
              <Activity className="w-4 h-4" />
            </div>
            <span className="font-heading text-sm font-bold text-slate-900 dark:text-white">
              {t('brand_title')}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Close navigation menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      )}

      <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-6">
        {sections.map((section) => (
          <div key={section.title}>
            <div className="px-3 mb-2 text-[11px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
              {section.title}
            </div>
            <div className="space-y-0.5">
              {section.items.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => isMobile && onClose?.()}
                    className={({ isActive }) =>
                      `group flex items-center justify-between gap-2.5 px-3 py-2 rounded-xl text-[13px] font-medium transition-colors ${
                        isActive
                          ? 'bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 font-semibold'
                          : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-slate-100'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <span className="flex items-center gap-2.5 min-w-0">
                          <Icon
                            className={`w-4 h-4 flex-shrink-0 transition-colors ${
                              isActive
                                ? 'text-teal-600 dark:text-teal-400'
                                : 'text-slate-400 dark:text-slate-500 group-hover:text-slate-600 dark:group-hover:text-slate-300'
                            }`}
                          />
                          <span className="truncate">{item.label}</span>
                        </span>
                        {item.badge > 0 && (
                          <span className="px-1.5 py-0.5 min-w-[20px] text-center rounded-full bg-rose-600 text-white text-[10px] font-bold leading-none">
                            {item.badge}
                          </span>
                        )}
                      </>
                    )}
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="p-3 border-t border-slate-200 dark:border-slate-800 flex-shrink-0">
        <div className="px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/60">
          <div className="text-[11px] font-semibold text-slate-900 dark:text-slate-100 capitalize">
            {role} Portal
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
            {user.email}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Persistent Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 flex-shrink-0 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 sticky top-16 h-[calc(100vh-4rem)]">
        {renderNavContent(false)}
      </aside>

      {/* Mobile Slide-Over Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={onClose}
              className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 320 }}
              className="relative w-72 max-w-[85vw] bg-white dark:bg-slate-900 h-full shadow-2xl border-r border-slate-200 dark:border-slate-800"
            >
              {renderNavContent(true)}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Sidebar;
