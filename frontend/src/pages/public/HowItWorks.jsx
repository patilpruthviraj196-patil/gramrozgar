import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import useLanguageStore from '../../store/languageStore';

const steps = {
  farmer: [
    { step: 1, icon: '📝', titleKey: 'farmerStep1Title', descKey: 'farmerStep1Desc' },
    { step: 2, icon: '🔍', titleKey: 'farmerStep2Title', descKey: 'farmerStep2Desc' },
    { step: 3, icon: '📞', titleKey: 'farmerStep3Title', descKey: 'farmerStep3Desc' },
    { step: 4, icon: '✅', titleKey: 'farmerStep4Title', descKey: 'farmerStep4Desc' },
  ],
  worker: [
    { step: 1, icon: '📝', titleKey: 'workerStep1Title', descKey: 'workerStep1Desc' },
    { step: 2, icon: '🟢', titleKey: 'workerStep2Title', descKey: 'workerStep2Desc' },
    { step: 3, icon: '📩', titleKey: 'workerStep3Title', descKey: 'workerStep3Desc' },
    { step: 4, icon: '💰', titleKey: 'workerStep4Title', descKey: 'workerStep4Desc' },
  ],
};

export default function HowItWorks() {
  const { t } = useLanguageStore();

  return (
    <div className="page-container py-12">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-black text-gray-900 mb-3">{t('howItWorksTitle')}</h1>
        <p className="text-gray-500 text-lg">{t('howItWorksSubtitle')}</p>
      </div>

      {Object.entries(steps).map(([role, roleSteps]) => (
        <motion.div key={role} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
            {role === 'farmer' ? `👨‍🌾 ${t('forFarmers')}` : `👷 ${t('forWorkers')}`}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {roleSteps.map((s, i) => (
              <div key={s.step} className="relative">
                {i < roleSteps.length - 1 && (
                  <div className="hidden lg:block absolute top-8 left-full w-full h-0.5 bg-primary-200 z-0" style={{ width: 'calc(100% - 2rem)' }} />
                )}
                <div className="card text-center relative z-10">
                  <div className="w-12 h-12 bg-primary-600 text-white rounded-2xl flex items-center justify-center text-2xl mx-auto mb-3 shadow">{s.icon}</div>
                  <div className="text-xs font-bold text-primary-500 mb-1">{t('stepLabel')} {s.step}</div>
                  <h3 className="font-bold text-gray-900 mb-1">{t(s.titleKey)}</h3>
                  <p className="text-sm text-gray-500">{t(s.descKey)}</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      ))}

      <div className="bg-primary-50 rounded-2xl p-8 text-center">
        <h3 className="text-2xl font-bold text-gray-900 mb-3">🚨 {t('emergencyHiringTitle')}</h3>
        <p className="text-gray-600 mb-6 max-w-xl mx-auto">{t('emergencyHiringDesc')}</p>
        <Link to="/register" className="btn-primary text-base px-8 py-3">{t('getStarted')} →</Link>
      </div>
    </div>
  );
}