import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import api from '../../utils/api';
import { SKILL_CATEGORIES, CROP_TYPES, SEASONS, MAHARASHTRA_DISTRICTS, getSkillText, getDistrictText } from '../../utils/helpers';
import useAuthStore from '../../store/authStore';
import useLanguageStore from '../../store/languageStore';

const LOCALE_MAP = { mr: 'mr-IN', hi: 'hi-IN', en: 'en-IN' };

export default function PostJob() {
  const { user } = useAuthStore();
  const { language, t } = useLanguageStore();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [dateFocused, setDateFocused] = useState(false);
  const [form, setForm] = useState({
    title: '', work_type: '', description: '', village: user?.village || '', district: user?.district || '',
    workers_needed: 1, wage_per_day: '', work_date: '', work_time: '06:00', duration_days: 1,
    is_emergency: false, crop_type: '', season: 'kharif', requires_team: false,
  });

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const tr = (val, fb = val) => {
    const key = val?.toLowerCase().trim();
    return key && t(key) !== key ? t(key) : fb;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/jobs', form);
      toast.success(`${t('jobPosted')}! 🌾`);
      navigate('/farmer/bookings');
    } catch (err) {
      toast.error(err.response?.data?.message || t('failedToPostJob'));
    } finally {
      setLoading(false);
    }
  };

  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="page-container py-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-2xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-black text-gray-900">📝 {t('postAJob')}</h1>
          <p className="text-gray-500">{t('fillDetailsToFindWorkers')}</p>
        </div>

        <div
          onClick={() => set('is_emergency', !form.is_emergency)}
          className={`mb-5 p-4 rounded-2xl border-2 cursor-pointer transition-all ${form.is_emergency ? 'border-red-400 bg-red-50' : 'border-gray-200 hover:border-red-200'}`}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-3xl">{form.is_emergency ? '🚨' : '⚡'}</span>
              <div>
                <p className="font-bold text-gray-900">{form.is_emergency ? t('emergencyJobUpper') : t('markAsEmergency')}</p>
                <p className="text-sm text-gray-500">{t('sendsInstantAlerts')}</p>
              </div>
            </div>
            <div className={`w-12 h-6 rounded-full transition-colors ${form.is_emergency ? 'bg-red-500' : 'bg-gray-200'}`}>
              <div className={`w-6 h-6 bg-white rounded-full shadow transform transition-transform ${form.is_emergency ? 'translate-x-6' : 'translate-x-0'}`} />
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="card space-y-5">
          <div>
            <label className="label">{t('jobTitle')} *</label>
            <input className="input" placeholder={t('jobTitlePlaceholder')} value={form.title} onChange={e => set('title', e.target.value)} required />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">{t('workType')} *</label>
              <select className="input" value={form.work_type} onChange={e => set('work_type', e.target.value)} required>
                <option value="">{t('selectWorkType')}</option>
                {SKILL_CATEGORIES.map(s => <option key={s.value} value={s.value}>{getSkillText(s.value, t)}</option>)}
              </select>
            </div>
            <div>
              <label className="label">{t('cropType')}</label>
              <select className="input" value={form.crop_type} onChange={e => set('crop_type', e.target.value)}>
                <option value="">{t('selectCropOptional')}</option>
                {CROP_TYPES.map(c => <option key={c.value} value={c.value}>{tr(c.value, c.label)}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="label">{t('description')}</label>
            <textarea className="input" rows={3} placeholder={t('jobDescriptionPlaceholder')} value={form.description} onChange={e => set('description', e.target.value)} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">{t('village')} *</label>
              <input className="input" placeholder={t('pandharpurPlaceholder')} value={form.village} onChange={e => set('village', e.target.value)} required />
            </div>
            <div>
              <label className="label">{t('district')}</label>
              <select className="input" value={form.district} onChange={e => set('district', e.target.value)}>
                <option value="">{t('selectDistrict')}</option>
                {MAHARASHTRA_DISTRICTS.map(d => <option key={d} value={d}>{getDistrictText(d, t)}</option>)}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">{t('workersNeeded')} *</label>
              <input className="input" type="number" min={1} max={500} value={form.workers_needed} onChange={e => set('workers_needed', e.target.value)} required />
            </div>
            <div>
              <label className="label">{t('wagePerDay')} (₹) *</label>
              <input className="input" type="number" placeholder="500" value={form.wage_per_day} onChange={e => set('wage_per_day', e.target.value)} required />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">{t('workDate')} *</label>
              <input
                className="input"
                type={dateFocused || form.work_date ? 'date' : 'text'}
                lang={language}
                placeholder={t('selectDatePlaceholder')}
                min={today}
                value={form.work_date}
                onFocus={() => setDateFocused(true)}
                onBlur={() => setDateFocused(false)}
                onChange={e => set('work_date', e.target.value)}
                required
              />
              {form.work_date && (
                <p className="text-xs text-primary-600 mt-1">
                  📅 {new Date(`${form.work_date}T00:00:00`).toLocaleDateString(LOCALE_MAP[language] || 'en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
                </p>
              )}
            </div>
            <div>
              <label className="label">{t('durationDays')}</label>
              <input className="input" type="number" min={1} max={30} value={form.duration_days} onChange={e => set('duration_days', e.target.value)} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">{t('startTime')}</label>
              <input className="input" type="time" value={form.work_time} onChange={e => set('work_time', e.target.value)} />
            </div>
            <div>
              <label className="label">{t('season')}</label>
              <select className="input" value={form.season} onChange={e => set('season', e.target.value)}>
                {SEASONS.map(s => <option key={s.value} value={s.value}>{tr(s.value, s.label)}</option>)}
              </select>
            </div>
          </div>

          <label className="flex items-center gap-3 cursor-pointer">
            <input type="checkbox" checked={form.requires_team} onChange={e => set('requires_team', e.target.checked)} className="w-5 h-5 rounded accent-primary-600" />
            <div>
              <p className="font-medium text-gray-900">{t('lookingForATeam')}</p>
              <p className="text-xs text-gray-500">{t('checkIfHireEntireTeam')}</p>
            </div>
          </label>

          <button type="submit" disabled={loading} className={`btn-primary w-full py-4 text-base ${form.is_emergency ? 'bg-red-600 hover:bg-red-700' : ''}`}>
            {loading ? t('posting') : form.is_emergency ? `🚨 ${t('postEmergencyJob')}` : `📝 ${t('postJob')}`}
          </button>
        </form>
      </motion.div>
    </div>
  );
}