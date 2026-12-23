import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import api from '../../utils/api';
import useLanguageStore from '../../store/languageStore';
import { formatCurrency } from '../../utils/helpers';

const stats = [
  { key: 'villagesCovered', value: '240+', icon: '🏘️' },
  { key: 'workersRegistered', value: '12,000+', icon: '👷' },
  { key: 'jobsCompleted', value: '50,000+', icon: '✅' },
  { key: 'farmersServed', value: '4,500+', icon: '👨‍🌾' },
];

const features = [
  { icon: '📱', titleKey: 'featureOneClickAvailabilityTitle', descKey: 'featureOneClickAvailabilityDesc' },
  { icon: '🚨', titleKey: 'featureEmergencyHiringTitle', descKey: 'featureEmergencyHiringDesc' },
  { icon: '👥', titleKey: 'featureTeamHiringTitle', descKey: 'featureTeamHiringDesc' },
  { icon: '🌾', titleKey: 'featureCropLaborPlanningTitle', descKey: 'featureCropLaborPlanningDesc' },
];

const skills = [
  { key: 'sugarcane_cutting', titleKey: 'skillSugarcaneCuttingTitle', icon: '🌿' },
  { key: 'paddy_planting', titleKey: 'skillPaddyPlantingTitle', icon: '🌾' },
  { key: 'harvesting', titleKey: 'skillHarvestingTitle', icon: '🌻' },
  { key: 'irrigation', titleKey: 'skillIrrigationTitle', icon: '💧' },
  { key: 'spraying', titleKey: 'skillSprayingTitle', icon: '🧪' },
  { key: 'animal_care', titleKey: 'skillAnimalCareTitle', icon: '🐄' },
];

export default function Home() {
  const { t } = useLanguageStore();
  const [availStats, setAvailStats] = useState(null);

  useEffect(() => {
    api.get('/workers/availability/stats').then(r => setAvailStats(r.data.stats)).catch(() => {});
  }, []);

  const getStatCount = (status) => {
    if (!availStats) return 0;
    return availStats.find(s => s.availability_status === status)?.count || 0;
  };

  return (
    <div className="overflow-hidden">
      {/* Hero */}
      <section className="gradient-hero text-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 w-96 h-96 bg-white rounded-full -translate-x-48 -translate-y-48" />
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-white rounded-full translate-x-48 translate-y-48" />
        </div>
        <div className="page-container py-20 relative">
          <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 bg-white/15 rounded-full px-4 py-2 text-sm mb-6">
              🌾 {t('heroBadge')}
            </div>
            <h1 className="text-4xl md:text-6xl font-black mb-4 leading-tight">
              {t('heroTitleLine1')}<br />
              <span className="text-harvest-300">{t('heroTitleLine2')}</span>
            </h1>
            <p className="text-xl text-green-100 mb-3">{t('heroSubtitle')}</p>
            <p className="text-base text-green-200 mb-10 max-w-xl mx-auto">
              {t('heroDescription')}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/register" className="bg-white text-primary-700 font-bold px-8 py-4 rounded-2xl text-lg hover:bg-green-50 transition-all shadow-lg hover:shadow-xl active:scale-95">
                🌾 {t('joinAsFarmer')}
              </Link>
              <Link to="/register" className="bg-white/15 border-2 border-white/30 text-white font-bold px-8 py-4 rounded-2xl text-lg hover:bg-white/25 transition-all active:scale-95">
                👷 {t('joinAsWorker')}
              </Link>
            </div>
          </motion.div>

          {/* Live availability ticker */}
          {availStats && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-3 max-w-2xl mx-auto">
              {[
                { status: 'available_today', label: t('availableToday'), color: 'bg-green-500', count: getStatCount('available_today') },
                { status: 'available_tomorrow', label: t('availableTomorrow'), color: 'bg-yellow-400', count: getStatCount('available_tomorrow') },
                { status: 'busy', label: t('busy'), color: 'bg-red-400', count: getStatCount('busy') },
                { status: 'out_of_village', label: t('outOfVillage'), color: 'bg-gray-400', count: getStatCount('out_of_village') },
              ].map(item => (
                <div key={item.status} className="glass rounded-2xl p-3 text-center">
                  <div className={`w-3 h-3 rounded-full ${item.color} mx-auto mb-1 animate-pulse`} />
                  <p className="text-2xl font-black text-white">{item.count}</p>
                  <p className="text-xs text-green-100">{item.label}</p>
                </div>
              ))}
            </motion.div>
          )}
        </div>
      </section>

      {/* Stats */}
      <section className="bg-white py-12 border-b border-gray-100">
        <div className="page-container">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {stats.map((s, i) => (
              <motion.div key={s.key} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} viewport={{ once: true }} className="text-center">
                <div className="text-4xl mb-2">{s.icon}</div>
                <div className="text-3xl font-black text-primary-600">{s.value}</div>
                <div className="text-sm text-gray-500 font-medium">{t(s.key)}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Skill Categories */}
      <section className="py-16 bg-gray-50">
        <div className="page-container">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-black text-gray-900">{t('skillCategoriesTitle')}</h2>
            <p className="text-gray-500 mt-2">{t('skillCategoriesSubtitle')}</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {skills.map((s, i) => (
              <motion.div key={s.key} initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.05 }} viewport={{ once: true }}
                whileHover={{ y: -4 }}
                className="card text-center cursor-pointer hover:border-primary-200 hover:shadow-md transition-all"
              >
                <div className="text-3xl mb-2">{s.icon}</div>
                <p className="font-bold text-gray-900 text-sm">{t(s.titleKey)}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 bg-white">
        <div className="page-container">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-black text-gray-900">{t('whyGramRozgarTitle')}</h2>
            <p className="text-gray-500 mt-2">{t('whyGramRozgarSubtitle')}</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <motion.div key={f.titleKey} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} viewport={{ once: true }}
                className="card hover:shadow-md transition-all border-l-4 border-l-primary-400"
              >
                <div className="text-3xl mb-3">{f.icon}</div>
                <h3 className="font-bold text-gray-900 mb-1">{t(f.titleKey)}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{t(f.descKey)}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 gradient-hero text-white">
        <div className="page-container text-center">
          <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}>
            <h2 className="text-3xl md:text-4xl font-black mb-4">{t('ctaTitle')}</h2>
            <p className="text-green-100 text-lg mb-8 max-w-xl mx-auto">{t('ctaDesc')}</p>
            <Link to="/register" className="bg-white text-primary-700 font-black px-10 py-4 rounded-2xl text-lg inline-block hover:bg-green-50 transition-all shadow-lg">
              {t('getStarted')} →
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
