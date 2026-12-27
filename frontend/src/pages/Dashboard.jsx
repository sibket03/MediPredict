import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';
import { predictionService, healthService } from '../services/api';
import GaugeChart from '../components/GaugeChart';
import EmptyState from '../components/EmptyState';
import LoadingSkeleton from '../components/LoadingSkeleton';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import {
  Activity,
  Dna,
  Scale,
  Droplet,
  Plus,
  AlertCircle,
  CheckCircle2,
  TrendingUp,
  ArrowRight,
  FileText,
  ClipboardList,
  ShieldCheck,
} from 'lucide-react';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const Dashboard = () => {
  const { user } = useAuth();
  const { darkMode } = useTheme();
  const { t } = useLanguage();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [history, setHistory] = useState([]);
  const [waterLog, setWaterLog] = useState({ amount_ml: 0, daily_goal_ml: 2500, percentage: 0 });
  const [loading, setLoading] = useState(true);
  const [loggingWater, setLoggingWater] = useState(false);

  useEffect(() => {
    if (user?.role === 'doctor') {
      navigate('/doctor-dashboard', { replace: true });
      return;
    }
    if (user?.role === 'admin') {
      navigate('/admin-dashboard', { replace: true });
      return;
    }

    const fetchData = async () => {
      try {
        const [histData, wData] = await Promise.all([
          predictionService.getHistory(),
          healthService.getTodayWater(),
        ]);
        setHistory(Array.isArray(histData) ? histData : []);
        if (wData) setWaterLog(wData);
      } catch (err) {
        console.error('Dashboard data load error:', err);
        showToast('Unable to load dashboard metrics. Please try again.', 'error');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user?.role, navigate, showToast]);

  const handleQuickWaterLog = async (ml) => {
    setLoggingWater(true);
    try {
      const updated = await healthService.logWater(ml);
      setWaterLog(updated);
      showToast(`Logged +${ml} mL of water`, 'success');
    } catch {
      showToast('Failed to log water intake.', 'error');
    } finally {
      setLoggingWater(false);
    }
  };

  // Real metrics derived strictly from backend responses & user profile
  const latestDiabetes = history.find((h) => h.prediction_type === 'diabetes');
  const latestCancer = history.find((h) => h.prediction_type.includes('cancer'));
  const avgRisk = history.length > 0
    ? Math.round(history.reduce((sum, h) => sum + (Number(h.risk_percentage) || 0), 0) / history.length)
    : null;

  const hasBodyMetrics = Boolean(user?.weight_kg && user?.height_cm && user.height_cm > 0);
  const bmiVal = hasBodyMetrics
    ? Math.round((user.weight_kg / ((user.height_cm / 100) ** 2)) * 10) / 10
    : null;

  const getBmiCategory = (bmi) => {
    if (bmi === null) return 'Not set';
    if (bmi < 18.5) return 'Underweight';
    if (bmi <= 24.9) return 'Normal';
    if (bmi <= 29.9) return 'Overweight';
    return 'Obese';
  };

  // Composite Health Score based only on available real data
  const scorePenaltyParts = [];
  if (latestDiabetes) scorePenaltyParts.push(latestDiabetes.risk_percentage * 0.45);
  if (latestCancer) scorePenaltyParts.push(latestCancer.risk_percentage * 0.45);
  if (bmiVal !== null) scorePenaltyParts.push(Math.min(20, Math.abs(bmiVal - 22) * 1.8));
  const overallScore = scorePenaltyParts.length > 0
    ? Math.max(0, Math.min(100, Math.round(100 - scorePenaltyParts.reduce((a, b) => a + b, 0))))
    : null;

  // Real risk trajectory (last 10 predictions chronologically)
  const sortedHistory = [...history].reverse().slice(-10);
  const lineChartData = {
    labels: sortedHistory.map((h) =>
      new Date(h.created_at).toLocaleDateString([], { month: 'short', day: 'numeric' })
    ),
    datasets: [
      {
        label: 'Risk Score (%)',
        data: sortedHistory.map((h) => h.risk_percentage),
        fill: true,
        backgroundColor: darkMode ? 'rgba(20, 184, 166, 0.14)' : 'rgba(13, 148, 136, 0.08)',
        borderColor: darkMode ? '#2dd4bf' : '#0d9488',
        borderWidth: 2,
        pointBackgroundColor: darkMode ? '#2dd4bf' : '#0d9488',
        pointBorderColor: darkMode ? '#0f172a' : '#ffffff',
        pointBorderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6,
        tension: 0.35,
      },
    ],
  };

  const gridColor = darkMode ? 'rgba(51, 65, 85, 0.5)' : 'rgba(226, 232, 240, 0.9)';
  const tickColor = darkMode ? '#94a3b8' : '#64748b';

  const lineChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: darkMode ? '#1e293b' : '#0f172a',
        titleColor: '#f8fafc',
        bodyColor: '#cbd5e1',
        padding: 10,
        cornerRadius: 8,
        displayColors: false,
        callbacks: {
          title: (items) => {
            const idx = items[0]?.dataIndex;
            const rec = sortedHistory[idx];
            return rec ? `${rec.prediction_type.replace('_', ' ')} (${items[0].label})` : '';
          },
          label: (item) => `Risk Score: ${item.parsed.y}%`,
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { font: { size: 11 }, color: tickColor },
      },
      y: {
        min: 0,
        max: 100,
        grid: { color: gridColor },
        ticks: {
          font: { size: 11 },
          color: tickColor,
          callback: (v) => `${v}%`,
        },
      },
    },
  };

  const dailyGoal = waterLog.daily_goal_ml || 2500;
  const waterPct = Math.min(100, Math.round(waterLog.percentage || 0));
  const waterRemaining = Math.max(0, dailyGoal - (waterLog.amount_ml || 0));

  const diagnosticModules = [
    { title: t('diag_diabetes_risk'), desc: 'Glucose & metabolic screening', path: '/diabetes-prediction', icon: Activity, iconBg: 'bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400' },
    { title: t('diag_lung_cancer'), desc: 'Respiratory symptom model', path: '/cancer-prediction?type=lung', icon: Dna, iconBg: 'bg-sky-50 dark:bg-sky-950/50 text-sky-600 dark:text-sky-400' },
    { title: t('diag_skin_cancer'), desc: 'ABCDE lesion evaluation', path: '/cancer-prediction?type=skin', icon: Dna, iconBg: 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400' },
    { title: t('diag_oral_cancer'), desc: 'Oral risk factor screening', path: '/cancer-prediction?type=oral', icon: Dna, iconBg: 'bg-violet-50 dark:bg-violet-950/50 text-violet-600 dark:text-violet-400' },
    { title: t('diag_breast_cancer'), desc: 'Biometric cell analysis', path: '/cancer-prediction?type=breast', icon: Dna, iconBg: 'bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400' },
    { title: t('diag_cervical_cancer'), desc: 'Clinical factor screening', path: '/cancer-prediction?type=cervical', icon: Dna, iconBg: 'bg-teal-50 dark:bg-teal-950/50 text-teal-600 dark:text-teal-400' },
  ];

  const getRiskBadge = (level) => {
    if (level === 'Low') return 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/60';
    if (level === 'Moderate') return 'bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800/60';
    return 'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800/60';
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-20 bg-slate-200/70 dark:bg-slate-800/70 rounded-2xl animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-28 bg-slate-200/70 dark:bg-slate-800/70 rounded-2xl animate-pulse" />
          ))}
        </div>
        <LoadingSkeleton count={2} height="h-64" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white font-heading">
            {t('dash_welcome')}, {user?.full_name}
          </h1>
          <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
            {t('dash_sub')}
          </p>
        </div>
        <Link to="/diabetes-prediction" className="btn-primary self-start sm:self-auto">
          <Activity className="w-4 h-4" />
          <span>New Health Screening</span>
        </Link>
      </div>

      {/* KPI Summary Strip (100% Real Backend Data) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="app-card rounded-2xl p-5 flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Total Assessments</p>
            <p className="mt-2 text-2xl font-bold font-heading tabular-nums text-slate-900 dark:text-white">
              {history.length}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {history.length > 0 ? 'Saved clinical screenings' : 'No screenings yet'}
            </p>
          </div>
          <div className="p-2.5 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400">
            <ClipboardList className="w-5 h-5" />
          </div>
        </div>

        <div className="app-card rounded-2xl p-5 flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Average Risk Score</p>
            <p className="mt-2 text-2xl font-bold font-heading tabular-nums text-slate-900 dark:text-white">
              {avgRisk !== null ? `${avgRisk}%` : '—'}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {avgRisk !== null ? `Across ${history.length} reports` : 'Run a screening to calculate'}
            </p>
          </div>
          <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400">
            <Activity className="w-5 h-5" />
          </div>
        </div>

        <div className="app-card rounded-2xl p-5 flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Body Mass Index</p>
            <p className="mt-2 text-2xl font-bold font-heading tabular-nums text-slate-900 dark:text-white">
              {bmiVal !== null ? bmiVal : '—'}
              {bmiVal !== null && <span className="text-xs font-medium text-slate-400 ml-1">kg/m²</span>}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {hasBodyMetrics ? getBmiCategory(bmiVal) : (
                <Link to="/profile" className="text-teal-600 dark:text-teal-400 hover:underline">
                  Add height & weight
                </Link>
              )}
            </p>
          </div>
          <div className="p-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400">
            <Scale className="w-5 h-5" />
          </div>
        </div>

        <div className="app-card rounded-2xl p-5 flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Today's Hydration</p>
            <p className="mt-2 text-2xl font-bold font-heading tabular-nums text-slate-900 dark:text-white">
              {waterLog.amount_ml || 0}
              <span className="text-xs font-medium text-slate-400 ml-1">/ {dailyGoal} mL</span>
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {waterPct}% of daily target
            </p>
          </div>
          <div className="p-2.5 rounded-xl bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400">
            <Droplet className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Main Analytics Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Risk Trajectory Chart */}
        <div className="lg:col-span-8 app-card rounded-2xl p-5 sm:p-6 flex flex-col">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white font-heading flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                Clinical Risk Trajectory
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Your last {Math.min(10, history.length)} diagnostic assessment scores
              </p>
            </div>
            <Link to="/prediction-history" className="text-xs font-semibold text-teal-600 dark:text-teal-400 hover:underline">
              Full history
            </Link>
          </div>

          {sortedHistory.length > 0 ? (
            <div className="h-64 w-full">
              <Line data={lineChartData} options={lineChartOptions} />
            </div>
          ) : (
            <EmptyState
              icon={TrendingUp}
              title="No assessment history yet"
              description="Complete a diabetes or cancer risk screening to start tracking your clinical trend over time."
              action={
                <Link to="/diabetes-prediction" className="btn-primary text-xs py-2">
                  Start First Assessment
                </Link>
              }
            />
          )}
        </div>

        {/* Overall Health Score Card */}
        <div className="lg:col-span-4 app-card rounded-2xl p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white font-heading">
              {t('dash_health_score')}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Derived from your latest screenings & BMI
            </p>
          </div>

          {overallScore !== null ? (
            <div className="my-4">
              <GaugeChart score={overallScore} label="Health Index" max={100} />
              <div className="mt-4 space-y-2 text-xs border-t border-slate-100 dark:border-slate-800 pt-4">
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Latest Diabetes Risk</span>
                  <span className="font-semibold tabular-nums text-slate-900 dark:text-white">
                    {latestDiabetes ? `${latestDiabetes.risk_percentage}%` : '—'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Latest Cancer Risk</span>
                  <span className="font-semibold tabular-nums text-slate-900 dark:text-white">
                    {latestCancer ? `${latestCancer.risk_percentage}%` : '—'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">BMI Status</span>
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {bmiVal !== null ? `${bmiVal} (${getBmiCategory(bmiVal)})` : 'Not set'}
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <EmptyState
              compact
              icon={ShieldCheck}
              title="Score pending"
              description="Update your height and weight or complete a health assessment to generate your score."
            />
          )}
        </div>
      </div>

      {/* Hydration & Body Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Quick Water Tracker */}
        <div className="app-card rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white font-heading">
                {t('nav_water')}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {waterRemaining > 0 ? `${waterRemaining} mL remaining to reach goal` : 'Daily hydration goal reached'}
              </p>
            </div>
            <Link to="/water-tracker" className="text-xs font-semibold text-teal-600 dark:text-teal-400 hover:underline">
              Details
            </Link>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs font-semibold tabular-nums">
              <span className="text-slate-900 dark:text-white">{waterLog.amount_ml || 0} mL</span>
              <span className="text-slate-500 dark:text-slate-400">{waterPct}% of {dailyGoal} mL</span>
            </div>
            <div className="w-full h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-teal-600 rounded-full transition-all duration-500"
                style={{ width: `${waterPct}%` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              disabled={loggingWater}
              onClick={() => handleQuickWaterLog(250)}
              className="btn-secondary text-xs py-2"
            >
              <Plus className="w-3.5 h-3.5" /> Add 250 mL
            </button>
            <button
              type="button"
              disabled={loggingWater}
              onClick={() => handleQuickWaterLog(500)}
              className="btn-secondary text-xs py-2"
            >
              <Plus className="w-3.5 h-3.5" /> Add 500 mL
            </button>
          </div>
        </div>

        {/* Body Composition Card */}
        <div className="app-card rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white font-heading">
                Body Composition Snapshot
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Metrics from your personal profile
              </p>
            </div>
            <Link to="/bmi-calculator" className="text-xs font-semibold text-teal-600 dark:text-teal-400 hover:underline">
              Calculator
            </Link>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200/60 dark:border-slate-700/60">
              <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Height</p>
              <p className="mt-1 text-base font-bold tabular-nums text-slate-900 dark:text-white">
                {user?.height_cm ? `${user.height_cm} cm` : '—'}
              </p>
            </div>
            <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200/60 dark:border-slate-700/60">
              <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Weight</p>
              <p className="mt-1 text-base font-bold tabular-nums text-slate-900 dark:text-white">
                {user?.weight_kg ? `${user.weight_kg} kg` : '—'}
              </p>
            </div>
            <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200/60 dark:border-slate-700/60">
              <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Status</p>
              <p className="mt-1 text-sm font-bold text-teal-600 dark:text-teal-400 truncate">
                {getBmiCategory(bmiVal)}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between pt-1">
            <Link to="/diet-recommendation" className="text-xs font-semibold text-teal-600 dark:text-teal-400 hover:underline inline-flex items-center gap-1">
              View Diet & TDEE Plan <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link to="/profile" className="text-xs font-medium text-slate-500 hover:text-slate-800 dark:hover:text-slate-200">
              Edit measurements
            </Link>
          </div>
        </div>
      </div>

      {/* Diagnostic Modules Grid */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900 dark:text-white font-heading">
            {t('clinical_suite_title')}
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {diagnosticModules.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.path}
                to={item.path}
                className="app-card glass-card-hover rounded-2xl p-4 flex items-center gap-3.5 group"
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${item.iconBg}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                    {item.title}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    {item.desc}
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-teal-600 dark:group-hover:text-teal-400 group-hover:translate-x-0.5 transition-all flex-shrink-0" />
              </Link>
            );
          })}
        </div>
      </section>

      {/* Recent Assessments Table */}
      <section className="app-card rounded-2xl overflow-hidden">
        <div className="px-5 sm:px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white font-heading">
            {t('recent_history_title')}
          </h2>
          <Link to="/prediction-history" className="text-xs font-semibold text-teal-600 dark:text-teal-400 hover:underline">
            View all reports
          </Link>
        </div>

        {history.length === 0 ? (
          <EmptyState
            compact
            icon={FileText}
            title="No diagnostic records yet"
            description="Your completed risk screenings and downloadable PDF reports will appear here."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 uppercase font-semibold text-[11px] tracking-wider">
                <tr>
                  <th className="px-5 py-3">Screening</th>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3">Result</th>
                  <th className="px-5 py-3">Risk Level</th>
                  <th className="px-5 py-3 text-right">Risk Score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {history.slice(0, 5).map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="px-5 py-3.5 font-semibold text-slate-900 dark:text-white capitalize whitespace-nowrap">
                      {item.prediction_type.replace('_', ' ')}
                    </td>
                    <td className="px-5 py-3.5 text-slate-500 dark:text-slate-400 whitespace-nowrap tabular-nums">
                      {new Date(item.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-5 py-3.5 text-slate-700 dark:text-slate-300 whitespace-nowrap">
                      {item.prediction_result}
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <span className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${getRiskBadge(item.risk_level)}`}>
                        {item.risk_level}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right font-bold tabular-nums text-slate-900 dark:text-white whitespace-nowrap">
                      {item.risk_percentage}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Clinical Guidance */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="app-card rounded-2xl p-5 sm:p-6 border-l-4 border-l-rose-500 space-y-3">
          <div className="flex items-center gap-2 text-rose-700 dark:text-rose-400">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <h3 className="text-sm font-bold font-heading">Key Risks to Avoid</h3>
          </div>
          <ul className="space-y-2.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            <li><strong className="text-slate-900 dark:text-white">{t('avoid_sugar_title')}:</strong> {t('avoid_sugar_desc')}</li>
            <li><strong className="text-slate-900 dark:text-white">{t('avoid_sedentary_title')}:</strong> {t('avoid_sedentary_desc')}</li>
            <li><strong className="text-slate-900 dark:text-white">{t('avoid_late_meals_title')}:</strong> {t('avoid_late_meals_desc')}</li>
            <li><strong className="text-slate-900 dark:text-white">{t('avoid_screenings_title')}:</strong> {t('avoid_screenings_desc')}</li>
          </ul>
        </div>

        <div className="app-card rounded-2xl p-5 sm:p-6 border-l-4 border-l-emerald-500 space-y-3">
          <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400">
            <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
            <h3 className="text-sm font-bold font-heading">Recommended Preventive Habits</h3>
          </div>
          <ul className="space-y-2.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            <li><strong className="text-slate-900 dark:text-white">{t('utilize_walk_title')}:</strong> {t('utilize_walk_desc')}</li>
            <li><strong className="text-slate-900 dark:text-white">{t('utilize_fiber_title')}:</strong> {t('utilize_fiber_desc')}</li>
            <li><strong className="text-slate-900 dark:text-white">{t('utilize_water_title')}:</strong> {t('utilize_water_desc')}</li>
            <li><strong className="text-slate-900 dark:text-white">{t('utilize_monitoring_title')}:</strong> {t('utilize_monitoring_desc')}</li>
          </ul>
        </div>
      </section>
    </div>
  );
};

export default Dashboard;
