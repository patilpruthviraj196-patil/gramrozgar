import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import DynamicText from './DynamicText';
import useLanguageStore from '../../store/languageStore';
import { formatCurrency, getSkillText } from '../../utils/helpers';

export default function TeamCard({ team, onHire, showHireButton = false }) {
  const { t } = useLanguageStore();
  const availPercent = team.total_workers > 0 ? Math.round((team.available_workers / team.total_workers) * 100) : 0;
  const specText = getSkillText(team.specialization, t);

  const metrics = [
    [team.total_workers, t('total'), 'bg-gray-50', 'text-gray-900'],
    [team.available_workers, t('available'), 'bg-green-50', 'text-green-600'],
    [formatCurrency(team.avg_wage), t('avgPerDay'), 'bg-primary-50', 'text-primary-600'],
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
      className="card hover:shadow-md transition-all duration-200"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-earth-500 to-earth-700 flex items-center justify-center text-white text-2xl flex-shrink-0 shadow-sm">
            👥
          </div>
          <div>
            <h3 className="font-bold text-gray-900 text-base">
              <DynamicText text={team.name} type="name" />
            </h3>
            <p className="text-sm text-gray-500">
              👤 <DynamicText text={team.leader_name} type="name" /> • 📍 <DynamicText text={team.village} />
            </p>
            <span className="badge bg-earth-50 text-earth-700 border border-earth-200 mt-1">{specText}</span>
          </div>
        </div>
        {team.avg_rating > 0 && (
          <div className="text-right">
            <div className="flex items-center gap-1 justify-end">
              <span className="text-yellow-400">★</span>
              <span className="font-bold text-gray-800">{Number(team.avg_rating).toFixed(1)}</span>
            </div>
            <p className="text-xs text-gray-400">{team.total_ratings} {t('reviews')}</p>
          </div>
        )}
      </div>

      <div className="mt-4 grid grid-cols-3 gap-3 text-center">
        {metrics.map(([val, label, bg, text]) => (
          <div key={label} className={`${bg} rounded-xl p-2`}>
            <p className={`text-lg font-bold ${text}`}>{val}</p>
            <p className="text-xs text-gray-500">{label}</p>
          </div>
        ))}
      </div>

      <div className="mt-3">
        <div className="flex justify-between text-xs text-gray-500 mb-1">
          <span>{t('availability')}</span>
          <span>{availPercent}%</span>
        </div>
        <div className="w-full bg-gray-100 rounded-full h-2">
          <div className="bg-green-500 h-2 rounded-full transition-all duration-500" style={{ width: `${availPercent}%` }} />
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2">
        <Link to={`/team/${team.id}`} className="flex-1 btn-secondary text-sm text-center py-2">
          {t('viewTeam')}
        </Link>
        {showHireButton && onHire && (
          <button onClick={() => onHire(team)} className="flex-1 btn-primary text-sm py-2">
            {t('hireTeam')}
          </button>
        )}
      </div>
    </motion.div>
  );
}