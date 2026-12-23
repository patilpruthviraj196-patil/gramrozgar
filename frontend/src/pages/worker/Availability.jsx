import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import api from '../../utils/api';
import Spinner from '../../components/ui/Spinner';
import DynamicText from '../../components/ui/DynamicText';
import useLanguageStore from '../../store/languageStore';
import { AVAILABILITY_STATUSES, getAvailabilityColor } from '../../utils/helpers';

const AVAIL_META = {
  available_today: ['availableToday', 'availDescToday'],
  available_tomorrow: ['availableTomorrow', 'availDescTomorrow'],
  busy: ['busy', 'availDescBusy'],
  out_of_village: ['outOfVillage', 'availDescOut'],
};

const LOCALE_MAP = { mr: 'mr-IN', hi: 'hi-IN', en: 'en-IN' };

export default function WorkerAvailability() {
  const { language, t } = useLanguageStore();
  const [profile, setProfile] = useState(null);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [note, setNote] = useState('');

  useEffect(() => {
    Promise.all([api.get('/auth/me'), api.get('/workers/my/availability-log')])
      .then(([meRes, logsRes]) => {
        setProfile(meRes.data.profile);
        setLogs(logsRes.data.logs || []);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const updateStatus = async (status) => {
    setUpdating(true);
    try {
      await api.put('/workers/availability', { status, note });
      setProfile(p => ({ ...p, availability_status: status, availability_note: note }));
      toast.success(`${t('availabilityUpdated')}! ✅`);
      const logsRes = await api.get('/workers/my/availability-log');
      setLogs(logsRes.data.logs || []);
    } catch {
      toast.error(t('failedToUpdateAvail'));
    } finally {
      setUpdating(false);
    }
  };

  if (loading) return <div className="flex justify-center py-20"><Spinner size="lg" /></div>;

  const currentColors = profile ? getAvailabilityColor(profile.availability_status) : {};
  const currentLabelKey = AVAIL_META[profile?.availability_status]?.[0];

  return (
    <div className="page-container py-6">
      <div className="max-w-xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-2xl font-black text-gray-900 mb-2">📍 {t('updateAvailability')}</h1>
          <p className="text-gray-500 mb-6">{t('letFarmersKnowAvail')}</p>

          {profile && (
            <div className={`mb-6 p-5 rounded-2xl border-2 ${currentColors.bg} ${currentColors.border}`}>
              <p className="text-sm font-medium text-gray-500 mb-1">{t('currentStatus')}</p>
              <div className="flex items-center gap-3">
                <motion.div
                  animate={profile.availability_status === 'available_today' ? { scale: [1, 1.2, 1] } : {}}
                  transition={{ repeat: Infinity, duration: 1.5 }}
                  className={`w-5 h-5 rounded-full ${currentColors.dot} shadow-lg`}
                />
                <p className="text-2xl font-black text-gray-900">
                  {currentLabelKey ? t(currentLabelKey) : profile.availability_status}
                </p>
              </div>
              {profile.availability_note && (
                <p className="mt-2 text-sm text-gray-600 italic">"<DynamicText text={profile.availability_note} />"</p>
              )}
            </div>
          )}

          <div className="space-y-3 mb-5">
            {AVAILABILITY_STATUSES.map(s => {
              const colors = getAvailabilityColor(s.value);
              const isActive = profile?.availability_status === s.value;
              const [labelKey, descKey] = AVAIL_META[s.value] || [];
              return (
                <motion.button
                  key={s.value}
                  whileHover={{ x: 4 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => updateStatus(s.value)}
                  disabled={updating}
                  className={`w-full flex items-center gap-4 p-4 rounded-2xl border-2 transition-all font-semibold ${isActive ? `${colors.bg} ${colors.border} ${colors.text}` : 'bg-white border-gray-200 text-gray-700 hover:border-gray-300'}`}
                >
                  <div className={`w-5 h-5 rounded-full ${colors.dot} ${isActive ? 'shadow-md' : ''} flex-shrink-0`} />
                  <div className="text-left">
                    <p className="font-bold">{labelKey ? t(labelKey) : s.label}</p>
                    {descKey && <p className="text-xs opacity-70">{t(descKey)}</p>}
                  </div>
                  {isActive && <span className="ml-auto text-lg">✅</span>}
                </motion.button>
              );
            })}
          </div>

          <div className="mb-6">
            <label className="label">{t('addNoteOptional')}</label>
            <input className="input" placeholder={t('notePlaceholder')} value={note} onChange={e => setNote(e.target.value)} />
          </div>

          <div className="bg-primary-50 rounded-2xl p-4 mb-6">
            <p className="text-primary-700 font-semibold text-sm mb-1">🎤 {t('voiceUpdateSoon')}</p>
            <p className="text-primary-600 text-xs">{t('voiceUpdateHint')}</p>
          </div>

          {logs.length > 0 && (
            <div>
              <h3 className="font-bold text-gray-900 mb-3">{t('recentUpdates')}</h3>
              <div className="space-y-2">
                {logs.slice(0, 10).map(l => {
                  const colors = getAvailabilityColor(l.status);
                  const logKey = AVAIL_META[l.status]?.[0];
                  return (
                    <div key={l.id} className={`flex items-center gap-3 p-3 rounded-xl ${colors.bg}`}>
                      <div className={`w-3 h-3 rounded-full ${colors.dot}`} />
                      <div className="flex-1">
                        <p className={`text-sm font-medium ${colors.text}`}>{logKey ? t(logKey) : l.status}</p>
                        {l.note && <p className="text-xs text-gray-500"><DynamicText text={l.note} /></p>}
                      </div>
                      <span className="text-xs text-gray-400">
                        {new Date(l.logged_at).toLocaleDateString(LOCALE_MAP[language] || 'en-IN', { day: '2-digit', month: 'short' })}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}