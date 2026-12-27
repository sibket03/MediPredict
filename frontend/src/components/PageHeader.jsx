import React from 'react';

const PageHeader = ({ icon: Icon, title, subtitle, actions, iconClass = 'bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400' }) => {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
      <div className="flex items-start sm:items-center gap-3.5 min-w-0">
        {Icon && (
          <div className={`p-2.5 rounded-xl flex-shrink-0 border border-slate-200/60 dark:border-slate-700/60 ${iconClass}`}>
            <Icon className="w-5 h-5" />
          </div>
        )}
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white font-heading tracking-tight">
            {title}
          </h1>
          {subtitle && (
            <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
              {subtitle}
            </p>
          )}
        </div>
      </div>
      {actions && (
        <div className="flex flex-wrap items-center gap-2.5 flex-shrink-0">
          {actions}
        </div>
      )}
    </div>
  );
};

export default PageHeader;

