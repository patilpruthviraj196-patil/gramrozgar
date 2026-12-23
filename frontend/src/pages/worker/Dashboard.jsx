import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import api from '../../utils/api';
import useAuthStore from '../../store/authStore';
import useLanguageStore from '../../store/languageStore';
import AvailabilityBadge from '../../components/ui/AvailabilityBadge';
import Spinner from '../../components/ui/Spinner';
import DynamicText from '../../components/ui/DynamicText';
import { formatCurrency, formatDate, getStatusColor } from '../../utils/helpers';

export default function WorkerDashboard() {
  const { user } = useAuthStore();
  const { t } = useLanguageStore();
  const [profile, setProfile] = useState(null);
  const [earnings, setEarnings] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/auth/me'),
      api.get('/earnings/my'),
      api.get('/bookings/my', { params: { limit: 5 } }),
      api.get('/notifications/my', { params: { limit: 5 } }),
    ])
      .then(([meRes, earRes, bRes, nRes]) => {
        setProfile(meRes.data.profile);
        setEarnings(earRes.data.dashboard);
        setBookings(bRes.data.bookings || []);
        setNotifications(nRes.data.notifications || []);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex justify-center py-20"><Spinner size="lg" /></div>;

  const quickLinks = [
    ['/worker/availability', '🟢', t('updateAvailability'), 'from-green-500 to-green-700'],
    ['/worker/requests', '📩', t('jobRequests'), 'from-primary-500 to-primary-700'],
    ['/worker/earnings', '💰', t('myEarnings'), 'from-earth-500 to-earth-700'],
    ['/worker/profile', '👤', t('myProfile'), 'from-indigo-500 to-indigo-700'],
  ];

  const earningCards = earnings ? [
    [t('todaysEarnings'), formatCurrency(earnings.today), '☀️', 'text-yellow-600 bg-yellow-50'],
    [t('thisWeek'), formatCurrency(earnings.week), '📅', 'text-primary-600 bg-primary-50'],
    [t('thisMonth'), formatCurrency(earnings.month), '📊', 'text-green-600 bg-green-50'],
    [t('pendingPay'), formatCurrency(earnings.pendingAmount), '⏳', 'text-orange-600 bg-orange-50'],
  ] : [];

  return (
    <div className="page-container py-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="card gradient-hero text-white mb-6">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <p className="text-green-200 text-sm mb-1">{t('welcomeBack')}</p>
            <h1 className="text-2xl font-black"><DynamicText text={user?.name} /></h1>
            <p className="text-green-100 text-sm">📍 <DynamicText text={user?.village} /></p>
          </div>
          <div className="text-right">
            <p className="text-green-200 text-xs mb-1">{t('currentStatus')}</p>
            {profile && <AvailabilityBadge status={profile.availability_status} size="md" />}
            <Link to="/worker/availability" className="block text-xs text-green-200 mt-1 hover:text-white underline">
              {t('update')} →
            </Link>
          </div>
        </div>

        {profile && (
          <div className="mt-4 grid grid-cols-3 gap-3 text-center">
            <div className="bg-white/15 rounded-xl p-2">
              <p className="text-xl font-black">{profile.total_jobs_completed || 0}</p>
              <p className="text-xs text-green-200">{t('jobsDone')}</p>
            </div>
            <div className="bg-white/15 rounded-xl p-2">
              <p className="text-xl font-black">{profile.avg_rating > 0 ? Number(profile.avg_rating).toFixed(1) : '—'}</p>
              <p className="text-xs text-green-200">{t('rating')}</p>
            </div>
            <div className="bg-white/15 rounded-xl p-2">
              <p className="text-xl font-black">{Number(profile.reliability_score || 100).toFixed(0)}%</p>
              <p className="text-xs text-green-200">{t('reliability')}</p>
            </div>
          </div>
        )}
      </motion.div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        {quickLinks.map(([to, icon, label, color], i) => (
          <motion.div key={to} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.05 }}>
            <Link to={to} className={`block bg-gradient-to-br ${color} text-white rounded-2xl p-4 text-center shadow-md hover:shadow-lg active:scale-95 transition-all`}>
              <div className="text-3xl mb-1">{icon}</div>
              <p className="font-bold text-sm">{label}</p>
            </Link>
          </motion.div>
        ))}
      </div>

      {earningCards.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          {earningCards.map(([label, value, icon, color], i) => (
            <motion.div key={label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="card">
              <div className={`w-9 h-9 rounded-xl ${color} flex items-center justify-center text-lg mb-2`}>{icon}</div>
              <p className="text-xl font-black text-gray-900">{value}</p>
              <p className="text-xs text-gray-500">{label}</p>
            </motion.div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-gray-900">{t('recentRequests')}</h3>
            <Link to="/worker/requests" className="text-sm text-primary-600 hover:underline">{t('viewAll')}</Link>
          </div>
          {bookings.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-6">{t('noBookingRequestsYet')}</p>
          ) : (
            <div className="space-y-2">
              {bookings.map(b => (
                <div key={b.id} className="flex items-center justify-between bg-gray-50 rounded-xl p-3">
                  <div>
                    <p className="font-semibold text-gray-900 text-sm"><DynamicText text={b.title} /></p>
                    <p className="text-xs text-gray-500">
                      <DynamicText text={b.farmer_name} /> • {formatDate(b.work_date)}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className={`badge ${getStatusColor(b.status)} text-xs`}>{t(b.status)}</span>
                    <p className="text-xs text-primary-600 font-bold mt-0.5">{formatCurrency(b.agreed_wage)}{t('per_day')}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-gray-900">{t('recentNotifications')}</h3>
          </div>
          {notifications.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-6">{t('noNotifications')}</p>
          ) : (
            <div className="space-y-2">
              {notifications.map(n => (
                <div key={n.id} className={`rounded-xl p-3 ${!n.is_read ? 'bg-primary-50 border-l-2 border-primary-400' : 'bg-gray-50'}`}>
                  <p className="font-semibold text-gray-900 text-sm"><DynamicText text={n.title} /></p>
                  <p className="text-xs text-gray-600 mt-0.5 line-clamp-2"><DynamicText text={n.message} /></p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}