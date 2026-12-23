import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import AvailabilityBadge from './AvailabilityBadge';
import DynamicText from './DynamicText';
import { formatCurrency, getSkillText, getDistrictText } from '../../utils/helpers';
import useLanguageStore from '../../store/languageStore';

export default function WorkerCard({ worker, onHire, showHireButton = false }) {
  const { t } = useLanguageStore();
  const skillText = getSkillText(worker.skill_category, t);
  const districtText = getDistrictText(worker.district, t);

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} whileHover={{ y: -2 }} className="card hover:shadow-md transition-all duration-200">
      <div className="flex items-start gap-3">
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white text-xl font-bold flex-shrink-0 shadow-sm">
          {worker.profile_photo
            ? <img src={worker.profile_photo} alt={worker.name} className="w-full h-full object-cover rounded-2xl" />
            : worker.name?.[0]?.toUpperCase()}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="font-bold text-gray-900 text-base truncate"><DynamicText text={worker.name} /></h3>
              <p className="text-sm text-gray-500">📍 <DynamicText text={worker.village} />{districtText ? `, ${districtText}` : ''}</p>
            </div>
            <AvailabilityBadge status={worker.availability_status} size="sm" />
          </div>

          <div className="mt-2 flex flex-wrap gap-2 items-center">
            <span className="badge bg-primary-50 text-primary-700 border border-primary-200">{skillText}</span>
            {worker.experience_years > 0 && (
              <span className="text-xs text-gray-500">⏱ {worker.experience_years}{t('expShort')}</span>
            )}
          </div>

          <div className="mt-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <p className="text-lg font-bold text-primary-600">
                {formatCurrency(worker.daily_wage)}
                <span className="text-xs font-normal text-gray-400">{t('per_day')}</span>
              </p>
              {worker.avg_rating > 0 && (
                <div className="flex items-center gap-1">
                  <span className="text-yellow-400 text-sm">★</span>
                  <span className="text-sm font-semibold text-gray-700">{Number(worker.avg_rating).toFixed(1)}</span>
                  <span className="text-xs text-gray-400">({worker.total_ratings})</span>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2">
              <Link to={`/worker/${worker.id}`} className="text-xs text-primary-600 font-medium hover:underline">{t('view')}</Link>
              {showHireButton && onHire && (
                <button onClick={() => onHire(worker)} className="btn-primary text-xs py-1.5 px-3">{t('hire')}</button>
              )}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}