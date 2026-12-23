import React, { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import api from '../../utils/api';
import Spinner from '../../components/ui/Spinner';
import DynamicText from '../../components/ui/DynamicText';
import useLanguageStore from '../../store/languageStore';
import { translateDynamic } from '../../utils/dynamicTranslate';
import { formatCurrency } from '../../utils/helpers';

export default function TeamEarnings() {
  const { language, t } = useLanguageStore();
  const [myEarnings, setMyEarnings] = useState(null);
  const [teamData, setTeamData] = useState(null);
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/teams/my/team')
      .then(r => {
        const id = r.data.team?.id;
        return Promise.all([api.get('/earnings/my'), id ? api.get(`/earnings/team/${id}`) : Promise.resolve(null)]);
      })
      .then(([myRes, teamRes]) => {
        setMyEarnings(myRes.data.dashboard);
        if (teamRes) setTeamData(teamRes.data);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const list = teamData?.memberEarnings || [];
    if (!list.length) return setChartData([]);

    let active = true;
    Promise.all(
      list.map(async m => ({
        name: await translateDynamic(m.name?.split(' ')[0] || '', language, 'name'),
        earnings: Number(m.total_earnings || 0),
        jobs: m.jobs_done,
      }))
    ).then(rows => {
      if (active) setChartData(rows);
    }).catch(() => {});
    return () => { active = false; };
  }, [teamData, language]);

  if (loading) return <div className="flex justify-center py-20"><Spinner size="lg" /></div>;

  const myStatCards = [
    [t('today'), formatCurrency(myEarnings?.today || 0), '☀️'],
    [t('thisWeek'), formatCurrency(myEarnings?.week || 0), '📅'],
    [t('thisMonth'), formatCurrency(myEarnings?.month || 0), '📊'],
    [t('allTime'), formatCurrency(myEarnings?.allTime || 0), '🏆'],
  ];

  return (
    <div className="page-container py-6">
      <h1 className="text-2xl font-black text-gray-900 mb-6">💰 {t('teamEarnings')}</h1>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        {myStatCards.map(([label, value, icon]) => (
          <div key={label} className="card text-center">
            <p className="text-2xl mb-1">{icon}</p>
            <p className="text-xl font-black text-primary-600">{value}</p>
            <p className="text-xs text-gray-500 font-medium">{label}</p>
          </div>
        ))}
      </div>

      {teamData && (
        <>
          <div className="card mb-6 bg-earth-50 border-earth-200">
            <div className="flex items-center gap-3">
              <span className="text-3xl">👥</span>
              <div>
                <p className="text-sm text-gray-500">{t('teamTotalEarningsMonth')}</p>
                <p className="text-3xl font-black text-earth-700">{formatCurrency(teamData.teamTotal)}</p>
              </div>
            </div>
          </div>

          {chartData.length > 0 && (
            <div className="card mb-6">
              <h3 className="font-bold text-gray-900 mb-4">{t('memberEarningsMonth')}</h3>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis tickFormatter={v => `₹${v}`} tick={{ fontSize: 11 }} />
                  <Tooltip formatter={v => formatCurrency(v)} />
                  <Bar dataKey="earnings" fill="#92400e" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          <div className="card">
            <h3 className="font-bold text-gray-900 mb-4">{t('memberSummary')}</h3>
            <div className="space-y-2">
              {teamData.memberEarnings?.map(m => (
                <div key={m.id} className="flex items-center justify-between bg-gray-50 rounded-xl p-3">
                  <div className="flex items-center gap-2">
                    <div className="w-9 h-9 bg-earth-100 rounded-xl flex items-center justify-center text-earth-600 font-bold text-sm">
                      {m.name?.[0]?.toUpperCase() || '?'}
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900 text-sm">
                        <DynamicText text={m.name} type="name" />
                      </p>
                      <p className="text-xs text-gray-500">📍 <DynamicText text={m.village} /></p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-black text-earth-600 text-sm">{formatCurrency(m.total_earnings || 0)}</p>
                    <p className="text-xs text-gray-400">{m.jobs_done || 0} {t('jobs')}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}