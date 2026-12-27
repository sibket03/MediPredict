import React, { useState } from 'react';
import { predictionService } from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';
import PageHeader from '../components/PageHeader';
import ShapChart from '../components/ShapChart';
import GaugeChart from '../components/GaugeChart';
import EmptyState from '../components/EmptyState';
import Toast from '../components/Toast';
import {
  Activity,
  ShieldAlert,
  FileText,
  CheckCircle2,
  AlertCircle,
  Lock,
  RotateCcw,
  ArrowRight,
} from 'lucide-react';

const defaultFemaleData = {
  gender: 'Female',
  pregnancies: 2,
  glucose: 125,
  blood_pressure: 75,
  skin_thickness: 20,
  insulin: 85,
  bmi: 28.5,
  diabetes_pedigree: 0.45,
  age: 38,
};

const defaultMaleData = {
  gender: 'Male',
  pregnancies: 0,
  glucose: 125,
  blood_pressure: 75,
  skin_thickness: 20,
  insulin: 85,
  bmi: 28.5,
  diabetes_pedigree: 0.45,
  age: 38,
};

const DiabetesPrediction = () => {
  const { t } = useLanguage();
  const { showToast } = useToast();
  const [gender, setGender] = useState('female');
  const [formData, setFormData] = useState(defaultFemaleData);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGenderChange = (selectedGender) => {
    setGender(selectedGender);
    setFormData((prev) => ({
      ...prev,
      gender: selectedGender === 'male' ? 'Male' : 'Female',
      pregnancies: selectedGender === 'male' ? 0 : (prev.pregnancies === 0 ? 1 : prev.pregnancies),
    }));
  };

  const handleReset = () => {
    setFormData(gender === 'male' ? defaultMaleData : defaultFemaleData);
    setResult(null);
    setError('');
  };

  const handleChange = (e) => {
    const val = e.target.value === '' ? '' : parseFloat(e.target.value);
    setFormData({ ...formData, [e.target.name]: val });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const payload = {
        ...formData,
        pregnancies: gender === 'male' ? 0 : Number(formData.pregnancies) || 0,
        glucose: Number(formData.glucose) || 0,
        blood_pressure: Number(formData.blood_pressure) || 0,
        skin_thickness: Number(formData.skin_thickness) || 0,
        insulin: Number(formData.insulin) || 0,
        bmi: Number(formData.bmi) || 0,
        diabetes_pedigree: Number(formData.diabetes_pedigree) || 0,
        age: Number(formData.age) || 0,
      };
      const res = await predictionService.predictDiabetes(payload);
      setResult(res);
      showToast('Diabetes risk assessment completed and saved.', 'success');
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to generate prediction.');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPDF = async () => {
    if (!result?.id) return;
    try {
      await predictionService.downloadPDF(result.id);
      showToast('Clinical PDF report downloaded.', 'success');
    } catch {
      showToast('Failed to download PDF report.', 'error');
    }
  };

  const getRiskBadge = (level) => {
    if (level === 'Low') return 'bg-emerald-600 text-white';
    if (level === 'Moderate') return 'bg-amber-600 text-white';
    return 'bg-rose-600 text-white';
  };

  return (
    <div className="space-y-6">
      <PageHeader
        icon={Activity}
        title={t('diabetes_title')}
        subtitle={t('diabetes_sub')}
        iconClass="bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400"
      />

      {error && <Toast message={error} type="error" onClose={() => setError('')} autoHideMs={0} />}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Input Form */}
        <div className="lg:col-span-5 app-card p-5 sm:p-6 rounded-2xl space-y-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white font-heading">
              Biometric Parameters
            </h2>
            <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
              Sex-specific
            </span>
          </div>

          {/* Biological Sex Selector */}
          <div className="space-y-1.5">
            <label className="form-label mb-0">Biological Sex</label>
            <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
              <button
                type="button"
                onClick={() => handleGenderChange('female')}
                className={`py-2 px-3 rounded-lg font-semibold text-xs transition-all ${
                  gender === 'female'
                    ? 'bg-white dark:bg-slate-900 text-teal-700 dark:text-teal-300 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {t('gender_female')}
              </button>
              <button
                type="button"
                onClick={() => handleGenderChange('male')}
                className={`py-2 px-3 rounded-lg font-semibold text-xs transition-all ${
                  gender === 'male'
                    ? 'bg-white dark:bg-slate-900 text-teal-700 dark:text-teal-300 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {t('gender_male')}
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {gender === 'female' ? (
                <div>
                  <label className="form-label flex justify-between">
                    <span>{t('lbl_pregnancies')}</span>
                    <span className="font-normal text-slate-400">count</span>
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="20"
                    name="pregnancies"
                    value={formData.pregnancies}
                    onChange={handleChange}
                    className="form-input py-2 tabular-nums"
                    required
                  />
                </div>
              ) : (
                <div className="bg-slate-50 dark:bg-slate-800/50 border border-dashed border-slate-300 dark:border-slate-700 rounded-xl px-3.5 py-2 flex flex-col justify-center">
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1">
                    <Lock className="w-3 h-3" /> Pregnancies
                  </span>
                  <p className="text-xs font-semibold text-slate-700 dark:text-slate-200 mt-0.5">
                    0 (N/A for male)
                  </p>
                </div>
              )}

              <div>
                <label className="form-label flex justify-between">
                  <span>{t('lbl_glucose')}</span>
                  <span className="font-normal text-slate-400">mg/dL</span>
                </label>
                <input
                  type="number"
                  min="0"
                  max="500"
                  name="glucose"
                  value={formData.glucose}
                  onChange={handleChange}
                  className="form-input py-2 tabular-nums"
                  required
                />
              </div>

              <div>
                <label className="form-label flex justify-between">
                  <span>{t('lbl_bp')}</span>
                  <span className="font-normal text-slate-400">mmHg</span>
                </label>
                <input
                  type="number"
                  min="0"
                  max="250"
                  name="blood_pressure"
                  value={formData.blood_pressure}
                  onChange={handleChange}
                  className="form-input py-2 tabular-nums"
                  required
                />
              </div>

              <div>
                <label className="form-label flex justify-between">
                  <span>{t('lbl_skin_thickness')}</span>
                  <span className="font-normal text-slate-400">mm</span>
                </label>
                <input
                  type="number"
                  min="0"
                  max="120"
                  name="skin_thickness"
                  value={formData.skin_thickness}
                  onChange={handleChange}
                  className="form-input py-2 tabular-nums"
                  required
                />
              </div>

              <div>
                <label className="form-label flex justify-between">
                  <span>{t('lbl_insulin')}</span>
                  <span className="font-normal text-slate-400">μU/mL</span>
                </label>
                <input
                  type="number"
                  min="0"
                  max="900"
                  name="insulin"
                  value={formData.insulin}
                  onChange={handleChange}
                  className="form-input py-2 tabular-nums"
                  required
                />
              </div>

              <div>
                <label className="form-label flex justify-between">
                  <span>{t('lbl_bmi')}</span>
                  <span className="font-normal text-slate-400">kg/m²</span>
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="10"
                  max="80"
                  name="bmi"
                  value={formData.bmi}
                  onChange={handleChange}
                  className="form-input py-2 tabular-nums"
                  required
                />
              </div>

              <div>
                <label className="form-label flex justify-between">
                  <span>{t('lbl_pedigree')}</span>
                  <span className="font-normal text-slate-400">0–2.5</span>
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  max="3"
                  name="diabetes_pedigree"
                  value={formData.diabetes_pedigree}
                  onChange={handleChange}
                  className="form-input py-2 tabular-nums"
                  required
                />
              </div>

              <div>
                <label className="form-label flex justify-between">
                  <span>{t('lbl_age')}</span>
                  <span className="font-normal text-slate-400">yrs</span>
                </label>
                <input
                  type="number"
                  min="1"
                  max="120"
                  name="age"
                  value={formData.age}
                  onChange={handleChange}
                  className="form-input py-2 tabular-nums"
                  required
                />
              </div>
            </div>

            <div className="flex items-center gap-2.5 pt-2">
              <button type="button" onClick={handleReset} className="btn-secondary py-2.5 px-3.5 text-xs">
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
              <button type="submit" disabled={loading} className="btn-primary flex-1 py-2.5 text-xs">
                <span>{loading ? t('evaluating') : t('btn_eval_diabetes')}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>
        </div>

        {/* Results Column */}
        <div className="lg:col-span-7 space-y-5">
          {result ? (
            <>
              {result.emergency_trigger && (
                <div className="p-4 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800/70 rounded-2xl flex items-start gap-3 text-rose-800 dark:text-rose-200">
                  <ShieldAlert className="w-5 h-5 flex-shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
                  <div className="text-xs leading-relaxed">
                    <p className="font-bold">Elevated Risk Threshold Exceeded</p>
                    <p className="mt-0.5">Your calculated risk exceeds 70%. Please consult a qualified endocrinologist for confirmatory clinical testing.</p>
                  </div>
                </div>
              )}

              <div className="app-card p-6 rounded-2xl space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Assessment Outcome
                    </span>
                    <span className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                      {gender === 'male' ? 'Male' : 'Female'}
                    </span>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getRiskBadge(result.risk_level)}`}>
                    {result.prediction_result}
                  </span>
                </div>

                <GaugeChart score={result.risk_percentage} label="Calculated Risk" max={100} suffix="%" />

                <div className="grid grid-cols-3 gap-3 text-center pt-4 border-t border-slate-100 dark:border-slate-800">
                  <div>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400 block">Confidence</span>
                    <span className="text-sm font-bold tabular-nums text-slate-900 dark:text-white">{result.confidence_score}%</span>
                  </div>
                  <div>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400 block">Risk Tier</span>
                    <span className="text-sm font-bold text-slate-900 dark:text-white">{result.risk_level}</span>
                  </div>
                  <div>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400 block">Gestational Factor</span>
                    <span className="text-sm font-bold tabular-nums text-slate-900 dark:text-white">
                      {gender === 'male' ? 'N/A' : formData.pregnancies}
                    </span>
                  </div>
                </div>

                {result.id && (
                  <button type="button" onClick={handleDownloadPDF} className="btn-secondary w-full py-2.5 text-xs">
                    <FileText className="w-4 h-4" />
                    <span>{t('download_pdf_report')}</span>
                  </button>
                )}
              </div>

              <ShapChart features={result.feature_importance} />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="app-card p-5 rounded-2xl border-l-4 border-l-rose-500 space-y-2.5">
                  <div className="flex items-center gap-2 text-rose-700 dark:text-rose-400 text-xs font-bold uppercase tracking-wider">
                    <AlertCircle className="w-4 h-4" /> Factors to Avoid
                  </div>
                  <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    <li><strong className="text-slate-900 dark:text-white">Refined Sugars:</strong> Limit soda, pastries, and high-glycemic foods that spike glucose.</li>
                    <li><strong className="text-slate-900 dark:text-white">Prolonged Sitting:</strong> Take light movement breaks every 60 minutes.</li>
                    <li><strong className="text-slate-900 dark:text-white">Late Heavy Meals:</strong> Avoid large carbohydrate meals within 3 hours of sleep.</li>
                  </ul>
                </div>

                <div className="app-card p-5 rounded-2xl border-l-4 border-l-emerald-500 space-y-2.5">
                  <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 text-xs font-bold uppercase tracking-wider">
                    <CheckCircle2 className="w-4 h-4" /> Recommended Actions
                  </div>
                  <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {Array.isArray(result.recommendations) && result.recommendations.map((rec, i) => (
                      <li key={i}>{rec}</li>
                    ))}
                    <li><strong className="text-slate-900 dark:text-white">Soluble Fiber:</strong> Include oats, legumes, chia seeds, and leafy greens.</li>
                    <li><strong className="text-slate-900 dark:text-white">Post-Meal Walks:</strong> A 15-minute walk after meals supports glucose uptake.</li>
                  </ul>
                </div>
              </div>
            </>
          ) : (
            <div className="app-card rounded-2xl">
              <EmptyState
                icon={Activity}
                title="Ready for Evaluation"
                description="Select biological sex and enter clinical biometric values on the left to generate a risk probability with SHAP feature explanations."
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DiabetesPrediction;
