import React, { useEffect, useState, useCallback } from 'react';
import { Routes, Route, NavLink } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import toast from 'react-hot-toast';
import api from '../../utils/api';
import Spinner from '../../components/ui/Spinner';
import DynamicText from '../../components/ui/DynamicText';
import useLanguageStore from '../../store/languageStore';
import { formatCurrency, formatDate, getStatusColor, getSkillText, getAvailabilityLabel } from '../../utils/helpers';

const COLORS = ['#16a34a', '#d97706', '#2563eb', '#dc2626', '#9333ea'];

function AdminDashboard() {
  const { t } = useLanguageStore();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/dashboard')
      .then(r => setData(r.data))
      .catch(() => toast.error(t('failedToLoadData')))
      .finally(() => setLoading(false));
  }, [t]);

  if (loading) return <div className="flex justify-center py-16"><Spinner size="lg" /></div>;

  const s = data?.stats || {};
  const pieData = data?.usersByRole?.map(r => ({ name: r.role, value: r.count })) || [];

  return (
    <div>
      <h2 className="text-xl font-black text-gray-900 mb-5">{t('adminOverview')}</h2>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 mb-6">
        {[
          { label: t('totalUsers'), value: s.users, icon: '👤', color: 'text-primary-600' },
          { label: t('workers'), value: s.workers, icon: '👷', color: 'text-green-600' },
          { label: t('farmers'), value: s.farmers, icon: '👨‍🌾', color: 'text-earth-600' },
          { label: t('openJobs'), value: s.openJobs, icon: '📋', color: 'text-blue-600' },
          { label: t('pendingComplaints'), value: s.pendingComplaints, icon: '⚠️', color: 'text-red-600' },
        ].map(stat => (
          <div key={stat.label} className="card text-center">
            <p className="text-2xl mb-1">{stat.icon}</p>
            <p className={`text-2xl font-black ${stat.color}`}>{stat.value || 0}</p>
            <p className="text-xs text-gray-500">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {data?.jobsByType?.length > 0 && (
          <div className="card">
            <h3 className="font-bold text-gray-900 mb-4">{t('jobsByWorkType')}</h3>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={data.jobsByType.slice(0, 8).map(j => ({ name: getSkillText(j.work_type, t), count: j.count }))}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="name" tick={{ fontSize: 9 }} angle={-25} textAnchor="end" height={45} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#16a34a" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
        {pieData.length > 0 && (
          <div className="card">
            <h3 className="font-bold text-gray-900 mb-4">{t('usersByRole')}</h3>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name, value }) => `${name}: ${value}`}>
                  {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="font-bold text-gray-900 mb-4">{t('recentJobs')}</h3>
          <div className="space-y-2">
            {(data?.recentJobs || []).slice(0, 6).map(j => (
              <div key={j.id} className="flex items-center justify-between bg-gray-50 rounded-xl p-2.5">
                <div>
                  <p className="font-semibold text-gray-900 text-sm"><DynamicText text={j.title} /></p>
                  <p className="text-xs text-gray-500">
                    <DynamicText text={j.farmer_name} type="name" /> • {getSkillText(j.work_type, t)}
                  </p>
                </div>
                <span className={`badge ${getStatusColor(j.status)} text-xs`}>{t(j.status)}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <h3 className="font-bold text-gray-900 mb-4">{t('recentUsers')}</h3>
          <div className="space-y-2">
            {(data?.recentUsers || []).slice(0, 6).map(u => (
              <div key={u.id} className="flex items-center justify-between bg-gray-50 rounded-xl p-2.5">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center text-primary-600 text-sm font-bold">{u.name?.[0]}</div>
                  <div>
                    <p className="font-semibold text-gray-900 text-sm"><DynamicText text={u.name} type="name" /></p>
                    <p className="text-xs text-gray-500"><DynamicText text={u.village} /> • {u.role}</p>
                  </div>
                </div>
                <span className="text-xs text-gray-400">{formatDate(u.created_at)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function AdminUsers() {
  const { t } = useLanguageStore();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('');

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (role) params.role = role;
      const res = await api.get('/admin/users', { params });
      setUsers(res.data.users || []);
    } catch {
      toast.error(t('failedToLoadData'));
    } finally {
      setLoading(false);
    }
  }, [search, role, t]);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  const toggleStatus = async (userId, currentStatus) => {
    try {
      await api.put(`/admin/users/${userId}/status`, { is_active: !currentStatus });
      toast.success(t('userStatusUpdated'));
      fetchUsers();
    } catch {
      toast.error(t('failedToUpdate'));
    }
  };

  const verifyUser = async (userId) => {
    try {
      await api.put(`/admin/users/${userId}/verify`);
      toast.success(t('userVerified'));
      fetchUsers();
    } catch {
      toast.error(t('failedToUpdate'));
    }
  };

  return (
    <div>
      <h2 className="text-xl font-black text-gray-900 mb-5">{t('userManagement')}</h2>
      <div className="flex gap-3 mb-4 flex-wrap">
        <input className="input flex-1 min-w-[200px]" placeholder={t('searchNameOrPhone')} value={search} onChange={e => setSearch(e.target.value)} />
        <select className="input w-44" value={role} onChange={e => setRole(e.target.value)}>
          <option value="">{t('allRoles')}</option>
          <option value="farmer">{t('farmer')}</option>
          <option value="worker">{t('worker')}</option>
          <option value="team_leader">{t('teamLeader')}</option>
          <option value="admin">{t('admin')}</option>
        </select>
      </div>
      {loading ? <div className="flex justify-center py-12"><Spinner size="lg" /></div> : (
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="bg-gray-50">
              <th className="text-left p-3 font-semibold text-gray-600">{t('name')}</th>
              <th className="text-left p-3 font-semibold text-gray-600">{t('phone')}</th>
              <th className="text-center p-3 font-semibold text-gray-600">{t('role')}</th>
              <th className="text-left p-3 font-semibold text-gray-600">{t('village')}</th>
              <th className="text-center p-3 font-semibold text-gray-600">{t('status')}</th>
              <th className="text-center p-3 font-semibold text-gray-600">{t('actions')}</th>
            </tr></thead>
            <tbody>{users.map(u => (
              <tr key={u.id} className="border-b border-gray-50">
                <td className="p-3 font-medium text-gray-900"><DynamicText text={u.name} type="name" /></td>
                <td className="p-3 text-gray-600">{u.phone}</td>
                <td className="p-3 text-center"><span className="badge bg-gray-100 text-gray-700 capitalize text-xs">{u.role?.replace('_', ' ')}</span></td>
                <td className="p-3 text-gray-600 text-xs"><DynamicText text={u.village} /></td>
                <td className="p-3 text-center">
                  <span className={`badge text-xs ${u.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {u.is_active ? t('active') : t('inactive')}
                  </span>
                </td>
                <td className="p-3 text-center">
                  <div className="flex items-center gap-1 justify-center">
                    <button onClick={() => toggleStatus(u.id, u.is_active)} className={`text-xs px-2 py-1 rounded-lg ${u.is_active ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'}`}>
                      {u.is_active ? t('deactivate') : t('activate')}
                    </button>
                    {!u.is_verified && <button onClick={() => verifyUser(u.id)} className="text-xs px-2 py-1 rounded-lg bg-blue-50 text-blue-600">{t('verify')}</button>}
                  </div>
                </td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function AdminJobs() {
  const { t } = useLanguageStore();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('');

  useEffect(() => {
    setLoading(true);
    api.get('/admin/jobs', { params: status ? { status } : {} })
      .then(r => setJobs(r.data.jobs || []))
      .catch(() => toast.error(t('failedToLoadData')))
      .finally(() => setLoading(false));
  }, [status, t]);

  const deleteJob = async (id) => {
    if (!window.confirm(t('confirmDeleteJob'))) return;
    try {
      await api.delete(`/admin/jobs/${id}`);
      toast.success(t('jobDeleted'));
      setJobs(js => js.filter(j => j.id !== id));
    } catch {
      toast.error(t('failedToUpdate'));
    }
  };

  return (
    <div>
      <h2 className="text-xl font-black text-gray-900 mb-5">{t('jobManagement')}</h2>
      <div className="flex gap-3 mb-4">
        <select className="input w-48" value={status} onChange={e => setStatus(e.target.value)}>
          <option value="">{t('allStatus')}</option>
          <option value="open">{t('open')}</option>
          <option value="in_progress">{t('in_progress')}</option>
          <option value="completed">{t('completed')}</option>
          <option value="cancelled">{t('cancelled')}</option>
        </select>
      </div>
      {loading ? <div className="flex justify-center py-12"><Spinner size="lg" /></div> : (
        <div className="space-y-2">
          {jobs.map(j => (
            <div key={j.id} className="card flex items-center justify-between gap-3 flex-wrap">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  {j.is_emergency ? <span className="badge bg-red-100 text-red-700 text-xs">🚨 {t('emergency')}</span> : null}
                  <span className={`badge ${getStatusColor(j.status)} text-xs`}>{t(j.status)}</span>
                </div>
                <p className="font-bold text-gray-900 text-sm"><DynamicText text={j.title} /></p>
                <p className="text-xs text-gray-500">
                  <DynamicText text={j.farmer_name} type="name" /> • <DynamicText text={j.village} /> • {formatDate(j.work_date)} • {formatCurrency(j.wage_per_day)}{t('per_day')}
                </p>
              </div>
              <button onClick={() => deleteJob(j.id)} className="text-xs text-red-500 hover:text-red-700 px-2 py-1 bg-red-50 rounded-lg">{t('delete')}</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function AdminComplaints() {
  const { t } = useLanguageStore();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [notesMap, setNotesMap] = useState({});

  const fetchComplaints = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/complaints', { params: statusFilter ? { status: statusFilter } : {} });
      setComplaints(res.data.complaints || []);
    } catch {
      toast.error(t('failedToLoadData'));
    } finally {
      setLoading(false);
    }
  }, [statusFilter, t]);

  useEffect(() => { fetchComplaints(); }, [fetchComplaints]);

  const updateComplaint = async (id, nextStatus) => {
    try {
      await api.put(`/complaints/${id}/resolve`, {
        status: nextStatus,
        admin_notes: notesMap[id] || '',
      });
      toast.success(t('complaintUpdated'));
      fetchComplaints();
    } catch {
      toast.error(t('failedToUpdate'));
    }
  };

  return (
    <div>
      <h2 className="text-xl font-black text-gray-900 mb-5">{t('complaintModeration')}</h2>
      <div className="flex gap-3 mb-4">
        <select className="input w-48" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
          <option value="">{t('allStatus')}</option>
          <option value="pending">{t('complaintStatus_pending')}</option>
          <option value="under_review">{t('complaintStatus_under_review')}</option>
          <option value="resolved">{t('complaintStatus_resolved')}</option>
          <option value="rejected">{t('complaintStatus_rejected')}</option>
        </select>
      </div>
      {loading ? <div className="flex justify-center py-12"><Spinner size="lg" /></div> : complaints.length === 0 ? (
        <div className="card text-center py-10 text-gray-400">{t('noComplaintsYet')}</div>
      ) : (
        <div className="space-y-3">
          {complaints.map(c => (
            <div key={c.id} className="card space-y-2">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <span className="badge bg-gray-100 text-gray-700 text-xs">{t(`complaint_${c.type}`)}</span>
                  <span className={`badge ${getStatusColor(c.status)} text-xs`}>{t(`complaintStatus_${c.status}`)}</span>
                </div>
                <span className="text-xs text-gray-400">{formatDate(c.created_at)}</span>
              </div>
              <h3 className="font-bold text-gray-900 text-sm"><DynamicText text={c.title} /></h3>
              <p className="text-xs text-gray-600"><DynamicText text={c.description} /></p>
              <p className="text-xs text-gray-500">
                {t('filedBy')}: <DynamicText text={c.complainant_name} type="name" />
                {c.accused_name && <> • {t('against')}: <DynamicText text={c.accused_name} type="name" /></>}
              </p>
              <div className="flex gap-2 flex-wrap pt-2">
                <input
                  className="input flex-1 min-w-[200px] py-1.5 text-xs"
                  placeholder={t('adminNotesPlaceholder')}
                  value={notesMap[c.id] ?? c.admin_notes ?? ''}
                  onChange={e => setNotesMap(m => ({ ...m, [c.id]: e.target.value }))}
                />
                <button onClick={() => updateComplaint(c.id, 'under_review')} className="btn-secondary text-xs py-1.5 px-3">{t('underReview')}</button>
                <button onClick={() => updateComplaint(c.id, 'resolved')} className="btn-primary text-xs py-1.5 px-3">{t('resolve')}</button>
                <button onClick={() => updateComplaint(c.id, 'rejected')} className="btn-danger text-xs py-1.5 px-3">{t('reject')}</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function AdminAnalytics() {
  const { language, t } = useLanguageStore();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/analytics')
      .then(r => setData(r.data))
      .catch(() => toast.error(t('failedToLoadData')))
      .finally(() => setLoading(false));
  }, [t]);

  if (loading) return <div className="flex justify-center py-12"><Spinner size="lg" /></div>;

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-black text-gray-900">{t('analytics')}</h2>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="font-bold text-gray-900 mb-4">{t('avgWagesBySkill')}</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={(data?.avgWages || []).map(w => ({ name: getSkillText(w.skill_category, t), wage: Math.round(w.avg_wage || 0) }))}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="name" tick={{ fontSize: 10 }} angle={-25} textAnchor="end" height={50} />
              <YAxis tickFormatter={v => `₹${v}`} tick={{ fontSize: 11 }} />
              <Tooltip formatter={v => formatCurrency(v)} />
              <Bar dataKey="wage" fill="#16a34a" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h3 className="font-bold text-gray-900 mb-4">{t('workerAvailabilityBreakdown')}</h3>
          <div className="space-y-2">
            {(data?.workerStatus || []).map(ws => (
              <div key={ws.availability_status} className="flex items-center justify-between bg-gray-50 rounded-xl p-3">
                <span className="text-sm font-medium text-gray-800">{getAvailabilityLabel(ws.availability_status, language)}</span>
                <span className="font-black text-primary-600">{ws.count}</span>
              </div>
            ))}
          </div>
          <h4 className="font-bold text-gray-900 mt-5 mb-3">{t('topVillagesByWorkers')}</h4>
          <div className="space-y-2">
            {(data?.villageWorkers || []).map(vw => (
              <div key={vw.village} className="flex items-center justify-between text-sm py-1 border-b border-gray-100 last:border-0">
                <span>📍 <DynamicText text={vw.village || t('unknown')} /></span>
                <span className="font-bold text-gray-700">{vw.workers}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AdminPanel() {
  const { t } = useLanguageStore();
  const tabs = [
    { path: '/admin', label: `📊 ${t('dashboard')}`, exact: true },
    { path: '/admin/users', label: `👤 ${t('users')}` },
    { path: '/admin/jobs', label: `📋 ${t('jobsTab')}` },
    { path: '/admin/complaints', label: `⚠️ ${t('complaints')}` },
    { path: '/admin/analytics', label: `📈 ${t('analytics')}` },
  ];

  return (
    <div className="page-container py-6">
      <div className="mb-5">
        <h1 className="text-2xl font-black text-gray-900">🔐 {t('adminPanel')}</h1>
      </div>
      <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
        {tabs.map(tab => (
          <NavLink key={tab.path} to={tab.path} end={tab.exact}
            className={({ isActive }) => `px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${isActive ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
          >
            {tab.label}
          </NavLink>
        ))}
      </div>
      <Routes>
        <Route index element={<AdminDashboard />} />
        <Route path="users" element={<AdminUsers />} />
        <Route path="jobs" element={<AdminJobs />} />
        <Route path="complaints" element={<AdminComplaints />} />
        <Route path="analytics" element={<AdminAnalytics />} />
      </Routes>
    </div>
  );
}
