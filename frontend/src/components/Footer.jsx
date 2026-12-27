import React from 'react';
import { Activity, ShieldCheck } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 py-5 px-4 sm:px-6 transition-colors">
      <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-teal-600 dark:text-teal-400" />
          <span className="font-heading font-semibold text-slate-800 dark:text-slate-200">
            MediPredict
          </span>
          <span className="text-slate-300 dark:text-slate-700">|</span>
          <span>© {new Date().getFullYear()} Clinical Risk Analytics Platform</span>
        </div>

        <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
          <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          <span>For informational screening — not a substitute for professional medical diagnosis</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
