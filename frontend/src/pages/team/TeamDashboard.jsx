import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import api from '../../utils/api';
import useLanguageStore from '../../store/languageStore';
import AvailabilityBadge from '../../components/ui/AvailabilityBadge';
import Spinner from '../../components/ui/Spinner';
import DynamicText from '../../components/ui/DynamicText';
import { formatCurrency, getSkillText, getDistrictText, getStatusColor, formatDate } from '../../utils/helpers';

export default function TeamDashboard() {
  const { t } = useLanguageStore();
  const [team, setTeam] = useState(null);
  const [members, setMembers] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [earnings, setEarnings] = useState(null);
  const [loading, setLoading] = useState(true);

  const tr = (val, fb = val) => {
    const key = val?.toLowerCase().trim();
    return key && t(key) !== key ? t(key) : fb;
  };

  useEffect(() => {
    Promise.all([
      api.get('/teams/my/team'),
      api.get('/bookings/my', { params: { limit: 5 } }),
      api.get('/earnings/my'),
    ])
      .then(([tRes, bRes, eRes]) => {
        setTeam(tRes.data.team);
        setMembers(tRes.data.members || []);
        setBookings(bRes.data.bookings || []);
        setEarnings(eRes.data.dashboard);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex justify-center py-20"><Spinner size="lg" /></div>;

  if (!team) {
    return (
      <div className="page-container py-12 text-center">
        <p className="text-5xl mb-4">👥</p>
        <h2 className="text-xl font-bold text-gray-900 mb-2">{t('noTeamYet')}</h2>
        <p className="text-gray-500 mb-6">{t('createTeamPrompt')}</p>
        <Link to="/team/manage" className="btn-primary px-8 py-3">+ {t('createYourTeam')}</Link>
      </div>
    );
  }

  const availPercent = team.total_workers > 0 ? Math.round((team.available_workers / team.total_workers) * 100) : 0;

  const quickActions = [
    ['/team/manage', '👥', t('manageTeam'), 'from-primary-500 to-primary-700'],
    ['/team/bulk-requests', '📩', t('jobRequests'), 'from-earth-500 to-earth-700'],
    ['/worker/availability', '🟢', t('myAvailability'), 'from-green-500 to-green-700'],
    ['/team/earnings', '💰', t('teamEarnings'), 'from-harvest-500 to-harvest-700'],
  ];

  const earningCards = earnings ? [
    [t('myToday'), formatCurrency(earnings.today), '☀️'],
    [t('myThisWeek'), formatCurrency(earnings.week), '📅'],
    [t('myThisMonth'), formatCurrency(earnings.month), '📊'],
    [t('pendingPay'), formatCurrency(earnings.pendingAmount), '⏳'],
  ] : [];

  return (
    <div className="page-container py-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="card gradient-hero text-white mb-6">
        <div className="flex items-start justify-between flex-wrap gap-3">
          <div>
            <p className="text-green-200 text-sm">{t('teamLeaderDashboard')}</p>
            <h1 className="text-2xl font-black mt-0.5"><DynamicText text={team.name} type="name" /></h1>
            <p className="text-green-100 text-sm">📍 <DynamicText text={team.village} />, {getDistrictText(team.district, t)}</p>
            <span className="badge bg-white/20 text-white border-white/30 mt-2">
              {getSkillText(team.specialization, t)}
            </span>
          </div>
          <div className="text-right">
            <div className="text-4xl font-black">{team.avg_rating > 0 ? Number(team.avg_rating).toFixed(1) : '—'}</div>
            <p className="text-green-200 text-xs">{team.total_ratings} {t('reviews')}</p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-3 text-center">
          <div className="bg-white/15 rounded-xl p-3">
            <p className="text-2xl font-black">{team.total_workers}</p>
            <p className="text-green-200 text-xs">{t('totalWorkers')}</p>
          </div>
          <div className="bg-white/15 rounded-xl p-3">
            <p className="text-2xl font-black text-green-300">{team.available_workers}</p>
            <p className="text-green-200 text-xs">{t('availableToday')}</p>
          </div>
          <div className="bg-white/15 rounded-xl p-3">
            <p className="text-2xl font-black">{team.total_jobs_completed}</p>
            <p className="text-green-200 text-xs">{t('jobsDone')}</p>
          </div>
        </div>
      </motion.div>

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

      {earningCards.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          {earningCards.map(([label, value, icon]) => (
            <div key={label} className="card">
              <p className="text-xl mb-0.5">{icon}</p>
              <p className="text-xl font-black text-gray-900">{value}</p>
              <p className="text-xs text-gray-500">{label}</p>
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-gray-900">{t('teamAvailability')}</h3>
            <Link to="/team/manage" className="text-sm text-primary-600 hover:underline">{t('manage')}</Link>
          </div>
          <div className="mb-4">
            <div className="flex justify-between text-sm mb-1">
              <span className="text-gray-500">{t('availableToday')}</span>
              <span className="font-bold text-green-600">{availPercent}%</span>
            </div>
            <div className="w-full bg-gray-100 rounded-full h-3">
              <div className="bg-green-500 h-3 rounded-full transition-all" style={{ width: `${availPercent}%` }} />
            </div>
          </div>
          {members.slice(0, 5).map(m => (
            <div key={m.id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center text-primary-600 text-xs font-bold">
                  {m.name?.[0]?.toUpperCase() || '?'}
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-900"><DynamicText text={m.name} type="name" /></p>
                  <p className="text-xs text-gray-400">{getSkillText(m.skill_category, t)}</p>
                </div>
              </div>
              <AvailabilityBadge status={m.availability_status} size="sm" />
            </div>
          ))}
        </div>

        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-gray-900">{t('recentRequests')}</h3>
            <Link to="/team/bulk-requests" className="text-sm text-primary-600 hover:underline">{t('viewAll')}</Link>
          </div>
          {bookings.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-6">{t('noBookingRequestsYet')}</p>
          ) : (
            <div className="space-y-2">
              {bookings.slice(0, 5).map(b => (
                <div key={b.id} className="bg-gray-50 rounded-xl p-3">
                  <div className="flex items-center justify-between mb-0.5">
                    <p className="font-semibold text-gray-900 text-sm"><DynamicText text={b.title} /></p>
                    <span className={`badge ${getStatusColor(b.status)} text-xs`}>{t(b.status)}</span>
                  </div>
                  <p className="text-xs text-gray-500">
                    <DynamicText text={b.farmer_name} type="name" /> • {formatDate(b.work_date)} • {formatCurrency(b.agreed_wage)}{t('per_day')}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}