import React, { useState, useEffect, useCallback } from 'react';
import { healthService } from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';
import PageHeader from '../components/PageHeader';
import LoadingSkeleton from '../components/LoadingSkeleton';
import { motion } from 'framer-motion';
import { Droplet, Plus, CheckCircle2 } from 'lucide-react';

const WaterTracker = () => {
  const { t } = useLanguage();
  const { showToast } = useToast();
  const [log, setLog] = useState({ amount_ml: 0, daily_goal_ml: 2500, percentage: 0 });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const fetchWater = useCallback(async () => {
    try {
      const data = await healthService.getTodayWater();
      if (data) setLog(data);
    } catch {
      showToast('Failed to load hydration log.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchWater();
  }, [fetchWater]);

  const handleAddWater = async (amount) => {
    setSubmitting(true);
    try {
      const updated = await healthService.logWater(amount, log.daily_goal_ml || 2500);
      setLog(updated);
      showToast(`Logged +${amount} mL of water.`, 'success');
    } catch {
      showToast('Failed to log water intake.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const dailyGoal = log.daily_goal_ml || 2500;
  const clampedPct = Math.min(100, Math.max(0, Number(log.percentage) || 0));
  const remaining = Math.max(0, dailyGoal - (log.amount_ml || 0));
  const circumference = 2 * Math.PI * 52; // ~326.73

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <PageHeader
        icon={Droplet}
        title={t('water_tracker_title')}
        subtitle={t('water_tracker_sub')}
        iconClass="bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400"
      />

      {loading ? (
        <LoadingSkeleton count={1} height="h-80" />
      ) : (
        <div className="app-card p-8 sm:p-10 rounded-2xl flex flex-col items-center justify-center space-y-7">
          <div className="relative w-52 h-52 flex items-center justify-center">
            <svg className="w-52 h-52 -rotate-90" viewBox="0 0 128 128">
              <circle
                cx="64"
                cy="64"
                r="52"
                stroke="currentColor"
                strokeWidth="11"
                className="text-slate-100 dark:text-slate-800"
                fill="transparent"
              />
              <motion.circle
                cx="64"
                cy="64"
                r="52"
                stroke="#0d9488"
                strokeWidth="11"
                fill="transparent"
                strokeDasharray={circumference}
                initial={{ strokeDashoffset: circumference }}
                animate={{ strokeDashoffset: circumference * (1 - clampedPct / 100) }}
                transition={{ duration: 0.8, ease: 'easeOut' }}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-3xl font-bold font-heading tabular-nums text-slate-900 dark:text-white">
                {log.amount_ml}
              </span>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-0.5">
                / {dailyGoal} mL
              </span>
            </div>
          </div>

          <div className="text-center space-y-1">
            {clampedPct >= 100 ? (
              <p className="text-base font-bold text-emerald-600 dark:text-emerald-400 flex items-center justify-center gap-1.5">
                <CheckCircle2 className="w-5 h-5" /> Daily hydration goal reached
              </p>
            ) : (
              <p className="text-base font-bold text-teal-600 dark:text-teal-400 font-heading tabular-nums">
                {Math.round(clampedPct)}% {t('goal_achieved')}
              </p>
            )}
            <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {remaining > 0 ? `${remaining} mL remaining today` : 'Great work staying hydrated today.'}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 w-full max-w-md">
            {[250, 500, 1000].map((ml) => (
              <button
                key={ml}
                type="button"
                disabled={submitting}
                onClick={() => handleAddWater(ml)}
                className="btn-secondary py-3 text-xs flex-col gap-1 hover:border-teal-500/50"
              >
                <span className="flex items-center gap-1 font-bold text-teal-700 dark:text-teal-300 tabular-nums">
                  <Plus className="w-3.5 h-3.5" /> {ml} mL
                </span>
                <span className="text-[10px] text-slate-400 font-normal">
                  {ml === 250 ? '1 glass' : ml === 500 ? '1 bottle' : '1 liter'}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default WaterTracker;
