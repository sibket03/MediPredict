import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { predictionService } from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';
import PageHeader from '../components/PageHeader';
import GaugeChart from '../components/GaugeChart';
import ShapChart from '../components/ShapChart';
import EmptyState from '../components/EmptyState';
import Toast from '../components/Toast';
import { Dna, FileText, CheckCircle2, ArrowRight, AlertCircle } from 'lucide-react';

const CancerPrediction = () => {
  const { t } = useLanguage();
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeType = searchParams.get('type') || 'lung';

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [breastForm, setBreastForm] = useState({
    radius_mean: 14.2,
    texture_mean: 19.5,
    perimeter_mean: 92.0,
    area_mean: 650.0,
    smoothness_mean: 0.096,
    compactness_mean: 0.104,
    concavity_mean: 0.088,
    concave_points_mean: 0.048,
    symmetry_mean: 0.18,
    fractal_dimension_mean: 0.062,
  });

  const [lungForm, setLungForm] = useState({
    age: 55,
    smoking: 1,
    yellow_fingers: 1,
    anxiety: 0,
    peer_pressure: 0,
    chronic_disease: 1,
    fatigue: 1,
    allergy: 0,
    wheezing: 1,
    alcohol_consuming: 1,
    coughing: 1,
    shortness_of_breath: 1,
    swallowing_difficulty: 0,
    chest_pain: 1,
  });

  const [oralForm, setOralForm] = useState({
    age: 48,
    tobacco_use: 1,
    alcohol_consumption: 1,
    betel_quid: 0,
    oral_hygiene: 1,
    sun_exposure: 0,
    lesion_presence: 1,
    difficulty_swallowing: 0,
    unexplained_bleeding: 0,
  });

  const [skinForm, setSkinForm] = useState({
    asymmetry: 1,
    border_irregularity: 1,
    color_variation: 1,
    diameter_mm: 6.5,
    evolution_changes: 1,
    itching_bleeding: 0,
    sunburn_history: 1,
    family_history: 0,
    skin_type: 2,
  });

  const [cervicalForm, setCervicalForm] = useState({
    age: 36,
    num_partners: 3,
    first_intercourse_age: 18,
    num_pregnancies: 2,
    smokes_years: 0,
    hormonal_contraceptives_years: 3,
    iud_years: 0,
    stds_count: 0,
    hpv_positive: 0,
  });

  const tabs = [
    { key: 'lung', label: t('cancer_tab_lung') },
    { key: 'skin', label: t('cancer_tab_skin') },
    { key: 'oral', label: t('cancer_tab_oral') },
    { key: 'breast', label: t('cancer_tab_breast') },
    { key: 'cervical', label: t('cancer_tab_cervical') },
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      let res;
      if (activeType === 'breast') res = await predictionService.predictBreastCancer(breastForm);
      else if (activeType === 'lung') res = await predictionService.predictLungCancer(lungForm);
      else if (activeType === 'oral') res = await predictionService.predictOralCancer(oralForm);
      else if (activeType === 'skin') res = await predictionService.predictSkinCancer(skinForm);
      else if (activeType === 'cervical') res = await predictionService.predictCervicalCancer(cervicalForm);
      setResult(res);
      showToast('Screening completed and saved to your history.', 'success');
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to generate cancer risk prediction.');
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
        icon={Dna}
        title={t('cancer_title')}
        subtitle={t('cancer_sub')}
        iconClass="bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400"
      />

      {/* Module Tabs */}
      <div className="overflow-x-auto pb-1">
        <div className="inline-flex min-w-full sm:min-w-0 gap-1.5 p-1 bg-slate-200/70 dark:bg-slate-800/80 rounded-xl">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => {
                setSearchParams({ type: tab.key });
                setResult(null);
                setError('');
              }}
              className={`px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                activeType === tab.key
                  ? 'bg-white dark:bg-slate-900 text-teal-700 dark:text-teal-300 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {error && <Toast message={error} type="error" onClose={() => setError('')} autoHideMs={0} />}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Form */}
        <div className="lg:col-span-6 app-card p-5 sm:p-6 rounded-2xl space-y-5">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white font-heading">
            {t(`form_${activeType}_header`)}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            {activeType === 'breast' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="form-label">{t('lbl_mean_radius')}</label>
                  <input type="number" step="0.1" value={breastForm.radius_mean} onChange={(e) => setBreastForm({ ...breastForm, radius_mean: parseFloat(e.target.value) || 0 })} className="form-input py-2 tabular-nums" />
                </div>
                <div>
                  <label className="form-label">{t('lbl_mean_texture')}</label>
                  <input type="number" step="0.1" value={breastForm.texture_mean} onChange={(e) => setBreastForm({ ...breastForm, texture_mean: parseFloat(e.target.value) || 0 })} className="form-input py-2 tabular-nums" />
                </div>
                <div>
                  <label className="form-label">{t('lbl_mean_perimeter')}</label>
                  <input type="number" step="0.1" value={breastForm.perimeter_mean} onChange={(e) => setBreastForm({ ...breastForm, perimeter_mean: parseFloat(e.target.value) || 0 })} className="form-input py-2 tabular-nums" />
                </div>
                <div>
                  <label className="form-label">{t('lbl_mean_area')}</label>
                  <input type="number" step="1" value={breastForm.area_mean} onChange={(e) => setBreastForm({ ...breastForm, area_mean: parseFloat(e.target.value) || 0 })} className="form-input py-2 tabular-nums" />
                </div>
                <div>
                  <label className="form-label">{t('lbl_mean_concavity')}</label>
                  <input type="number" step="0.01" value={breastForm.concavity_mean} onChange={(e) => setBreastForm({ ...breastForm, concavity_mean: parseFloat(e.target.value) || 0 })} className="form-input py-2 tabular-nums" />
                </div>
                <div>
                  <label className="form-label">{t('lbl_concave_points')}</label>
                  <input type="number" step="0.01" value={breastForm.concave_points_mean} onChange={(e) => setBreastForm({ ...breastForm, concave_points_mean: parseFloat(e.target.value) || 0 })} className="form-input py-2 tabular-nums" />
                </div>
              </div>
            )}

            {activeType === 'lung' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="form-label">{t('lbl_age')}</label>
                  <input type="number" min="1" max="120" value={lungForm.age} onChange={(e) => setLungForm({ ...lungForm, age: parseInt(e.target.value, 10) || 0 })} className="form-input py-2 tabular-nums" />
                </div>
                <div>
                  <label className="form-label">{t('lbl_smoking')}</label>
                  <select value={lungForm.smoking} onChange={(e) => setLungForm({ ...lungForm, smoking: parseInt(e.target.value, 10) })} className="form-select py-2">
                    <option value={0}>{t('no')}</option>
                    <option value={1}>{t('yes')}</option>
                  </select>
                </div>
                <div>
                  <label className="form-label">{t('lbl_coughing')}</label>
                  <select value={lungForm.coughing} onChange={(e) => setLungForm({ ...lungForm, coughing: parseInt(e.target.value, 10) })} className="form-select py-2">
                    <option value={0}>{t('no')}</option>
                    <option value={1}>{t('yes')}</option>
                  </select>
                </div>
                <div>
                  <label className="form-label">{t('lbl_chest_pain')}</label>
                  <select value={lungForm.chest_pain} onChange={(e) => setLungForm({ ...lungForm, chest_pain: parseInt(e.target.value, 10) })} className="form-select py-2">
                    <option value={0}>{t('no')}</option>
                    <option value={1}>{t('yes')}</option>
                  </select>
                </div>
                <div>
                  <label className="form-label">{t('lbl_wheezing')}</label>
                  <select value={lungForm.wheezing} onChange={(e) => setLungForm({ ...lungForm, wheezing: parseInt(e.target.value, 10) })} className="form-select py-2">
                    <option value={0}>{t('no')}</option>
                    <option value={1}>{t('yes')}</option>
                  </select>
                </div>
                <div>
                  <label className="form-label">{t('lbl_breath')}</label>
                  <select value={lungForm.shortness_of_breath} onChange={(e) => setLungForm({ ...lungForm, shortness_of_breath: parseInt(e.target.value, 10) })} className="form-select py-2">
                    <option value={0}>{t('no')}</option>
                    <option value={1}>{t('yes')}</option>
                  </select>
                </div>
              </div>
            )}

            {activeType === 'oral' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="form-label">{t('lbl_tobacco')}</label>
                  <select value={oralForm.tobacco_use} onChange={(e) => setOralForm({ ...oralForm, tobacco_use: parseInt(e.target.value, 10) })} className="form-select py-2">
                    <option value={0}>{t('no')}</option>
                    <option value={1}>{t('yes')}</option>
                  </select>
                </div>
                <div>
                  <label className="form-label">{t('lbl_betel_quid')}</label>
                  <select value={oralForm.betel_quid} onChange={(e) => setOralForm({ ...oralForm, betel_quid: parseInt(e.target.value, 10) })} className="form-select py-2">
                    <option value={0}>{t('no')}</option>
                    <option value={1}>{t('yes')}</option>
                  </select>
                </div>
                <div>
                  <label className="form-label">{t('lbl_lesions')}</label>
                  <select value={oralForm.lesion_presence} onChange={(e) => setOralForm({ ...oralForm, lesion_presence: parseInt(e.target.value, 10) })} className="form-select py-2">
                    <option value={0}>{t('no')}</option>
                    <option value={1}>{t('yes')}</option>
                  </select>
                </div>
                <div>
                  <label className="form-label">{t('lbl_oral_hygiene')}</label>
                  <select value={oralForm.oral_hygiene} onChange={(e) => setOralForm({ ...oralForm, oral_hygiene: parseInt(e.target.value, 10) })} className="form-select py-2">
                    <option value={0}>Good</option>
                    <option value={1}>Fair</option>
                    <option value={2}>Poor</option>
                  </select>
                </div>
              </div>
            )}

            {activeType === 'skin' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="form-label">{t('lbl_asymmetry')}</label>
                  <select value={skinForm.asymmetry} onChange={(e) => setSkinForm({ ...skinForm, asymmetry: parseInt(e.target.value, 10) })} className="form-select py-2">
                    <option value={0}>{t('no')}</option>
                    <option value={1}>{t('yes')}</option>
                  </select>
                </div>
                <div>
                  <label className="form-label">{t('lbl_border')}</label>
                  <select value={skinForm.border_irregularity} onChange={(e) => setSkinForm({ ...skinForm, border_irregularity: parseInt(e.target.value, 10) })} className="form-select py-2">
                    <option value={0}>{t('no')}</option>
                    <option value={1}>{t('yes')}</option>
                  </select>
                </div>
                <div>
                  <label className="form-label">{t('lbl_diameter')}</label>
                  <input type="number" step="0.5" min="0" value={skinForm.diameter_mm} onChange={(e) => setSkinForm({ ...skinForm, diameter_mm: parseFloat(e.target.value) || 0 })} className="form-input py-2 tabular-nums" />
                </div>
                <div>
                  <label className="form-label">{t('lbl_evolution')}</label>
                  <select value={skinForm.evolution_changes} onChange={(e) => setSkinForm({ ...skinForm, evolution_changes: parseInt(e.target.value, 10) })} className="form-select py-2">
                    <option value={0}>{t('no')}</option>
                    <option value={1}>{t('yes')}</option>
                  </select>
                </div>
              </div>
            )}

            {activeType === 'cervical' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="form-label">{t('lbl_hpv')}</label>
                  <select value={cervicalForm.hpv_positive} onChange={(e) => setCervicalForm({ ...cervicalForm, hpv_positive: parseInt(e.target.value, 10) })} className="form-select py-2">
                    <option value={0}>{t('no')}</option>
                    <option value={1}>{t('yes')}</option>
                  </select>
                </div>
                <div>
                  <label className="form-label">{t('lbl_stds_count')}</label>
                  <input type="number" min="0" value={cervicalForm.stds_count} onChange={(e) => setCervicalForm({ ...cervicalForm, stds_count: parseInt(e.target.value, 10) || 0 })} className="form-input py-2 tabular-nums" />
                </div>
                <div>
                  <label className="form-label">Smoking Duration (Years)</label>
                  <input type="number" min="0" value={cervicalForm.smokes_years} onChange={(e) => setCervicalForm({ ...cervicalForm, smokes_years: parseFloat(e.target.value) || 0 })} className="form-input py-2 tabular-nums" />
                </div>
                <div>
                  <label className="form-label">Contraceptive Use (Years)</label>
                  <input type="number" min="0" value={cervicalForm.hormonal_contraceptives_years} onChange={(e) => setCervicalForm({ ...cervicalForm, hormonal_contraceptives_years: parseFloat(e.target.value) || 0 })} className="form-input py-2 tabular-nums" />
                </div>
              </div>
            )}

            <button type="submit" disabled={loading} className="btn-primary w-full py-2.5 text-xs">
              <span>{loading ? t('evaluating') : t('btn_run_cancer_eval')}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>

        {/* Result Column */}
        <div className="lg:col-span-6 space-y-5">
          {result ? (
            <>
              <div className="app-card p-6 rounded-2xl text-center space-y-4">
                <span className={`inline-flex px-3 py-1 rounded-full font-semibold text-xs ${getRiskBadge(result.risk_level)}`}>
                  {result.prediction_result}
                </span>

                <GaugeChart score={result.risk_percentage} label="Risk Probability" max={100} suffix="%" />

                <div className="grid grid-cols-2 gap-4 text-xs pt-4 border-t border-slate-100 dark:border-slate-800">
                  <div>
                    <span className="text-slate-500 dark:text-slate-400 block text-[11px]">{t('confidence')}</span>
                    <span className="font-bold text-sm tabular-nums text-slate-900 dark:text-white">{result.confidence_score}%</span>
                  </div>
                  <div>
                    <span className="text-slate-500 dark:text-slate-400 block text-[11px]">{t('risk_stratification')}</span>
                    <span className="font-bold text-sm text-slate-900 dark:text-white">{result.risk_level}</span>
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

              <div className="grid grid-cols-1 gap-4">
                <div className="app-card p-5 rounded-2xl border-l-4 border-l-rose-500 space-y-2.5">
                  <div className="flex items-center gap-2 text-rose-700 dark:text-rose-400 text-xs font-bold uppercase tracking-wider">
                    <AlertCircle className="w-4 h-4" /> Key Risk Factors to Avoid
                  </div>
                  <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    <li><strong className="text-slate-900 dark:text-white">Tobacco & Carcinogens:</strong> Avoid active smoking, second-hand smoke, and chewing tobacco.</li>
                    <li><strong className="text-slate-900 dark:text-white">Unprotected UV Exposure:</strong> Use broad-spectrum SPF 50+ sunscreen outdoors.</li>
                    <li><strong className="text-slate-900 dark:text-white">Delayed Evaluation:</strong> Consult an oncologist promptly for persistent lesions or symptoms.</li>
                  </ul>
                </div>

                <div className="app-card p-5 rounded-2xl border-l-4 border-l-emerald-500 space-y-2.5">
                  <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 text-xs font-bold uppercase tracking-wider">
                    <CheckCircle2 className="w-4 h-4" /> Preventive Steps & Screenings
                  </div>
                  <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {Array.isArray(result.screening_suggestions) && result.screening_suggestions.map((item, i) => (
                      <li key={i}><strong className="text-slate-900 dark:text-white">Screening:</strong> {item}</li>
                    ))}
                    <li><strong className="text-slate-900 dark:text-white">Nutrition:</strong> Emphasize antioxidant-rich fruits, vegetables, and whole grains.</li>
                    <li><strong className="text-slate-900 dark:text-white">Annual Checkups:</strong> Maintain regular clinical screenings with your physician.</li>
                  </ul>
                </div>
              </div>
            </>
          ) : (
            <div className="app-card rounded-2xl">
              <EmptyState
                icon={Dna}
                title={t('awaiting_clinical_input')}
                description={t('awaiting_clinical_desc')}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CancerPrediction;
