import React, { useEffect } from 'react';
import { CheckCircle2, AlertCircle, X, Info } from 'lucide-react';

const Toast = ({ message, type = 'success', onClose, autoHideMs = 4500 }) => {
  useEffect(() => {
    if (!message || !onClose || !autoHideMs) return;
    const timer = setTimeout(onClose, autoHideMs);
    return () => clearTimeout(timer);
  }, [message, onClose, autoHideMs]);

  if (!message) return null;

  const variants = {
    success: {
      icon: CheckCircle2,
      classes: 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800/70 text-emerald-800 dark:text-emerald-200',
      iconClasses: 'text-emerald-600 dark:text-emerald-400',
    },
    error: {
      icon: AlertCircle,
      classes: 'bg-rose-50 dark:bg-rose-950/50 border-rose-200 dark:border-rose-800/70 text-rose-800 dark:text-rose-200',
      iconClasses: 'text-rose-600 dark:text-rose-400',
    },
    info: {
      icon: Info,
      classes: 'bg-teal-50 dark:bg-teal-950/50 border-teal-200 dark:border-teal-800/70 text-teal-900 dark:text-teal-200',
      iconClasses: 'text-teal-600 dark:text-teal-400',
    },
  };

  const cfg = variants[type] || variants.info;
  const Icon = cfg.icon;

  return (
    <div
      role="status"
      className={`flex items-center gap-3 px-4 py-3 rounded-xl border text-xs font-medium ${cfg.classes}`}
    >
      <Icon className={`w-4 h-4 flex-shrink-0 ${cfg.iconClasses}`} />
      <span className="flex-1 leading-relaxed">{message}</span>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          className="p-0.5 rounded-md opacity-70 hover:opacity-100 transition-opacity"
          aria-label="Dismiss message"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
};

export default Toast;
