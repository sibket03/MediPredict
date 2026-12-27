import React, { useState, useEffect, useRef, useCallback } from 'react';
import { messageService, predictionService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import PageHeader from '../components/PageHeader';
import EmptyState from '../components/EmptyState';
import LoadingSkeleton from '../components/LoadingSkeleton';
import {
  MessageSquare,
  Send,
  Search,
  Check,
  CheckCheck,
  Paperclip,
  Calendar,
  FileText,
  X,
  ArrowLeft,
} from 'lucide-react';

const DoctorPatientInbox = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [contacts, setContacts] = useState([]);
  const [activeContact, setActiveContact] = useState(null);
  const [mobileShowThread, setMobileShowThread] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputContent, setInputContent] = useState('');
  const [loadingContacts, setLoadingContacts] = useState(true);
  const [loadingThread, setLoadingThread] = useState(false);
  const [sending, setSending] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const [showReportModal, setShowReportModal] = useState(false);
  const [showApptModal, setShowApptModal] = useState(false);
  const [patientReports, setPatientReports] = useState([]);
  const [apptForm, setApptForm] = useState({ date: '', time: '09:00 AM', reason: '' });

  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const fetchContacts = useCallback(async (selectFirst = false) => {
    try {
      const data = await messageService.getContacts();
      const list = Array.isArray(data) ? data : [];
      setContacts(list);
      if (selectFirst && list.length > 0) {
        setActiveContact((prev) => prev || list[0]);
      }
    } catch {
      if (selectFirst) showToast('Failed to load contacts.', 'error');
    } finally {
      setLoadingContacts(false);
    }
  }, [showToast]);

  const fetchThread = useCallback(async (contactId, silent = false) => {
    if (!contactId) return;
    if (!silent) setLoadingThread(true);
    try {
      const data = await messageService.getThread(contactId);
      setMessages(Array.isArray(data) ? data : []);
      if (!silent) setTimeout(scrollToBottom, 80);
    } catch {
      if (!silent) showToast('Failed to load conversation.', 'error');
    } finally {
      if (!silent) setLoadingThread(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchContacts(true);
  }, [fetchContacts]);

  useEffect(() => {
    if (activeContact?.user_id) {
      fetchThread(activeContact.user_id, false);
    }
  }, [activeContact?.user_id, fetchThread]);

  useEffect(() => {
    const interval = setInterval(() => {
      if (document.hidden) return;
      fetchContacts(false);
      if (activeContact?.user_id) {
        fetchThread(activeContact.user_id, true);
      }
    }, 6000);
    return () => clearInterval(interval);
  }, [activeContact?.user_id, fetchContacts, fetchThread]);

  const handleSelectContact = (c) => {
    setActiveContact(c);
    setMobileShowThread(true);
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputContent.trim() || !activeContact?.user_id || sending) return;

    const text = inputContent.trim();
    setInputContent('');
    setSending(true);

    try {
      const sentMsg = await messageService.sendMessage(activeContact.user_id, text);
      if (sentMsg?.id) {
        setMessages((prev) => [...prev, sentMsg]);
        fetchContacts(false);
        setTimeout(scrollToBottom, 60);
      }
    } catch {
      setInputContent(text);
      showToast('Failed to send message.', 'error');
    } finally {
      setSending(false);
    }
  };

  const handleOpenReportModal = async () => {
    try {
      const hist = await predictionService.getHistory();
      setPatientReports(Array.isArray(hist) ? hist : []);
      setShowReportModal(true);
    } catch {
      showToast('Failed to load reports to attach.', 'error');
    }
  };

  const handleAttachReport = async (report) => {
    if (!activeContact) return;
    setShowReportModal(false);
    const content = `ATTACHED CLINICAL DIAGNOSTIC REPORT\nModule: ${report.prediction_type.toUpperCase().replace('_', ' ')}\nResult: ${report.prediction_result}\nCalculated Risk: ${report.risk_percentage}%\nRisk Classification: ${report.risk_level}\nReport Reference ID: #${report.id}`;

    setSending(true);
    try {
      const sentMsg = await messageService.sendMessage(activeContact.user_id, content);
      if (sentMsg) {
        setMessages((prev) => [...prev, sentMsg]);
        showToast('Diagnostic report shared.', 'success');
        setTimeout(scrollToBottom, 60);
      }
    } catch {
      showToast('Failed to attach report.', 'error');
    } finally {
      setSending(false);
    }
  };

  const handleBookAppointment = async (e) => {
    e.preventDefault();
    if (!activeContact || !apptForm.date || !apptForm.reason.trim()) return;
    setShowApptModal(false);
    setSending(true);
    try {
      const sentMsg = await messageService.requestAppointment(
        activeContact.user_id,
        apptForm.date,
        apptForm.time,
        apptForm.reason.trim()
      );
      if (sentMsg) {
        setMessages((prev) => [...prev, sentMsg]);
        showToast('Appointment request sent.', 'success');
        setTimeout(scrollToBottom, 60);
      }
    } catch {
      showToast('Failed to submit appointment request.', 'error');
    } finally {
      setSending(false);
      setApptForm({ date: '', time: '09:00 AM', reason: '' });
    }
  };

  const filteredContacts = contacts.filter(
    (c) =>
      c.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (c.specialization && c.specialization.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      <PageHeader
        icon={MessageSquare}
        title={user?.role === 'patient' ? 'Doctor Consultations' : 'Patient Consultations'}
        subtitle={
          user?.role === 'patient'
            ? 'Direct messaging with verified physicians, report sharing, and appointment requests'
            : 'Respond to patient questions, review attached reports, and manage appointments'
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 h-[calc(100vh-15rem)] min-h-[520px] max-h-[760px]">
        {/* Contacts List */}
        <div
          className={`${
            mobileShowThread ? 'hidden md:flex' : 'flex'
          } md:col-span-5 lg:col-span-4 app-card rounded-2xl flex-col overflow-hidden`}
        >
          <div className="p-4 border-b border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {user?.role === 'patient' ? 'Physicians' : 'Contacts'}
              </span>
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                {filteredContacts.length}
              </span>
            </div>

            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder={user?.role === 'patient' ? 'Search doctors...' : 'Search patients...'}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="form-input pl-9 py-2 text-xs"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {loadingContacts ? (
              <div className="p-2"><LoadingSkeleton count={4} height="h-14" /></div>
            ) : filteredContacts.length === 0 ? (
              <EmptyState compact icon={MessageSquare} title="No contacts found" description="No available contacts match your search." />
            ) : (
              filteredContacts.map((c) => {
                const isActive = activeContact?.user_id === c.user_id;
                return (
                  <button
                    key={c.user_id}
                    type="button"
                    onClick={() => handleSelectContact(c)}
                    className={`w-full p-3 rounded-xl text-left flex items-start gap-3 transition-colors ${
                      isActive
                        ? 'bg-teal-50 dark:bg-teal-950/50 border border-teal-200 dark:border-teal-800/70'
                        : 'border border-transparent hover:bg-slate-50 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    <div className="w-9 h-9 rounded-full bg-teal-600 flex items-center justify-center text-white font-semibold text-xs flex-shrink-0 overflow-hidden">
                      {c.profile_picture ? (
                        <img src={c.profile_picture} alt={c.full_name} className="w-full h-full object-cover" />
                      ) : (
                        (c.full_name?.charAt(0) || 'U').toUpperCase()
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-xs text-slate-900 dark:text-white truncate">{c.full_name}</span>
                        {c.last_message_time && (
                          <span className="text-[10px] text-slate-400 flex-shrink-0 tabular-nums">
                            {new Date(c.last_message_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        )}
                      </div>
                      {c.specialization && (
                        <span className="text-[11px] font-medium text-teal-600 dark:text-teal-400 block truncate">
                          {c.specialization}
                        </span>
                      )}
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                        {c.last_message || 'No messages yet'}
                      </p>
                    </div>
                    {c.unread_count > 0 && (
                      <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center self-center">
                        {c.unread_count}
                      </span>
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Thread View */}
        <div
          className={`${
            mobileShowThread ? 'flex' : 'hidden md:flex'
          } md:col-span-7 lg:col-span-8 app-card rounded-2xl flex-col overflow-hidden`}
        >
          {activeContact ? (
            <>
              <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 bg-slate-50/70 dark:bg-slate-800/30">
                <div className="flex items-center gap-3 min-w-0">
                  <button
                    type="button"
                    onClick={() => setMobileShowThread(false)}
                    className="md:hidden p-1.5 -ml-1 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800"
                    aria-label="Back to contacts"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <div className="w-9 h-9 rounded-full bg-teal-600 flex items-center justify-center text-white font-semibold text-xs flex-shrink-0 overflow-hidden">
                    {activeContact.profile_picture ? (
                      <img src={activeContact.profile_picture} alt={activeContact.full_name} className="w-full h-full object-cover" />
                    ) : (
                      (activeContact.full_name?.charAt(0) || 'U').toUpperCase()
                    )}
                  </div>
                  <div className="min-w-0">
                    <h2 className="font-semibold text-sm text-slate-900 dark:text-white truncate">
                      {activeContact.full_name}
                    </h2>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {activeContact.specialization
                        ? `${activeContact.specialization}${activeContact.hospital_affiliation ? ` • ${activeContact.hospital_affiliation}` : ''}`
                        : activeContact.email}
                    </p>
                  </div>
                </div>

                {user?.role === 'patient' && activeContact.role === 'doctor' && (
                  <button
                    type="button"
                    onClick={() => setShowApptModal(true)}
                    className="btn-secondary text-xs py-1.5 px-3 flex-shrink-0"
                  >
                    <Calendar className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Book Visit</span>
                  </button>
                )}
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/40 dark:bg-slate-950/30">
                {loadingThread ? (
                  <LoadingSkeleton count={3} height="h-14" />
                ) : messages.length === 0 ? (
                  <EmptyState
                    icon={MessageSquare}
                    title="No messages yet"
                    description="Start the conversation below or attach a diagnostic report for review."
                  />
                ) : (
                  messages.map((m) => {
                    const isMe = m.sender_id === user?.id;
                    const isAttachedReport = m.content.includes('ATTACHED CLINICAL DIAGNOSTIC REPORT');
                    const isAppointmentReq = m.content.includes('FORMAL CONSULTATION APPOINTMENT REQUEST');

                    return (
                      <div key={m.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                        <div
                          className={`max-w-[82%] sm:max-w-[75%] rounded-2xl px-4 py-2.5 text-xs space-y-1.5 shadow-sm ${
                            isAttachedReport
                              ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-950 dark:text-indigo-100 border border-indigo-200 dark:border-indigo-800/70'
                              : isAppointmentReq
                                ? 'bg-teal-50 dark:bg-teal-950/60 text-teal-950 dark:text-teal-100 border border-teal-200 dark:border-teal-800/70'
                                : isMe
                                  ? 'bg-teal-600 text-white rounded-br-sm'
                                  : 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-bl-sm'
                          }`}
                        >
                          {isAttachedReport && (
                            <div className="flex items-center gap-1.5 font-semibold text-indigo-700 dark:text-indigo-300 border-b border-indigo-200/70 dark:border-indigo-800/60 pb-1 text-[11px]">
                              <FileText className="w-3.5 h-3.5" /> Diagnostic Report Attached
                            </div>
                          )}
                          {isAppointmentReq && (
                            <div className="flex items-center gap-1.5 font-semibold text-teal-700 dark:text-teal-300 border-b border-teal-200/70 dark:border-teal-800/60 pb-1 text-[11px]">
                              <Calendar className="w-3.5 h-3.5" /> Appointment Request
                            </div>
                          )}
                          <p className="leading-relaxed whitespace-pre-wrap break-words">{m.content}</p>
                          <div className={`flex items-center justify-end gap-1 text-[10px] tabular-nums ${
                            isAttachedReport || isAppointmentReq
                              ? 'text-slate-500 dark:text-slate-400'
                              : isMe
                                ? 'text-teal-100'
                                : 'text-slate-400'
                          }`}>
                            <span>{new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                            {isMe && (m.is_read ? <CheckCheck className="w-3 h-3" /> : <Check className="w-3 h-3" />)}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              <form onSubmit={handleSendMessage} className="p-3 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center gap-2">
                {user?.role === 'patient' && (
                  <button
                    type="button"
                    onClick={handleOpenReportModal}
                    className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-colors flex-shrink-0"
                    title="Attach Diagnostic Report"
                  >
                    <Paperclip className="w-4 h-4" />
                  </button>
                )}
                <input
                  type="text"
                  placeholder={`Message ${activeContact.full_name}...`}
                  value={inputContent}
                  onChange={(e) => setInputContent(e.target.value)}
                  disabled={sending}
                  className="form-input py-2.5 text-xs flex-1"
                />
                <button
                  type="submit"
                  disabled={!inputContent.trim() || sending}
                  className="btn-primary py-2.5 px-4 text-xs flex-shrink-0"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Send</span>
                </button>
              </form>
            </>
          ) : (
            <EmptyState
              icon={MessageSquare}
              title="Select a conversation"
              description="Choose a contact from the list to view your consultation messages."
            />
          )}
        </div>
      </div>

      {/* Attach Report Modal */}
      {showReportModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4"
          onClick={() => setShowReportModal(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-slate-900 rounded-2xl p-6 max-w-lg w-full border border-slate-200 dark:border-slate-800 space-y-4 shadow-2xl"
          >
            <div className="flex justify-between items-center pb-3 border-b border-slate-200 dark:border-slate-800">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white font-heading flex items-center gap-2">
                <FileText className="w-4 h-4 text-teal-600" /> Attach Diagnostic Report
              </h3>
              <button type="button" onClick={() => setShowReportModal(false)} className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="max-h-72 overflow-y-auto space-y-2">
              {patientReports.length === 0 ? (
                <EmptyState compact icon={FileText} title="No reports available" description="Run a health screening first to share a report." />
              ) : (
                patientReports.map((rep) => (
                  <button
                    key={rep.id}
                    type="button"
                    onClick={() => handleAttachReport(rep)}
                    className="w-full p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-teal-50 dark:hover:bg-teal-950/40 hover:border-teal-400 border border-slate-200 dark:border-slate-700 text-left flex items-center justify-between gap-3 transition-colors"
                  >
                    <div className="min-w-0">
                      <span className="font-semibold text-xs text-slate-900 dark:text-white block capitalize">
                        {rep.prediction_type.replace('_', ' ')} Screening
                      </span>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400">
                        {new Date(rep.created_at).toLocaleDateString()} • {rep.prediction_result}
                      </span>
                    </div>
                    <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold text-white flex-shrink-0 ${
                      rep.risk_level === 'Low' ? 'bg-emerald-600' : rep.risk_level === 'Moderate' ? 'bg-amber-600' : 'bg-rose-600'
                    }`}>
                      {rep.risk_percentage}%
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Book Appointment Modal */}
      {showApptModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4"
          onClick={() => setShowApptModal(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-slate-900 rounded-2xl p-6 max-w-md w-full border border-slate-200 dark:border-slate-800 space-y-4 shadow-2xl"
          >
            <div className="flex justify-between items-center pb-3 border-b border-slate-200 dark:border-slate-800">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white font-heading flex items-center gap-2">
                <Calendar className="w-4 h-4 text-teal-600" /> Request Consultation
              </h3>
              <button type="button" onClick={() => setShowApptModal(false)} className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleBookAppointment} className="space-y-4">
              <div>
                <label className="form-label">Preferred Date</label>
                <input
                  type="date"
                  required
                  value={apptForm.date}
                  onChange={(e) => setApptForm({ ...apptForm, date: e.target.value })}
                  className="form-input"
                />
              </div>

              <div>
                <label className="form-label">Preferred Time Slot</label>
                <select
                  value={apptForm.time}
                  onChange={(e) => setApptForm({ ...apptForm, time: e.target.value })}
                  className="form-select"
                >
                  <option value="09:00 AM">09:00 AM — Morning</option>
                  <option value="11:30 AM">11:30 AM — Late Morning</option>
                  <option value="02:30 PM">02:30 PM — Afternoon</option>
                  <option value="05:00 PM">05:00 PM — Evening</option>
                </select>
              </div>

              <div>
                <label className="form-label">Reason for Consultation</label>
                <textarea
                  required
                  rows="3"
                  placeholder="Describe your symptoms or follow-up questions..."
                  value={apptForm.reason}
                  onChange={(e) => setApptForm({ ...apptForm, reason: e.target.value })}
                  className="form-input resize-none"
                />
              </div>

              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setShowApptModal(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">Send Request</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DoctorPatientInbox;
