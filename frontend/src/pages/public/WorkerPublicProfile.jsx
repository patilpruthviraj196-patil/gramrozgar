import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import api from '../../utils/api';
import AvailabilityBadge from '../../components/ui/AvailabilityBadge';
import Spinner from '../../components/ui/Spinner';
import DynamicText from '../../components/ui/DynamicText';
import useLanguageStore from '../../store/languageStore';
import useAuthStore from '../../store/authStore';
import { formatCurrency, getSkillText, getDistrictText, formatDate } from '../../utils/helpers';

export default function WorkerPublicProfile() {
  const { id } = useParams();
  const { t } = useLanguageStore();
  const { user, isAuthenticated } = useAuthStore();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const tr = (val, fb = val) => {
    const key = val?.toLowerCase().trim();
    return key && t(key) !== key ? t(key) : fb;
  };

  useEffect(() => {
    api.get(`/workers/${id}`).then(r => setData(r.data)).catch(() => {}).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="flex justify-center py-20"><Spinner size="lg" /></div>;
  if (!data?.worker) return <div className="page-container py-12 text-center text-gray-500">{t('workerNotFound')}</div>;

  const { worker, ratings = [] } = data;
  const stats = [
    [formatCurrency(worker.daily_wage), t('dailyWage'), 'bg-primary-50', 'text-primary-600'],
    [worker.avg_rating > 0 ? Number(worker.avg_rating).toFixed(1) : t('newBadge'), `${t('rating')} (${worker.total_ratings})`, 'bg-yellow-50', 'text-yellow-600'],
    [worker.total_jobs_completed, t('jobsDone'), 'bg-green-50', 'text-green-600'],
  ];

  return (
    <div className="page-container py-8 max-w-2xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card mb-4">
        <div className="flex items-start gap-4">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white text-3xl font-bold shadow-md flex-shrink-0">
            {worker.profile_photo
              ? <img src={worker.profile_photo} alt={worker.name} className="w-full h-full object-cover rounded-2xl" />
              : worker.name?.[0]?.toUpperCase()}
          </div>
          <div className="flex-1">
            <div className="flex items-start justify-between flex-wrap gap-2">
              <div>
                <h1 className="text-2xl font-black text-gray-900">
                  <DynamicText text={worker.name} type="name" />
                </h1>
                <p className="text-gray-500">
                  📍 <DynamicText text={worker.village} />{worker.district ? `, ${getDistrictText(worker.district, t)}` : ''}
                </p>
              </div>
              <AvailabilityBadge status={worker.availability_status} size="md" />
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <span className="badge bg-primary-50 text-primary-700 border border-primary-200 text-sm">
                {getSkillText(worker.skill_category, t)}
              </span>
              {worker.experience_years > 0 && (
                <span className="badge bg-gray-100 text-gray-700 text-sm">⏱ {worker.experience_years} {t('yrsExp')}</span>
              )}
              {worker.age && (
                <span className="badge bg-gray-100 text-gray-700 text-sm">🎂 {worker.age} {t('yrs')}</span>
              )}
            </div>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-3 gap-3 text-center">
          {stats.map(([val, label, bg, color]) => (
            <div key={label} className={`${bg} rounded-xl p-3`}>
              <p className={`text-xl font-black ${color}`}>{val}</p>
              <p className="text-xs text-gray-500">{label}</p>
            </div>
          ))}
        </div>

        <div className="mt-4">
          <div className="flex justify-between text-sm mb-1">
            <span className="font-medium text-gray-700">{t('reliabilityScore')}</span>
            <span className="font-bold text-primary-600">{Number(worker.reliability_score || 0).toFixed(0)}%</span>
          </div>
          <div className="w-full bg-gray-100 rounded-full h-2.5">
            <div className="bg-primary-500 h-2.5 rounded-full" style={{ width: `${worker.reliability_score || 0}%` }} />
          </div>
        </div>

        {worker.bio && (
          <p className="mt-4 text-gray-600 text-sm bg-gray-50 rounded-xl p-3">
            <DynamicText text={worker.bio} />
          </p>
        )}

        {isAuthenticated && user?.role === 'farmer' && (
          <div className="mt-5 flex gap-3">
            <a href={`tel:${worker.phone}`} className="flex-1 btn-primary text-center py-3 flex items-center justify-center gap-2">
              📞 {t('call')} <DynamicText text={worker.name?.split(' ')[0]} type="name" />
            </a>
            <Link to="/farmer/search-workers" className="flex-1 btn-secondary text-center py-3">
              ← {t('backToSearch')}
            </Link>
          </div>
        )}
      </motion.div>

      {ratings.length > 0 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="card">
          <h2 className="text-lg font-bold text-gray-900 mb-4">{t('reviews')} ({ratings.length})</h2>
          <div className="space-y-4">
            {ratings.map(r => (
              <div key={r.id} className="bg-gray-50 rounded-xl p-4">
                <div className="flex items-center justify-between mb-2">
                  <p className="font-medium text-gray-900">
                    <DynamicText text={r.rater_name} type="name" />
                  </p>
                  <span className="text-yellow-400">{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</span>
                </div>
                {r.review && (
                  <p className="text-sm text-gray-600 italic">
                    "<DynamicText text={r.review} />"
                  </p>
                )}
                <p className="text-xs text-gray-400 mt-1">{formatDate(r.created_at)}</p>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}