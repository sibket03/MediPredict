import React, { useState, useEffect, useCallback } from 'react';
import { healthService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';
import PageHeader from '../components/PageHeader';
import LoadingSkeleton from '../components/LoadingSkeleton';
import { Utensils, Coffee, Moon, Sun, Apple, CheckCircle2, Dumbbell, Target, Calculator } from 'lucide-react';

const DietRecommendation = () => {
  const { user } = useAuth();
  const { t } = useLanguage();
  const { showToast } = useToast();
  const [diet, setDiet] = useState(null);
  const [loading, setLoading] = useState(true);
  const [calculating, setCalculating] = useState(false);

  const [form, setForm] = useState({
    weight_kg: user?.weight_kg || 70,
    height_cm: user?.height_cm || 175,
    age: user?.age || 30,
    gender: user?.gender || 'Male',
    activity_level: 'moderate',
    goal: 'maintenance',
  });

  const fetchDietPlan = useCallback(async (params, showSuccess = false) => {
    setCalculating(true);
    const w = parseFloat(params.weight_kg);
    const h = parseFloat(params.height_cm);
    const bmiVal = h > 0 ? w / ((h / 100) ** 2) : 22;
    try {
      const data = await healthService.getDietPlan({
        bmi: bmiVal,
        age: parseInt(params.age, 10),
        gender: params.gender,
        weight_kg: w,
        height_cm: h,
        activity_level: params.activity_level,
        goal: params.goal,
        diabetes_risk: 'Low Risk',
        cancer_risk: 'Low Risk',
      });
      setDiet(data);
      if (showSuccess) showToast('Meal and macro plan updated.', 'success');
    } catch {
      showToast('Failed to generate diet plan.', 'error');
    } finally {
      setLoading(false);
      setCalculating(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchDietPlan(form, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    fetchDietPlan(form, true);
  };

  if (loading) return <LoadingSkeleton count={3} height="h-32" />;

  const mealCards = diet
    ? [
        { key: 'breakfast', data: diet.breakfast, icon: Coffee, fallbackTitle: t('meal_breakfast'), color: 'text-amber-600 dark:text-amber-400' },
        { key: 'lunch', data: diet.lunch, icon: Sun, fallbackTitle: t('meal_lunch'), color: 'text-orange-600 dark:text-orange-400' },
        { key: 'dinner', data: diet.dinner, icon: Moon, fallbackTitle: t('meal_dinner'), color: 'text-indigo-600 dark:text-indigo-400' },
        { key: 'snacks', data: diet.snacks, icon: Apple, fallbackTitle: t('meal_snack'), color: 'text-emerald-600 dark:text-emerald-400' },
      ].filter((m) => m.data)
    : [];

  return (
    <div className="space-y-6">
      <PageHeader
        icon={Utensils}
        title={t('tdee_title')}
        subtitle={t('tdee_sub')}
      />

      {/* Calculator Form */}
      <div className="app-card p-5 sm:p-6 rounded-2xl space-y-4">
        <div className="flex items-center gap-2 pb-3 border-b border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white font-bold text-sm font-heading">
          <Calculator className="w-4 h-4 text-teal-600 dark:text-teal-400" />
          <span>{t('body_params_title')}</span>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
            <div>
              <label className="form-label">{t('lbl_weight')}</label>
              <input type="number" step="0.1" min="10" max="350" required value={form.weight_kg} onChange={(e) => setForm({ ...form, weight_kg: e.target.value })} className="form-input py-2 tabular-nums" />
            </div>
            <div>
              <label className="form-label">{t('lbl_height')}</label>
              <input type="number" min="50" max="260" required value={form.height_cm} onChange={(e) => setForm({ ...form, height_cm: e.target.value })} className="form-input py-2 tabular-nums" />
            </div>
            <div>
              <label className="form-label">{t('lbl_age')}</label>
              <input type="number" min="1" max="120" required value={form.age} onChange={(e) => setForm({ ...form, age: e.target.value })} className="form-input py-2 tabular-nums" />
            </div>
            <div>
              <label className="form-label">{t('lbl_gender')}</label>
              <select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })} className="form-select py-2">
                <option value="Male">{t('gender_male')}</option>
                <option value="Female">{t('gender_female')}</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="form-label flex items-center gap-1.5">
                <Dumbbell className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                {t('lbl_workout_level')}
              </label>
              <select value={form.activity_level} onChange={(e) => setForm({ ...form, activity_level: e.target.value })} className="form-select py-2">
                <option value="sedentary">{t('opt_sedentary')}</option>
                <option value="light">{t('opt_light')}</option>
                <option value="moderate">{t('opt_moderate')}</option>
                <option value="active">{t('opt_very_active')}</option>
              </select>
            </div>
            <div>
              <label className="form-label flex items-center gap-1.5">
                <Target className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                {t('lbl_nutrition_goal')}
              </label>
              <select value={form.goal} onChange={(e) => setForm({ ...form, goal: e.target.value })} className="form-select py-2">
                <option value="maintenance">{t('opt_maintenance')}</option>
                <option value="weight_loss">{t('opt_weight_loss')}</option>
                <option value="muscle_gain">{t('opt_muscle_gain')}</option>
              </select>
            </div>
          </div>

          <button type="submit" disabled={calculating} className="btn-primary w-full sm:w-auto py-2.5 px-6 text-xs">
            {calculating ? t('calculating') : t('btn_calc_meal_plan')}
          </button>
        </form>
      </div>

      {diet && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
            <div className="app-card p-4 rounded-2xl">
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 block">{t('bmr_basal_rate')}</span>
              <span className="text-xl font-bold font-heading tabular-nums text-slate-900 dark:text-white block mt-1">
                {diet.bmr} <span className="text-xs font-normal text-slate-400">kcal</span>
              </span>
            </div>
            <div className="app-card p-4 rounded-2xl">
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 block">{t('tdee_daily_burn')}</span>
              <span className="text-xl font-bold font-heading tabular-nums text-slate-900 dark:text-white block mt-1">
                {diet.tdee} <span className="text-xs font-normal text-slate-400">kcal</span>
              </span>
            </div>
            <div className="app-card p-4 rounded-2xl border-teal-300 dark:border-teal-700 bg-teal-50/50 dark:bg-teal-950/30">
              <span className="text-[11px] font-semibold text-teal-700 dark:text-teal-300 block">{t('daily_target')}</span>
              <span className="text-xl font-bold font-heading tabular-nums text-teal-700 dark:text-teal-300 block mt-1">
                {diet.total_calories} <span className="text-xs font-normal">kcal</span>
              </span>
            </div>
            <div className="app-card p-4 rounded-2xl">
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 block">{t('protein_grams')}</span>
              <span className="text-xl font-bold font-heading tabular-nums text-slate-900 dark:text-white block mt-1">
                {diet.protein_g} <span className="text-xs font-normal text-slate-400">g</span>
              </span>
            </div>
            <div className="app-card p-4 rounded-2xl col-span-2 sm:col-span-1">
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 block">{t('carbs_fat')}</span>
              <span className="text-base font-bold font-heading tabular-nums text-slate-900 dark:text-white block mt-1.5">
                {diet.carbs_g}g C / {diet.fat_g}g F
              </span>
            </div>
          </div>

          <div className="p-3.5 bg-teal-50 dark:bg-teal-950/40 rounded-xl border border-teal-200 dark:border-teal-800/60 text-xs font-semibold text-teal-800 dark:text-teal-200 flex items-center gap-2">
            <Target className="w-4 h-4 flex-shrink-0" />
            <span>{diet.goal || t('goal_direction')}</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {mealCards.map(({ key, data, icon: Icon, fallbackTitle, color }) => (
              <div key={key} className="app-card rounded-2xl p-5 space-y-3.5">
                <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-100 dark:border-slate-800">
                  <div className={`flex items-center gap-2 font-semibold text-sm ${color}`}>
                    <Icon className="w-4 h-4 flex-shrink-0" />
                    <span className="text-slate-900 dark:text-white">{data.title || fallbackTitle}</span>
                  </div>
                  <span className="text-xs font-semibold tabular-nums text-slate-500 dark:text-slate-400 flex-shrink-0">
                    ~{data.calories} kcal
                  </span>
                </div>
                <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
                  {data.items?.map((item, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-teal-600 dark:text-teal-400 flex-shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default DietRecommendation;
