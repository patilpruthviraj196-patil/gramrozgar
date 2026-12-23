import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import useLanguageStore from '../../store/languageStore';

const audienceCards = [
  { icon: '👨‍🌾', titleKey: 'serveFarmersTitle', descKey: 'serveFarmersDesc' },
  { icon: '👷', titleKey: 'serveWorkersTitle', descKey: 'serveWorkersDesc' },
  { icon: '👥', titleKey: 'serveTeamLeadersTitle', descKey: 'serveTeamLeadersDesc' },
];

export default function About() {
  const { t } = useLanguageStore();

  return (
    <div className="page-container py-12">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-black text-gray-900 mb-3">{t('aboutTitle')}</h1>
            <p className="text-xl text-gray-500">{t('aboutSubtitle')}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
            <div className="card border-l-4 border-primary-400">
              <h2 className="text-xl font-bold text-gray-900 mb-3">🎯 {t('ourMission')}</h2>
              <p className="text-gray-600 leading-relaxed">{t('ourMissionText')}</p>
            </div>
            <div className="card border-l-4 border-earth-400">
              <h2 className="text-xl font-bold text-gray-900 mb-3">🌾 {t('theProblem')}</h2>
              <p className="text-gray-600 leading-relaxed">{t('theProblemText')}</p>
            </div>
          </div>

          <div className="card mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">{t('whoWeServe')}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {audienceCards.map((item) => (
                <div key={item.titleKey} className="text-center p-4 bg-gray-50 rounded-2xl">
                  <div className="text-4xl mb-2">{item.icon}</div>
                  <h3 className="font-bold text-gray-900">{t(item.titleKey)}</h3>
                  <p className="text-sm text-gray-500 mt-1">{t(item.descKey)}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="text-center">
            <Link to="/register" className="btn-primary text-base px-8 py-3">{t('joinToday')} →</Link>
          </div>
        </div>
      </motion.div>
    </div>
  );
}