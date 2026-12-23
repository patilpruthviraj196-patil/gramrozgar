import React, { useEffect, useState } from 'react';
import api from '../../utils/api';
import Spinner from '../../components/ui/Spinner';
import DynamicText from '../../components/ui/DynamicText';
import useLanguageStore from '../../store/languageStore';
import { formatCurrency, formatDate, getStatusColor } from '../../utils/helpers';

const WORK_ICONS = { sugarcane_cutting: '🌿', harvesting: '🌾' };

export default function WorkerHistory() {
  const { t } = useLanguageStore();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/workers/my/history').then(r => setBookings(r.data.bookings || [])).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex justify-center py-20"><Spinner size="lg" /></div>;

  return (
    <div className="page-container py-6">
      <h1 className="text-2xl font-black text-gray-900 mb-5">📋 {t('workHistory')}</h1>
      {bookings.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <p className="text-5xl mb-3">📋</p>
          <p className="text-lg font-semibold">{t('noWorkHistoryYet')}</p>
          <p className="text-sm">{t('completedJobsAppearHere')}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {bookings.map(b => (
            <div key={b.id} className="card flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center text-lg">
                  {WORK_ICONS[b.work_type] || '🔨'}
                </div>
                <div>
                  <p className="font-semibold text-gray-900 text-sm"><DynamicText text={b.title} /></p>
                  <p className="text-xs text-gray-500">
                    <DynamicText text={b.farmer_name} /> • <DynamicText text={b.village} />
                  </p>
                  <p className="text-xs text-gray-400">{formatDate(b.work_date)}</p>
                </div>
              </div>
              <div className="text-right flex-shrink-0">
                <p className="font-black text-primary-600 text-sm">{formatCurrency(b.wage_per_day)}{t('per_day')}</p>
                <span className={`badge ${getStatusColor(b.status)} text-xs`}>{t(b.status)}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}