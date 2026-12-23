import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import api from '../../utils/api';
import useAuthStore from '../../store/authStore';
import useLanguageStore from '../../store/languageStore';
import Spinner from '../../components/ui/Spinner';
import DynamicText from '../../components/ui/DynamicText';
import { formatCurrency, formatDate, getStatusColor } from '../../utils/helpers';

export default function FarmerDashboard() {
  const { user } = useAuthStore();
  const { t } = useLanguageStore();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/farmers/my/dashboard')
      .then((dashRes) => {
        setData(dashRes.data);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex justify-center py-20"><Spinner size="lg" /></div>;

  const stats = data?.stats || {};
  const statCards = [
    [t('totalJobsPosted'), stats.totalPosted || 0, '📋', 'text-primary-600 bg-primary-50'],
    [t('openJobs'), stats.openJobs || 0, '🟢', 'text-green-600 bg-green-50'],
    [t('completedJobs'), stats.completedJobs || 0, '✅', 'text-blue-600 bg-blue-50'],
    [t('totalSpent'), formatCurrency(stats.totalSpent || 0), '💰', 'text-earth-600 bg-earth-50'],
  ];

  const quickActions = [
    ['/farmer/search-workers', '🔍', t('findWorkers'), 'from-primary-500 to-primary-700'],
    ['/farmer/search-teams', '👥', t('findTeams'), 'from-earth-500 to-earth-700'],
    ['/farmer/post-job', '📝', t('postJob'), 'from-harvest-500 to-harvest-700'],
    ['/farmer/emergency', '🚨', t('emergency'), 'from-red-500 to-red-700'],
  ];

  const distKey = user?.district?.toLowerCase();
  const districtText = distKey && t(distKey) !== distKey ? t(distKey) : user?.district;

  return (
    <div className="page-container py-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
        <h1 className="text-2xl font-black text-gray-900">
          🌾 {t('hello')}, <DynamicText text={user?.name?.split(' ')[0]} />!
        </h1>
        <p className="text-gray-500">📍 <DynamicText text={user?.village} />, {districtText}</p>
      </motion.div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {statCards.map(([label, value, icon, color], i) => (
          <motion.div key={label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="card">
            <div className={`w-10 h-10 rounded-xl ${color} flex items-center justify-center text-xl mb-2`}>{icon}</div>
            <p className="text-2xl font-black text-gray-900">{value}</p>
            <p className="text-xs text-gray-500 font-medium">{label}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        {quickActions.map(([to, icon, label, color], i) => (
          <motion.div key={to} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.05 }}>
            <Link to={to} className={`block bg-gradient-to-br ${color} text-white rounded-2xl p-4 text-center shadow-md hover:shadow-lg active:scale-95 transition-all`}>
              <div className="text-3xl mb-1">{icon}</div>
              <p className="font-bold text-sm">{label}</p>
            </Link>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {stats.pendingBookings > 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card bg-amber-50 border-amber-200 lg:col-span-2">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-2xl">⏳</span>
              <h3 className="font-bold text-amber-800">{t('pendingBookings')}</h3>
            </div>
            <p className="text-4xl font-black text-amber-600">{stats.pendingBookings}</p>
            <p className="text-sm text-amber-700">{t('workerRequestsWaiting')}</p>
            <Link to="/farmer/bookings" className="inline-block mt-3 text-amber-700 font-semibold text-sm hover:underline">
              {t('viewAll')} →
            </Link>
          </motion.div>
        )}

        {data?.recentJobs?.length > 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card lg:col-span-2">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-gray-900">{t('recentJobs')}</h3>
              <Link to="/farmer/bookings" className="text-sm text-primary-600 hover:underline">{t('viewAll')}</Link>
            </div>
            <div className="space-y-2">
              {data.recentJobs.map(j => (
                <div key={j.id} className="flex items-center justify-between bg-gray-50 rounded-xl p-3">
                  <div>
                    <p className="font-semibold text-gray-900 text-sm"><DynamicText text={j.title} /></p>
                    <p className="text-xs text-gray-500">
                      {formatDate(j.work_date)} • {formatCurrency(j.wage_per_day)}{t('per_day')} • {j.applications} {t('applications')}
                    </p>
                  </div>
                  <span className={`badge ${getStatusColor(j.status)}`}>{t(j.status)}</span>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}