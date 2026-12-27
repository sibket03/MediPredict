import React, { useState } from 'react';
import { healthService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';
import PageHeader from '../components/PageHeader';
import GaugeChart from '../components/GaugeChart';
import EmptyState from '../components/EmptyState';
import { Scale, Dumbbell, CheckCircle2 } from 'lucide-react';

const BMICalculator = () => {
  const { user } = useAuth();
  const { t } = useLanguage();
  const { showToast } = useToast();
  const [formData, setFormData] = useState({
    height_cm: user?.height_cm || 175,
    weight_kg: user?.weight_kg || 75,
    age: user?.age || 30,
    gender: user?.gender || 'Male',
  });
  const [res, setRes] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleCalculate = async (e) => {
    e.preventDefault();
    if (!formData.height_cm || !formData.weight_kg || formData.height_cm <= 0 || formData.weight_kg <= 0) {
      showToast('Please enter valid height and weight values.', 'error');
      return;
    }
    setLoading(true);
    try {
      const data = await healthService.calculateBMI({
        height_cm: Number(formData.height_cm),
        weight_kg: Number(formData.weight_kg),
        age: Number(formData.age),
        gender: formData.gender,
      });
      setRes(data);
    } catch {
      showToast('Failed to calculate BMI. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        icon={Scale}
        title={t('bmi_calc_title')}
        subtitle={t('bmi_calc_sub')}
        iconClass="bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400"
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 app-card p-5 sm:p-6 rounded-2xl space-y-5">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white font-heading">
            Body Measurements
          </h2>

          <form onSubmit={handleCalculate} className="space-y-4">
            <div>
              <label className="form-label">{t('lbl_height')}</label>
              <input
                type="number"
                min="50"
                max="260"
                required
                value={formData.height_cm}
                onChange={(e) => setFormData({ ...formData, height_cm: e.target.value })}
                className="form-input tabular-nums"
              />
            </div>
            <div>
              <label className="form-label">{t('lbl_weight')}</label>
              <input
                type="number"
                min="10"
                max="350"
                step="0.1"
                required
                value={formData.weight_kg}
                onChange={(e) => setFormData({ ...formData, weight_kg: e.target.value })}
                className="form-input tabular-nums"
              />
            </div>
            <div className="grid grid-cols-2 gap-3.5">
              <div>
                <label className="form-label">{t('lbl_age')}</label>
                <input
                  type="number"
                  min="1"
                  max="120"
                  required
                  value={formData.age}
                  onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                  className="form-input tabular-nums"
                />
              </div>
              <div>
                <label className="form-label">{t('lbl_gender')}</label>
                <select
                  value={formData.gender}
                  onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                  className="form-select"
                >
                  <option value="Male">{t('gender_male')}</option>
                  <option value="Female">{t('gender_female')}</option>
                </select>
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full py-2.5 text-xs">
              {loading ? t('calculating') : t('btn_calc_bmi_fat')}
            </button>
          </form>
        </div>

        <div className="lg:col-span-7 app-card p-6 rounded-2xl">
          {res ? (
            <div className="space-y-6">
              <div className="text-center">
                <h2 className="text-sm font-bold text-slate-900 dark:text-white font-heading mb-2">
                  {t('bmi_results_title')}
                </h2>
                <GaugeChart score={res.bmi} label="BMI Index" max={40} suffix="kg/m²" />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200/70 dark:border-slate-700/60">
                  <span className="text-slate-500 dark:text-slate-400 block text-[11px]">Category</span>
                  <span className="font-bold text-slate-900 dark:text-white mt-0.5 block">{res.category}</span>
                </div>
                <div className="p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200/70 dark:border-slate-700/60">
                  <span className="text-slate-500 dark:text-slate-400 block text-[11px]">{t('body_fat_est')}</span>
                  <span className="font-bold tabular-nums text-slate-900 dark:text-white mt-0.5 block">{res.body_fat_estimate}%</span>
                </div>
                <div className="p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200/70 dark:border-slate-700/60">
                  <span className="text-slate-500 dark:text-slate-400 block text-[11px]">{t('daily_cals')}</span>
                  <span className="font-bold tabular-nums text-slate-900 dark:text-white mt-0.5 block">{res.daily_calories} kcal</span>
                </div>
                <div className="p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200/70 dark:border-slate-700/60">
                  <span className="text-slate-500 dark:text-slate-400 block text-[11px]">Water Goal</span>
                  <span className="font-bold tabular-nums text-slate-900 dark:text-white mt-0.5 block">{res.recommended_water_ml} mL</span>
                </div>
              </div>

              {res.healthy_weight_range && (
                <div className="p-3.5 bg-teal-50 dark:bg-teal-950/40 rounded-xl border border-teal-200 dark:border-teal-800/60 text-xs font-semibold text-teal-800 dark:text-teal-200 text-center">
                  Healthy Weight Range: {res.healthy_weight_range}
                </div>
              )}

              {Array.isArray(res.exercise_recommendations) && res.exercise_recommendations.length > 0 && (
                <div className="space-y-2.5 pt-3 border-t border-slate-100 dark:border-slate-800">
                  <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                    <Dumbbell className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                    Activity Recommendations
                  </h3>
                  <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
                    {res.exercise_recommendations.map((rec, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-teal-600 dark:text-teal-400 flex-shrink-0 mt-0.5" />
                        <span>{rec}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ) : (
            <EmptyState
              icon={Scale}
              title="Calculate your body metrics"
              description={t('empty_bmi_msg')}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default BMICalculator;
