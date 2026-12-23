import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../../utils/api';
import Spinner from '../../components/ui/Spinner';
import AvailabilityBadge from '../../components/ui/AvailabilityBadge';
import DynamicText from '../../components/ui/DynamicText';
import useLanguageStore from '../../store/languageStore';
import { formatCurrency, getSkillText, getDistrictText } from '../../utils/helpers';

export default function TeamPublicProfile() {
  const { id } = useParams();
  const { t } = useLanguageStore();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const tr = (val, fb = val) => {
    const key = val?.toLowerCase().trim();
    return key && t(key) !== key ? t(key) : fb;
  };

  useEffect(() => {
    api.get(`/teams/${id}`).then(r => setData(r.data)).catch(() => {}).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="flex justify-center py-20"><Spinner size="lg" /></div>;
  if (!data?.team) return <div className="page-container py-12 text-center text-gray-500">{t('teamNotFound')}</div>;

  const { team, members = [] } = data;
  const stats = [
    [team.total_workers, t('totalWorkers'), 'bg-gray-50', 'text-gray-900'],
    [team.available_workers, t('availableNow'), 'bg-green-50', 'text-green-600'],
    [formatCurrency(team.avg_wage), t('avgPerDay'), 'bg-primary-50', 'text-primary-600'],
  ];

  return (
    <div className="page-container py-8 max-w-2xl mx-auto">
      <div className="card mb-4">
        <div className="flex items-start gap-4">
          <div className="w-16 h-16 bg-gradient-to-br from-earth-500 to-earth-700 rounded-2xl flex items-center justify-center text-3xl shadow-md flex-shrink-0">
            👥
          </div>
          <div>
            <h1 className="text-2xl font-black text-gray-900">
              <DynamicText text={team.name} type="name" />
            </h1>
            <p className="text-gray-500">
              {t('leader')}: <DynamicText text={team.leader_name} type="name" /> • 📍 <DynamicText text={team.village} />{team.district ? `, ${getDistrictText(team.district, t)}` : ''}
            </p>
            <span className="badge bg-earth-50 text-earth-700 border border-earth-200 mt-1">
              {getSkillText(team.specialization, t)}
            </span>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-3 text-center">
          {stats.map(([val, label, bg, color]) => (
            <div key={label} className={`${bg} rounded-xl p-3`}>
              <p className={`text-xl font-black ${color}`}>{val}</p>
              <p className="text-xs text-gray-500">{label}</p>
            </div>
          ))}
        </div>

        {team.leader_phone && (
          <a href={`tel:${team.leader_phone}`} className="btn-primary w-full text-center py-3 mt-4 block">
            📞 {t('contactTeamLeader')}
          </a>
        )}
      </div>

      {members.length > 0 && (
        <div className="card">
          <h2 className="text-lg font-bold mb-4">{t('teamMembers')} ({members.length})</h2>
          <div className="space-y-3">
            {members.map(m => (
              <div key={m.id} className="flex items-center justify-between bg-gray-50 rounded-xl p-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center text-primary-600 font-bold">
                    {m.name?.[0]?.toUpperCase() || '?'}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">
                      <DynamicText text={m.name} type="name" />
                    </p>
                    <p className="text-xs text-gray-500">{getSkillText(m.skill_category, t)}</p>
                  </div>
                </div>
                <div className="text-right">
                  <AvailabilityBadge status={m.availability_status} size="sm" />
                  <p className="text-xs text-gray-500 mt-1">{formatCurrency(m.daily_wage)}{t('per_day')}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}