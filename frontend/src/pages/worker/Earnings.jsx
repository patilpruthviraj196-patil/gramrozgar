import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import api from '../../utils/api';
import Spinner from '../../components/ui/Spinner';
import DynamicText from '../../components/ui/DynamicText';
import useLanguageStore from '../../store/languageStore';
import { formatCurrency, formatDate } from '../../utils/helpers';

export default function WorkerEarnings() {
  const { t } = useLanguageStore();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/earnings/my').then(r => setData(r.data)).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex justify-center py-20"><Spinner size="lg" /></div>;

  const { dashboard, monthly = [], recent = [] } = data || {};
  const tr = (val) => {
    const key = val?.toLowerCase().replace(/\s+/g, '_');
    return key && t(key) !== key ? t(key) : val;
  };

  const statCards = [
    [t('todaysEarnings'), formatCurrency(dashboard?.today || 0), '☀️', 'bg-yellow-50', 'text-yellow-700'],
    [t('thisWeek'), formatCurrency(dashboard?.week || 0), '📅', 'bg-primary-50', 'text-primary-700'],
    [t('thisMonth'), formatCurrency(dashboard?.month || 0), '📊', 'bg-green-50', 'text-green-700'],
    [t('totalEarned'), formatCurrency(dashboard?.allTime || 0), '🏆', 'bg-earth-50', 'text-earth-700'],
  ];

  const chartData = monthly.map(m => ({
    month: m.month.slice(-5).replace('-', '/'),
    amount: Number(m.total),
    jobs: m.jobs,
  }));

  return (
    <div className="page-container py-6">
      <h1 className="text-2xl font-black text-gray-900 mb-6">💰 {t('myEarnings')}</h1>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {statCards.map(([label, value, icon, bg, text], i) => (
          <motion.div key={label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className={`card ${bg}`}>
            <div className="text-2xl mb-1">{icon}</div>
            <p className={`text-2xl font-black ${text}`}>{value}</p>
            <p className="text-xs text-gray-500 font-medium">{label}</p>
          </motion.div>
        ))}
      </div>

      {dashboard?.pendingAmount > 0 && (
        <div className="card bg-orange-50 border-orange-200 mb-6">
          <div className="flex items-center gap-3">
            <span className="text-2xl">⏳</span>
            <div>
              <p className="font-bold text-orange-800">{t('pendingPayment')}: {formatCurrency(dashboard.pendingAmount)}</p>
              <p className="text-sm text-orange-600">{dashboard.pendingCount} {t('paymentsWaitingCollect')}</p>
            </div>
          </div>
        </div>
      )}

      {chartData.length > 0 && (
        <div className="card mb-6">
          <h3 className="font-bold text-gray-900 mb-4">{t('monthlyEarnings6M')}</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis tickFormatter={v => `₹${(v / 1000).toFixed(0)}K`} tick={{ fontSize: 12 }} />
              <Tooltip formatter={v => formatCurrency(v)} />
              <Bar dataKey="amount" fill="#16a34a" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      <div className="card">
        <h3 className="font-bold text-gray-900 mb-4">{t('recentTransactions')}</h3>
        {recent.length === 0 ? (
          <p className="text-gray-400 text-sm text-center py-8">{t('noEarningsRecorded')}</p>
        ) : (
          <div className="space-y-2">
            {recent.map(e => (
              <div key={e.id} className="flex items-center justify-between bg-gray-50 rounded-xl p-3">
                <div className="flex items-center gap-3">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-lg ${e.status === 'paid' ? 'bg-green-100' : 'bg-orange-100'}`}>
                    {e.status === 'paid' ? '✅' : '⏳'}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900 text-sm">
                      {e.job_title ? <DynamicText text={e.job_title} /> : t('generalWork')}
                    </p>
                    <p className="text-xs text-gray-500">{formatDate(e.earnings_date)} • {tr(e.payment_method)}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`font-black text-sm ${e.status === 'paid' ? 'text-green-600' : 'text-orange-600'}`}>{formatCurrency(e.amount)}</p>
                  <p className="text-xs text-gray-400">{tr(e.status)}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}