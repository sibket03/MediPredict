import React, { useState, useEffect, useCallback } from 'react';
import { doctorService, predictionService } from '../services/api';
import { useToast } from '../context/ToastContext';
import { useConfirm } from '../components/ConfirmDialog';
import PageHeader from '../components/PageHeader';
import EmptyState from '../components/EmptyState';
import LoadingSkeleton from '../components/LoadingSkeleton';
import { Stethoscope, Search, FileText, CheckCircle2, FilePlus, X, Trash2, Users } from 'lucide-react';

const DoctorDashboard = () => {
  const { showToast } = useToast();
  const { confirm } = useConfirm();
  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [patientReports, setPatientReports] = useState([]);
  const [selectedReport, setSelectedReport] = useState(null);
  const [noteText, setNoteText] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadingReports, setLoadingReports] = useState(false);
  const [savingNote, setSavingNote] = useState(false);

  const fetchPatients = useCallback(async (query) => {
    try {
      const data = await doctorService.getPatients(query);
      setPatients(Array.isArray(data) ? data : []);
    } catch {
      showToast('Failed to load patient list.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    const timer = setTimeout(() => fetchPatients(search), 200);
    return () => clearTimeout(timer);
  }, [search, fetchPatients]);

  const handleSelectPatient = async (p) => {
    setSelectedPatient(p);
    setLoadingReports(true);
    try {
      const reports = await doctorService.getPatientReports(p.id);
      setPatientReports(Array.isArray(reports) ? reports : []);
    } catch {
      showToast('Failed to load patient reports.', 'error');
      setPatientReports([]);
    } finally {
      setLoadingReports(false);
    }
  };

  const handleSaveNote = async (e) => {
    e.preventDefault();
    if (!selectedReport || !noteText.trim()) return;
    setSavingNote(true);
    try {
      await doctorService.addNote({
        prediction_id: selectedReport.id,
        doctor_notes: noteText.trim(),
        approve_recommendations: true,
      });
      showToast('Clinical note saved and signed.', 'success');
      setSelectedReport(null);
      setNoteText('');
      if (selectedPatient) handleSelectPatient(selectedPatient);
    } catch (err) {
      showToast(err.response?.data?.detail || 'Failed to save clinical note.', 'error');
    } finally {
      setSavingNote(false);
    }
  };

  const handleDeleteReport = async (reportId) => {
    const ok = await confirm({
      title: 'Delete Diagnostic Report',
      message: 'Are you sure you want to permanently delete this patient diagnostic report? This action cannot be undone.',
      confirmLabel: 'Delete Report',
      variant: 'danger',
    });
    if (!ok) return;

    try {
      await doctorService.deletePatientReport(reportId);
      showToast('Diagnostic report deleted.', 'success');
      if (selectedPatient) handleSelectPatient(selectedPatient);
    } catch (err) {
      showToast(err.response?.data?.detail || 'Failed to delete report.', 'error');
    }
  };

  const handleDownloadPDF = async (reportId) => {
    try {
      await predictionService.downloadPDF(reportId);
      showToast('PDF report downloaded.', 'success');
    } catch {
      showToast('Failed to generate PDF report.', 'error');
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
        icon={Stethoscope}
        title="Physician Clinical Portal"
        subtitle="Review patient diagnostic screenings, attach signed clinical remarks, and download reports"
        iconClass="bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400"
      />

      {/* Quick Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="app-card rounded-2xl p-4 flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Registered Patients</p>
            <p className="mt-1 text-2xl font-bold font-heading tabular-nums text-slate-900 dark:text-white">{patients.length}</p>
          </div>
          <div className="p-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400">
            <Users className="w-5 h-5" />
          </div>
        </div>
        <div className="app-card rounded-2xl p-4 flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Selected Patient Reports</p>
            <p className="mt-1 text-2xl font-bold font-heading tabular-nums text-slate-900 dark:text-white">
              {selectedPatient ? patientReports.length : '—'}
            </p>
          </div>
          <div className="p-2.5 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400">
            <FileText className="w-5 h-5" />
          </div>
        </div>
        <div className="app-card rounded-2xl p-4 flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Signed by Physician</p>
            <p className="mt-1 text-2xl font-bold font-heading tabular-nums text-slate-900 dark:text-white">
              {selectedPatient ? patientReports.filter((r) => r.doctor_notes).length : '—'}
            </p>
          </div>
          <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Patient List */}
        <div className="lg:col-span-4 app-card rounded-2xl p-4 flex flex-col gap-3 max-h-[680px]">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search patients by name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="form-input pl-10 py-2 text-xs"
            />
          </div>

          <div className="flex-1 overflow-y-auto space-y-1 pr-1">
            <p className="px-2 py-1 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
              Patients ({patients.length})
            </p>
            {loading ? (
              <LoadingSkeleton count={4} height="h-14" />
            ) : patients.length === 0 ? (
              <EmptyState compact icon={Users} title="No patients found" description="Try a different search query." />
            ) : (
              patients.map((p) => {
                const active = selectedPatient?.id === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handleSelectPatient(p)}
                    className={`w-full text-left p-3 rounded-xl flex items-center gap-3 transition-colors border ${
                      active
                        ? 'bg-teal-50 dark:bg-teal-950/50 border-teal-200 dark:border-teal-800/70'
                        : 'border-transparent hover:bg-slate-50 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    <div className={`w-9 h-9 rounded-full flex items-center justify-center font-semibold text-xs flex-shrink-0 ${
                      active ? 'bg-teal-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                    }`}>
                      {(p.full_name?.charAt(0) || 'P').toUpperCase()}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-xs text-slate-900 dark:text-white truncate">{p.full_name}</p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {[p.age ? `${p.age} yrs` : null, p.gender, p.email].filter(Boolean).join(' • ')}
                      </p>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Reports Panel */}
        <div className="lg:col-span-8 app-card rounded-2xl p-5 sm:p-6">
          {selectedPatient ? (
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-200 dark:border-slate-800">
                <div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-white font-heading">
                    {selectedPatient.full_name}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{selectedPatient.email}</p>
                </div>
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {patientReports.length} {patientReports.length === 1 ? 'report' : 'reports'}
                </span>
              </div>

              {loadingReports ? (
                <LoadingSkeleton count={3} height="h-24" />
              ) : patientReports.length === 0 ? (
                <EmptyState
                  icon={FileText}
                  title="No reports recorded"
                  description="This patient has not completed any diagnostic assessments yet."
                />
              ) : (
                <div className="space-y-3">
                  {patientReports.map((r) => (
                    <div
                      key={r.id}
                      className="p-4 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <p className="font-semibold text-sm text-slate-900 dark:text-white capitalize">
                            {r.prediction_type.replace('_', ' ')} Assessment
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                            {new Date(r.created_at).toLocaleString()} • {r.prediction_result}
                          </p>
                        </div>
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border tabular-nums ${getRiskBadge(r.risk_level)}`}>
                          {r.risk_percentage}% Risk
                        </span>
                      </div>

                      {r.doctor_notes && (
                        <div className="p-3 rounded-lg bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-200/70 dark:border-indigo-800/50 text-xs text-indigo-900 dark:text-indigo-200">
                          <span className="font-semibold">Signed Note: </span>
                          {r.doctor_notes}
                        </div>
                      )}

                      <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => { setSelectedReport(r); setNoteText(r.doctor_notes || ''); }}
                          className="btn-primary text-xs py-1.5 px-3"
                        >
                          <FilePlus className="w-3.5 h-3.5" />
                          <span>{r.doctor_notes ? 'Edit Note' : 'Add Note'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDownloadPDF(r.id)}
                          className="btn-secondary text-xs py-1.5 px-3"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          <span>PDF</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteReport(r.id)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 transition-colors"
                          title="Delete Report"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <EmptyState
              icon={Stethoscope}
              title="Select a patient"
              description="Choose a patient from the directory to review their prediction reports, sign clinical notes, or export PDF summaries."
            />
          )}
        </div>
      </div>

      {/* Note Attachment Modal */}
      {selectedReport && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelectedReport(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full p-6 space-y-4 border border-slate-200 dark:border-slate-800 shadow-2xl"
          >
            <div className="flex justify-between items-center pb-3 border-b border-slate-200 dark:border-slate-800">
              <h3 className="text-base font-bold text-slate-900 dark:text-white font-heading">
                Sign Clinical Note
              </h3>
              <button
                type="button"
                onClick={() => setSelectedReport(null)}
                className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveNote} className="space-y-4">
              <div>
                <label className="form-label">Physician Clinical Remarks</label>
                <textarea
                  rows="4"
                  required
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  placeholder="Enter clinical assessment, follow-up guidance, or medication notes..."
                  className="form-input resize-none"
                />
              </div>

              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setSelectedReport(null)} className="btn-secondary">
                  Cancel
                </button>
                <button type="submit" disabled={savingNote} className="btn-primary">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{savingNote ? 'Saving...' : 'Sign & Save'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DoctorDashboard;
