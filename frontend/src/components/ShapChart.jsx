import React from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown } from 'lucide-react';

const ShapChart = ({ features = [] }) => {
  if (!features || features.length === 0) return null;

  const displayFeatures = features.filter((f) => {
    const val = f.value;
    return val !== 0 && val !== '0' && val !== '0.0' && val !== false && val !== null && val !== undefined;
  });

  const activeFeatures = displayFeatures.length > 0 ? displayFeatures : features;
  const maxAbs = Math.max(...activeFeatures.map((f) => Math.abs(f.contribution || 0))) || 1;

  return (
    <div className="app-card rounded-2xl p-5 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white font-heading">
            Explainable AI (SHAP) Feature Contributions
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Individual clinical factors driving your predicted risk score
          </p>
        </div>
        <div className="flex items-center gap-3 text-xs font-medium">
          <span className="flex items-center gap-1 text-rose-600 dark:text-rose-400">
            <TrendingUp className="w-3.5 h-3.5" /> Raises risk
          </span>
          <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
            <TrendingDown className="w-3.5 h-3.5" /> Lowers risk
          </span>
        </div>
      </div>

      <div className="space-y-3.5">
        {activeFeatures.map((item, index) => {
          const isRisk = item.effect === 'Increases Risk';
          const barWidthPct = Math.min(100, Math.max(8, (Math.abs(item.contribution || 0) / maxAbs) * 100));

          return (
            <div key={index} className="space-y-1.5">
              <div className="flex items-center justify-between gap-3 text-xs">
                <span className="font-medium text-slate-800 dark:text-slate-200 truncate">
                  {item.feature_name}{' '}
                  <span className="text-slate-400 dark:text-slate-500 font-normal tabular-nums">
                    ({item.value})
                  </span>
                </span>
                <span
                  className={`font-semibold tabular-nums flex-shrink-0 ${
                    isRisk ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'
                  }`}
                >
                  {item.contribution > 0 ? `+${item.contribution}` : item.contribution}
                </span>
              </div>

              <div className="w-full h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${barWidthPct}%` }}
                  transition={{ duration: 0.5, delay: Math.min(index * 0.05, 0.35), ease: 'easeOut' }}
                  className={`h-full rounded-full ${
                    isRisk ? 'bg-rose-500' : 'bg-emerald-500'
                  }`}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ShapChart;
