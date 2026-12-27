import React from 'react';
import { motion } from 'framer-motion';

const GaugeChart = ({ score = 0, label = 'Health Score', max = 100, suffix }) => {
  const numericScore = Number.isFinite(Number(score)) ? Number(score) : 0;
  const normalized = Math.min(max, Math.max(0, numericScore));
  const percentage = max > 0 ? normalized / max : 0;

  // Exact upper semi-circle arc from (20, 95) to (160, 95) with radius 70
  const radius = 70;
  const arcLength = Math.PI * radius; // ~219.91
  const strokeDashoffset = arcLength * (1 - percentage);

  const isRiskMetric = label.toLowerCase().includes('risk') || label.toLowerCase().includes('probability');
  const getColor = (pct) => {
    if (isRiskMetric) {
      if (pct >= 0.7) return '#e11d48'; // rose-600
      if (pct >= 0.4) return '#d97706'; // amber-600
      return '#059669'; // emerald-600
    }
    if (pct >= 0.75) return '#059669'; // emerald-600
    if (pct >= 0.5) return '#0d9488'; // teal-600
    if (pct >= 0.35) return '#d97706'; // amber-600
    return '#e11d48'; // rose-600
  };

  const activeColor = getColor(percentage);
  const displaySuffix = suffix !== undefined ? suffix : (max === 100 ? '/100' : '');

  return (
    <div className="flex flex-col items-center justify-center py-2">
      <div className="relative w-48 h-28 flex items-end justify-center">
        <svg viewBox="0 0 180 105" className="w-full h-full overflow-visible">
          {/* Background track */}
          <path
            d="M 20 92 A 70 70 0 0 1 160 92"
            fill="none"
            stroke="currentColor"
            strokeWidth="12"
            strokeLinecap="round"
            className="text-slate-100 dark:text-slate-800"
          />
          {/* Animated value arc */}
          <motion.path
            d="M 20 92 A 70 70 0 0 1 160 92"
            fill="none"
            stroke={activeColor}
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={arcLength}
            initial={{ strokeDashoffset: arcLength }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          />
        </svg>

        <div className="absolute bottom-2 inset-x-0 text-center">
          <span className="text-3xl font-bold font-heading tabular-nums text-slate-900 dark:text-white leading-none">
            {numericScore}
          </span>
          {displaySuffix && (
            <span className="text-xs font-medium text-slate-400 dark:text-slate-500 ml-0.5">
              {displaySuffix}
            </span>
          )}
        </div>
      </div>
      <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
        {label}
      </p>
    </div>
  );
};

export default GaugeChart;
