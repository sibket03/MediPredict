import React, { useState, useEffect, useCallback } from 'react';
import { adminService } from '../services/api';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { useConfirm } from '../components/ConfirmDialog';
import PageHeader from '../components/PageHeader';
import EmptyState from '../components/EmptyState';
import LoadingSkeleton from '../components/LoadingSkeleton';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Doughnut, Bar, Line } from 'react-chartjs-2';
import {
  ShieldCheck,
  Users,
  Activity,
  Stethoscope,
  Trash2,
  Search,
  CheckCircle2,
  XCircle,
  Clock,
  UserCheck,
  User,
} from 'lucide-react';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const AdminDashboard = () => {
  const { darkMode } = useTheme();
  const { showToast } = useToast();
  const { confirm } = useConfirm();
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [roleFilter, setRoleFilter] = useState('');
  const [userSearch, setUserSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchAdminData = useCallback(async () => {
    try {
      const [sData, uData] = await Promise.all([
        adminService.getStats(),
        adminService.getUsers(roleFilter),
      ]);
      setStats(sData);
      setUsers(Array.isArray(uData) ? uData : []);
    } catch {
      showToast('Failed to load administrator analytics.', 'error');
    } finally {
      setLoading(false);
    }
  }, [roleFilter, showToast]);

  useEffect(() => {
    fetchAdminData();
  }, [fetchAdminData]);

  const handleApproveDoctor = async (id, name) => {
    try {
      await adminService.approveDoctor(id);
      showToast(`${name} has been verified and approved.`, 'success');
      fetchAdminData();
    } catch (err) {
      showToast(err.response?.data?.detail || 'Approval failed.', 'error');
    }
  };

  const handleRejectDoctor = async (id, name) => {
    const ok = await confirm({
      title: 'Revoke Doctor Verification',
      message: `Revoke verified status for ${name}? They will not be able to access the Doctor Portal until approved again.`,
      confirmLabel: 'Revoke Approval',
      variant: 'warning',
    });
    if (!ok) return;

    try {
      await adminService.rejectDoctor(id);
      showToast(`Verification revoked for ${name}.`, 'info');
      fetchAdminData();
    } catch (err) {
      showToast(err.response?.data?.detail || 'Action failed.', 'error');
    }
  };

  const handleDeleteUser = async (id, email) => {
    const ok = await confirm({
      title: 'Delete User Account',
      message: `Permanently delete ${email} and associated messages? This action cannot be undone.`,
      confirmLabel: 'Delete User',
      variant: 'danger',
    });
    if (!ok) return;

    try {
      await adminService.deleteUser(id);
      showToast(`Account ${email} deleted.`, 'success');
      fetchAdminData();
    } catch (err) {
      showToast(err.response?.data?.detail || 'Failed to delete user.', 'error');
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-20 bg-slate-200/70 dark:bg-slate-800/70 rounded-2xl animate-pulse" />
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          {[1, 2, 3, 4, 5].map((n) => (
            <div key={n} className="h-24 bg-slate-200/70 dark:bg-slate-800/70 rounded-2xl animate-pulse" />
          ))}
        </div>
        <LoadingSkeleton count={2} height="h-64" />
      </div>
    );
  }

  const pendingDoctors = users.filter((u) => u.role === 'doctor' && !u.is_verified);
  const filteredUsers = users.filter((u) => {
    const q = userSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      u.full_name?.toLowerCase().includes(q) ||
      u.email?.toLowerCase().includes(q) ||
      u.specialization?.toLowerCase().includes(q)
    );
  });

  const tickColor = darkMode ? '#94a3b8' : '#64748b';
  const gridColor = darkMode ? 'rgba(51, 65, 85, 0.5)' : 'rgba(226, 232, 240, 0.9)';

  // Chart 1: Real Disease Distribution
  const distKeys = [
    { key: 'diabetes', label: 'Diabetes', color: '#0d9488' },
    { key: 'breast_cancer', label: 'Breast Cancer', color: '#e11d48' },
    { key: 'lung_cancer', label: 'Lung Cancer', color: '#0284c7' },
    { key: 'oral_cancer', label: 'Oral Cancer', color: '#d97706' },
    { key: 'skin_cancer', label: 'Skin Cancer', color: '#7c3aed' },
    { key: 'cervical_cancer', label: 'Cervical Cancer', color: '#0891b2' },
  ];
  const distValues = distKeys.map((d) => stats?.disease_distribution?.[d.key] ?? 0);
  const hasDiseaseData = distValues.some((v) => v > 0);

  const doughnutData = {
    labels: distKeys.map((d) => d.label),
    datasets: [
      {
        data: distValues,
        backgroundColor: distKeys.map((d) => d.color),
        borderWidth: 2,
        borderColor: darkMode ? '#0f172a' : '#ffffff',
      },
    ],
  };

  // Chart 2: Real Monthly Prediction Trends
  const trends = Array.isArray(stats?.monthly_trends) ? stats.monthly_trends : [];
  const lineData = {
    labels: trends.map((t) => t.month),
    datasets: [
      {
        label: 'Assessments',
        data: trends.map((t) => t.predictions),
        borderColor: darkMode ? '#2dd4bf' : '#0d9488',
        backgroundColor: darkMode ? 'rgba(20, 184, 166, 0.14)' : 'rgba(13, 148, 136, 0.08)',
        borderWidth: 2,
        pointRadius: 4,
        tension: 0.35,
        fill: true,
      },
    ],
  };

  // Chart 3: Real Risk Level Breakdown
  const riskCounts = [
    stats?.risk_breakdown?.Low ?? 0,
    stats?.risk_breakdown?.Moderate ?? 0,
    stats?.risk_breakdown?.High ?? 0,
    stats?.risk_breakdown?.Critical ?? 0,
  ];
  const barData = {
    labels: ['Low', 'Moderate', 'High', 'Critical'],
    datasets: [
      {
        label: 'Assessments',
        data: riskCounts,
        backgroundColor: ['#059669', '#d97706', '#ea580c', '#e11d48'],
        borderRadius: 6,
        maxBarThickness: 56,
      },
    ],
  };

  const baseAxisOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: darkMode ? '#1e293b' : '#0f172a',
        padding: 10,
        cornerRadius: 8,
      },
    },
    scales: {
      x: { grid: { display: false }, ticks: { color: tickColor, font: { size: 11 } } },
      y: { beginAtZero: true, grid: { color: gridColor }, ticks: { color: tickColor, precision: 0, font: { size: 11 } } },
    },
  };

  const kpiCards = [
    { label: 'Total Users', value: stats?.total_users ?? 0, icon: Users, color: 'text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800' },
    { label: 'Patients', value: stats?.total_patients ?? 0, icon: User, color: 'text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-950/60' },
    { label: 'Doctors', value: stats?.total_doctors ?? 0, icon: Stethoscope, color: 'text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60' },
    { label: 'Pending Approvals', value: stats?.pending_doctors ?? 0, icon: Clock, color: 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60' },
    { label: 'Total Predictions', value: stats?.total_predictions ?? 0, icon: Activity, color: 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60' },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        icon={ShieldCheck}
        title="System Administration"
        subtitle="Real-time platform analytics, physician credential verification, and user access control"
        iconClass="bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400"
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="app-card rounded-2xl p-4 sm:p-5 flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate">{card.label}</p>
                <p className="mt-2 text-2xl font-bold font-heading tabular-nums text-slate-900 dark:text-white">
                  {card.value}
                </p>
              </div>
              <div className={`p-2 rounded-xl flex-shrink-0 ${card.color}`}>
                <Icon className="w-4 h-4" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Pending Doctor Approvals */}
      {pendingDoctors.length > 0 && (
        <div className="app-card rounded-2xl p-5 sm:p-6 border-l-4 border-l-amber-500 space-y-4">
          <div className="flex items-center gap-2.5">
            <Clock className="w-5 h-5 text-amber-600 dark:text-amber-400" />
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white font-heading">
                Pending Physician Approvals ({pendingDoctors.length})
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Review credentials before granting access to the Doctor Portal
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {pendingDoctors.map((doc) => (
              <div key={doc.id} className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white truncate">{doc.full_name}</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{doc.email}</p>
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800/60 flex-shrink-0">
                    Pending
                  </span>
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-300 space-y-1">
                  <p><span className="text-slate-400">Specialization:</span> {doc.specialization || 'General'}</p>
                  <p><span className="text-slate-400">License:</span> <span className="font-mono font-semibold">{doc.license_number || 'N/A'}</span></p>
                  <p><span className="text-slate-400">Hospital:</span> {doc.hospital_affiliation || 'N/A'}</p>
                </div>
                <div className="flex items-center gap-2 pt-2 border-t border-slate-200/70 dark:border-slate-700/70">
                  <button
                    type="button"
                    onClick={() => handleApproveDoctor(doc.id, doc.full_name)}
                    className="btn-primary flex-1 text-xs py-2"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteUser(doc.id, doc.email)}
                    className="btn-secondary text-xs py-2 text-rose-600 dark:text-rose-400"
                  >
                    <XCircle className="w-3.5 h-3.5" /> Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Analytics Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="app-card rounded-2xl p-5 sm:p-6 space-y-4">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white font-heading">
            Disease Screening Distribution
          </h2>
          {hasDiseaseData ? (
            <div className="h-64">
              <Doughnut
                data={doughnutData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  cutout: '62%',
                  plugins: {
                    legend: {
                      position: 'bottom',
                      labels: { color: tickColor, boxWidth: 10, padding: 14, font: { size: 11 } },
                    },
                  },
                }}
              />
            </div>
          ) : (
            <EmptyState compact icon={Activity} title="No predictions recorded" description="Distribution will appear once screenings are completed." />
          )}
        </div>

        <div className="app-card rounded-2xl p-5 sm:p-6 space-y-4">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white font-heading">
            Monthly Assessment Volume
          </h2>
          {trends.length > 0 ? (
            <div className="h-64">
              <Line data={lineData} options={baseAxisOptions} />
            </div>
          ) : (
            <EmptyState compact icon={Activity} title="No trend data" description="Monthly trends populate automatically from saved screenings." />
          )}
        </div>

        <div className="app-card rounded-2xl p-5 sm:p-6 space-y-4 lg:col-span-2">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white font-heading">
            Risk Level Stratification
          </h2>
          <div className="h-60">
            <Bar data={barData} options={baseAxisOptions} />
          </div>
        </div>
      </div>

      {/* User Management Table */}
      <div className="app-card rounded-2xl overflow-hidden">
        <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white font-heading">
              User Accounts ({filteredUsers.length})
            </h2>
          </div>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search users..."
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                className="form-input pl-9 py-2 text-xs sm:w-56"
              />
            </div>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="form-select py-2 text-xs sm:w-40"
            >
              <option value="">All Roles</option>
              <option value="patient">Patients</option>
              <option value="doctor">Doctors</option>
              <option value="admin">Admins</option>
            </select>
          </div>
        </div>

        {filteredUsers.length === 0 ? (
          <EmptyState compact icon={Users} title="No matching accounts" description="Adjust your search or role filter." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 uppercase font-semibold text-[11px] tracking-wider">
                <tr>
                  <th className="px-5 py-3">User</th>
                  <th className="px-5 py-3">Role</th>
                  <th className="px-5 py-3">Credentials</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-slate-900 dark:text-white">{u.full_name}</p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">{u.email}</p>
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <span className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-semibold capitalize border ${
                        u.role === 'admin'
                          ? 'bg-purple-50 dark:bg-purple-950/50 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-800/60'
                          : u.role === 'doctor'
                            ? 'bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800/60'
                            : 'bg-teal-50 dark:bg-teal-950/50 text-teal-700 dark:text-teal-300 border-teal-200 dark:border-teal-800/60'
                      }`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300">
                      {u.role === 'doctor' ? (
                        <div>
                          <p className="font-medium">{u.specialization || 'General'}</p>
                          <p className="text-[11px] text-slate-400 font-mono">{u.license_number || 'N/A'}</p>
                        </div>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      {u.role === 'doctor' ? (
                        u.is_verified ? (
                          <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-semibold">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Verified
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-400 font-semibold">
                            <Clock className="w-3.5 h-3.5" /> Pending
                          </span>
                        )
                      ) : (
                        <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-semibold">
                          Active
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        {u.role === 'doctor' && (
                          !u.is_verified ? (
                            <button
                              type="button"
                              onClick={() => handleApproveDoctor(u.id, u.full_name)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-[11px] transition-colors"
                            >
                              <UserCheck className="w-3.5 h-3.5" /> Approve
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleRejectDoctor(u.id, u.full_name)}
                              className="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-amber-50 dark:hover:bg-amber-950/40 text-slate-700 dark:text-slate-300 hover:text-amber-700 dark:hover:text-amber-300 font-medium text-[11px] transition-colors"
                            >
                              Revoke
                            </button>
                          )
                        )}
                        <button
                          type="button"
                          onClick={() => handleDeleteUser(u.id, u.email)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                          title="Delete User"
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
    </div>
  );
};

export default AdminDashboard;
