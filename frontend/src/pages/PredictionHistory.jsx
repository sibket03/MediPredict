import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { predictionService } from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';
import { useConfirm } from '../components/ConfirmDialog';
import PageHeader from '../components/PageHeader';
import ShapChart from '../components/ShapChart';
import EmptyState from '../components/EmptyState';
import LoadingSkeleton from '../components/LoadingSkeleton';
import { History, FileText, Trash2, Search, Eye, X, CheckCircle2 } from 'lucide-react';

const PredictionHistory = () => {
  const { t } = useLanguage();
  const { showToast } = useToast();
  const { confirm } = useConfirm();
  const [history, setHistory] = useState([]);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('');
  const [selectedReport, setSelectedReport] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchHistory = useCallback(async () => {
    try {
      const data = await predictionService.getHistory(filterType, search);
      setHistory(Array.isArray(data) ? data : []);
    } catch {
      showToast('Failed to load prediction history.', 'error');
    } finally {
      setLoading(false);
    }
  }, [filterType, search, showToast]);

  useEffect(() => {
    const timer = setTimeout(fetchHistory, 180);
    return () => clearTimeout(timer);
  }, [fetchHistory]);

  const handleDownloadPDF = async (id) => {
    try {
      await predictionService.downloadPDF(id);
      showToast('Clinical PDF report downloaded.', 'success');
    } catch {
      showToast('Failed to download PDF report.', 'error');
    }
  };

  const handleDelete = async (id) => {
    const ok = await confirm({
      title: 'Delete Prediction Record',
      message: 'Are you sure you want to permanently delete this screening report from your history?',
      confirmLabel: 'Delete Record',
      variant: 'danger',
    });
    if (!ok) return;

    try {
      await predictionService.deleteHistory(id);
      setHistory((prev) => prev.filter((h) => h.id !== id));
      if (selectedReport?.id === id) setSelectedReport(null);
      showToast('Prediction record deleted.', 'success');
    } catch {
      showToast('Failed to delete prediction record.', 'error');
    }
  };

  const getRiskBadge = (level) => {
    if (level === 'Low') return 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/60';
    if (level === 'Moderate') return 'bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800/60';
    return 'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800/60';
  };

  return (
    <div className="space-y-6">
      <PageHeader
        icon={History}
        title={t('history_title')}
        subtitle={t('history_sub')}
        actions={
          <Link to="/diabetes-prediction" className="btn-primary text-xs py-2">
            New Assessment
          </Link>
        }
      />

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder={t('search_placeholder')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="form-input pl-10 py-2 text-xs"
          />
        </div>

        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
          className="form-select py-2 text-xs sm:w-52"
        >
          <option value="">{t('all_modules')}</option>
          <option value="diabetes">{t('diag_diabetes_risk')}</option>
          <option value="breast_cancer">{t('diag_breast_cancer')}</option>
          <option value="lung_cancer">{t('diag_lung_cancer')}</option>
          <option value="oral_cancer">{t('diag_oral_cancer')}</option>
          <option value="skin_cancer">{t('diag_skin_cancer')}</option>
          <option value="cervical_cancer">{t('diag_cervical_cancer')}</option>
        </select>
      </div>

      {/* Table */}
      <div className="app-card rounded-2xl overflow-hidden">
        {loading ? (
          <div className="p-6"><LoadingSkeleton count={4} height="h-14" /></div>
        ) : history.length === 0 ? (
          <EmptyState
            icon={FileText}
            title="No screening records found"
            description={search || filterType ? 'No records match your current filters.' : 'Completed diabetes and cancer screenings will appear here.'}
            action={
              !search && !filterType && (
                <Link to="/diabetes-prediction" className="btn-primary text-xs py-2">
                  Run First Assessment
                </Link>
              )
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 uppercase font-semibold text-[11px] tracking-wider">
                <tr>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3">Module</th>
                  <th className="px-5 py-3">Result</th>
                  <th className="px-5 py-3">Risk</th>
                  <th className="px-5 py-3">Review Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {history.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="px-5 py-3.5 text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
                      {new Date(item.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-slate-900 dark:text-white capitalize whitespace-nowrap">
                      {item.prediction_type.replace('_', ' ')}
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <span className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${getRiskBadge(item.risk_level)}`}>
                        {item.prediction_result}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 font-bold tabular-nums text-slate-900 dark:text-white whitespace-nowrap">
                      {item.risk_percentage}%
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      {item.doctor_notes ? (
                        <span className="inline-flex items-center gap-1 text-indigo-600 dark:text-indigo-400 font-semibold">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Signed
                        </span>
                      ) : (
                        <span className="text-slate-400">Pending</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setSelectedReport(item)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDownloadPDF(item.id)}
                          className="p-1.5 rounded-lg text-teal-600 dark:text-teal-400 hover:bg-teal-50 dark:hover:bg-teal-950/50 transition-colors"
                          title="Download PDF"
                        >
                          <FileText className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(item.id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                          title="Delete Record"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Detail Modal */}
      {selectedReport && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelectedReport(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-slate-900 rounded-2xl max-w-2xl w-full p-6 space-y-5 max-h-[90vh] overflow-y-auto border border-slate-200 dark:border-slate-800 shadow-2xl"
          >
            <div className="flex justify-between items-center pb-3 border-b border-slate-200 dark:border-slate-800">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white font-heading capitalize">
                {selectedReport.prediction_type.replace('_', ' ')} Report
              </h3>
              <button
                type="button"
                onClick={() => setSelectedReport(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200/60 dark:border-slate-700/60">
                <span className="text-slate-500 dark:text-slate-400 block text-[11px]">Result</span>
                <span className="font-bold text-sm text-slate-900 dark:text-white">{selectedReport.prediction_result}</span>
              </div>
              <div className="p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200/60 dark:border-slate-700/60">
                <span className="text-slate-500 dark:text-slate-400 block text-[11px]">Calculated Risk</span>
                <span className="font-bold text-sm tabular-nums text-slate-900 dark:text-white">{selectedReport.risk_percentage}%</span>
              </div>
              <div className="p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200/60 dark:border-slate-700/60 col-span-2 sm:col-span-1">
                <span className="text-slate-500 dark:text-slate-400 block text-[11px]">Date</span>
                <span className="font-bold text-sm tabular-nums text-slate-900 dark:text-white">
                  {new Date(selectedReport.created_at).toLocaleDateString()}
                </span>
              </div>
            </div>

            {selectedReport.doctor_notes && (
              <div className="p-4 bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800/60 rounded-xl text-xs space-y-1">
                <span className="font-semibold text-indigo-700 dark:text-indigo-300 block">
                  Physician Clinical Notes
                </span>
                <p className="text-slate-700 dark:text-slate-200 leading-relaxed">{selectedReport.doctor_notes}</p>
              </div>
            )}

            <ShapChart features={selectedReport.feature_importance} />

            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setSelectedReport(null)} className="btn-secondary">
                Close
              </button>
              <button type="button" onClick={() => handleDownloadPDF(selectedReport.id)} className="btn-primary">
                <FileText className="w-4 h-4" />
                <span>{t('download_pdf_report')}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PredictionHistory;
