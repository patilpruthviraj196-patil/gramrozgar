import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import api from '../../utils/api';
import Spinner from '../../components/ui/Spinner';
import DynamicText from '../../components/ui/DynamicText';
import { formatCurrency, formatDate, getSkillText } from '../../utils/helpers';
import useAuthStore from '../../store/authStore';
import useLanguageStore from '../../store/languageStore';

export default function EmergencyHiring() {
  const [emergencyJobs, setEmergencyJobs] = useState([]);
  const [nearbyWorkers, setNearbyWorkers] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuthStore();
  const { t } = useLanguageStore();

  useEffect(() => {
    Promise.all([
      api.get('/jobs/emergency'),
      api.get('/workers', { params: { availability: 'available_today', village: user?.village, limit: 10 } }),
    ]).then(([ejRes, wRes]) => {
      setEmergencyJobs(ejRes.data.jobs || []);
      setNearbyWorkers(wRes.data.workers || []);
    }).catch(() => {
      toast.error(t('failedToLoadData'));
    }).finally(() => setLoading(false));
  }, [user?.village, t]);

  return (
    <div className="page-container py-6">
      {/* Alert Banner */}
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
        className="bg-red-600 text-white rounded-2xl p-5 mb-6 relative overflow-hidden"
      >
        <div className="absolute inset-0 bg-red-500 opacity-50 animate-pulse-slow" />
        <div className="relative flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-2xl font-black flex items-center gap-2">🚨 {t('emergencyHiring')}</h1>
            <p className="text-red-100 mt-1">{t('emergencyHiringDesc')}</p>
          </div>
          <Link to="/farmer/post-job" className="bg-white text-red-600 font-black px-6 py-3 rounded-2xl hover:bg-red-50 transition-all shadow-lg whitespace-nowrap">
            + {t('postJob')}
          </Link>
        </div>
      </motion.div>

      {loading ? (
        <div className="flex justify-center py-12"><Spinner size="lg" /></div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Active emergency jobs */}
          <div>
            <h2 className="text-lg font-bold text-gray-900 mb-4">🔥 {t('activeEmergencyJobs')}</h2>
            {emergencyJobs.length === 0 ? (
              <div className="card text-center py-8 text-gray-400">
                <p className="text-3xl mb-2">✅</p>
                <p>{t('noEmergencyJobs')}</p>
              </div>
            ) : (
              <div className="space-y-3">
                {emergencyJobs.map(j => (
                  <motion.div key={j.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
                    className="card border-2 border-red-200 bg-red-50"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="badge bg-red-100 text-red-700 border border-red-300 text-xs font-bold">🚨 {t('emergency')}</span>
                        </div>
                        <h3 className="font-bold text-gray-900"><DynamicText text={j.title} /></h3>
                        <p className="text-sm text-gray-600 mt-1">
                          📍 <DynamicText text={j.village} /> • 👷 {j.workers_needed} {t('workersNeeded')}
                        </p>
                        <p className="text-lg font-black text-red-600 mt-1">{formatCurrency(j.wage_per_day)}{t('per_day')}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-gray-400">{formatDate(j.work_date)}</p>
                        <p className="text-xs text-gray-500 mt-1"><DynamicText text={j.farmer_name} type="name" /></p>
                      </div>
                    </div>
                    {j.description && <p className="text-sm text-gray-600 mt-2 line-clamp-2"><DynamicText text={j.description} /></p>}
                  </motion.div>
                ))}
              </div>
            )}
          </div>

          {/* Available workers nearby */}
          <div>
            <h2 className="text-lg font-bold text-gray-900 mb-4">
              🟢 {t('availableWorkersNearby')} — <DynamicText text={user?.village} />
            </h2>
            {nearbyWorkers.length === 0 ? (
              <div className="card text-center py-8 text-gray-400">
                <p className="text-3xl mb-2">👷</p>
                <p>{t('noAvailableWorkers')}</p>
              </div>
            ) : (
              <div className="space-y-2">
                {nearbyWorkers.map(w => (
                  <motion.div key={w.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                    className="card flex items-center justify-between py-3"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center text-green-600 font-bold text-sm">
                        {w.name?.[0]?.toUpperCase() || '?'}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900 text-sm"><DynamicText text={w.name} type="name" /></p>
                        <p className="text-xs text-gray-500">{getSkillText(w.skill_category, t)} • <DynamicText text={w.village} /></p>
                      </div>
                    </div>
                    <div className="text-right flex items-center gap-2">
                      <div>
                        <p className="font-bold text-primary-600 text-sm">{formatCurrency(w.daily_wage)}</p>
                        <p className="text-xs text-gray-400">{t('per_day')}</p>
                      </div>
                      <a href={`tel:${w.phone}`} className="w-9 h-9 bg-green-500 text-white rounded-xl flex items-center justify-center text-lg hover:bg-green-600 transition-colors">📞</a>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tips */}
      <div className="mt-6 card bg-amber-50 border-amber-200">
        <h3 className="font-bold text-amber-800 mb-3">💡 {t('emergencyHiringTips')}</h3>
        <ul className="text-sm text-amber-700 space-y-2">
          <li>✅ {t('emergencyTip1')}</li>
          <li>✅ {t('emergencyTip2')}</li>
          <li>✅ {t('emergencyTip3')}</li>
          <li>✅ {t('emergencyTip4')}</li>
        </ul>
      </div>
    </div>
  );
}
