import React, { useEffect, useState } from 'react';
import api from '../../utils/api';
import useAuthStore from '../../store/authStore';
import useLanguageStore from '../../store/languageStore';
import Spinner from '../../components/ui/Spinner';
import DynamicText from '../../components/ui/DynamicText';
import { formatDate } from '../../utils/helpers';

const CRITERIA = ['punctuality', 'quality', 'communication'];

export default function WorkerRatings() {
  const { user } = useAuthStore();
  const { t } = useLanguageStore();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/ratings/worker/${user?.id}`).then(r => setData(r.data)).catch(console.error).finally(() => setLoading(false));
  }, [user?.id]);

  if (loading) return <div className="flex justify-center py-20"><Spinner size="lg" /></div>;

  const { ratings = [], stats = {} } = data || {};

  return (
    <div className="page-container py-6 max-w-xl mx-auto">
      <h1 className="text-2xl font-black text-gray-900 mb-5">⭐ {t('myRatings')}</h1>

      {stats.total > 0 ? (
        <div className="card mb-5 bg-gradient-to-br from-yellow-50 to-orange-50 border-yellow-200">
          <div className="flex items-center gap-6">
            <div className="text-center">
              <p className="text-5xl font-black text-yellow-500">{Number(stats.avg_rating || 0).toFixed(1)}</p>
              <div className="text-yellow-400 text-xl mt-1">{'★'.repeat(Math.round(stats.avg_rating || 0))}</div>
              <p className="text-xs text-gray-500 mt-1">{stats.total} {t('reviews')}</p>
            </div>
            <div className="flex-1 space-y-1">
              {CRITERIA.map(k => (
                <div key={k} className="flex items-center gap-2">
                  <span className="text-xs text-gray-500 w-28">{t(k)}</span>
                  <div className="flex-1 bg-gray-200 rounded-full h-2">
                    <div className="bg-yellow-400 h-2 rounded-full" style={{ width: `${((stats[`avg_${k}`] || 0) / 5) * 100}%` }} />
                  </div>
                  <span className="text-xs font-bold text-gray-700">{Number(stats[`avg_${k}`] || 0).toFixed(1)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="card text-center py-8 text-gray-400 mb-5">
          <p className="text-4xl mb-2">⭐</p>
          <p>{t('noRatingsYetPrompt')}</p>
        </div>
      )}

      {ratings.length > 0 && (
        <div className="space-y-3">
          {ratings.map(r => (
            <div key={r.id} className="card">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className="w-9 h-9 bg-primary-100 rounded-xl flex items-center justify-center text-primary-600 font-bold text-sm">
                    {r.rater_name?.[0]}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900 text-sm"><DynamicText text={r.rater_name} /></p>
                    <p className="text-xs text-gray-400">{formatDate(r.created_at)}</p>
                  </div>
                </div>
                <span className="text-yellow-400 font-bold">{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</span>
              </div>
              {r.review && (
                <p className="text-sm text-gray-600 italic bg-gray-50 rounded-xl p-2.5">
                  "<DynamicText text={r.review} />"
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}