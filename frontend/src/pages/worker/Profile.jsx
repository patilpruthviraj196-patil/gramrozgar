import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../utils/api';
import useAuthStore from '../../store/authStore';
import useLanguageStore from '../../store/languageStore';
import Spinner from '../../components/ui/Spinner';
import { SKILL_CATEGORIES, formatCurrency, getSkillText } from '../../utils/helpers';

export default function WorkerProfile() {
  const { user, updateProfile } = useAuthStore();
  const { t } = useLanguageStore();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({});
  const [userForm, setUserForm] = useState({});

  const tr = (val, fb = val) => (val && t(val) !== val ? t(val) : fb);

  useEffect(() => {
    api.get('/auth/me')
      .then(r => {
        const p = r.data.profile || {};
        setProfile(r.data.profile);
        setForm({
          age: p.age || '', gender: p.gender || 'male', experience_years: p.experience_years || 0,
          skill_category: p.skill_category || 'general', daily_wage: p.daily_wage || '',
          bio: p.bio || '', languages_spoken: p.languages_spoken || [],
        });
        setUserForm({ name: user?.name || '', village: user?.village || '', district: user?.district || '' });
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [user]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await Promise.all([api.put('/workers/profile', form), updateProfile(userForm)]);
      toast.success(`${t('profileUpdated')}! ✅`);
    } catch {
      toast.error(t('failedToUpdateProfile'));
    } finally {
      setSaving(false);
    }
  };

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const setU = (k, v) => setUserForm(f => ({ ...f, [k]: v }));

  if (loading) return <div className="flex justify-center py-20"><Spinner size="lg" /></div>;

  return (
    <div className="page-container py-6">
      <div className="max-w-xl mx-auto">
        <h1 className="text-2xl font-black text-gray-900 mb-6">👤 {t('myProfile')}</h1>

        <form onSubmit={handleSave} className="space-y-5">
          <div className="card">
            <h3 className="font-bold text-gray-900 mb-4 pb-2 border-b">{t('personalInformation')}</h3>
            <div className="space-y-4">
              <div>
                <label className="label">{t('name')}</label>
                <input className="input" value={userForm.name} onChange={e => setU('name', e.target.value)} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">{t('village')}</label>
                  <input className="input" value={userForm.village} onChange={e => setU('village', e.target.value)} />
                </div>
                <div>
                  <label className="label">{t('district')}</label>
                  <input className="input" value={userForm.district} onChange={e => setU('district', e.target.value)} />
                </div>
              </div>
            </div>
          </div>

          <div className="card">
            <h3 className="font-bold text-gray-900 mb-4 pb-2 border-b">{t('workDetails')}</h3>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">{t('age')}</label>
                  <input className="input" type="number" min={15} max={75} value={form.age} onChange={e => set('age', e.target.value)} />
                </div>
                <div>
                  <label className="label">{t('gender')}</label>
                  <select className="input" value={form.gender} onChange={e => set('gender', e.target.value)}>
                    <option value="male">{t('male')}</option>
                    <option value="female">{t('female')}</option>
                    <option value="other">{t('other')}</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="label">{t('primarySkill')}</label>
                <select className="input" value={form.skill_category} onChange={e => set('skill_category', e.target.value)}>
                  {SKILL_CATEGORIES.map(s => <option key={s.value} value={s.value}>{getSkillText(s.value, t)}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">{t('experienceYears')}</label>
                  <input className="input" type="number" min={0} max={50} value={form.experience_years} onChange={e => set('experience_years', e.target.value)} />
                </div>
                <div>
                  <label className="label">{t('dailyWage')} (₹)</label>
                  <input className="input" type="number" placeholder="500" value={form.daily_wage} onChange={e => set('daily_wage', e.target.value)} />
                </div>
              </div>
              <div>
                <label className="label">{t('bioAboutMe')}</label>
                <textarea className="input" rows={3} placeholder={t('bioPlaceholder')} value={form.bio} onChange={e => set('bio', e.target.value)} />
              </div>
            </div>
          </div>

          {profile && (
            <div className="card bg-primary-50 border-primary-100">
              <h3 className="font-bold text-primary-800 mb-3">{t('yourPerformanceStats')}</h3>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="text-xs text-gray-500">{t('totalJobsCompleted')}</p>
                  <p className="font-black text-primary-600 text-xl">{profile.total_jobs_completed}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">{t('avgRating')}</p>
                  <p className="font-black text-yellow-500 text-xl">{profile.avg_rating > 0 ? Number(profile.avg_rating).toFixed(1) : t('noRatings')} ★</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">{t('reliabilityScore')}</p>
                  <p className="font-black text-green-600 text-xl">{Number(profile.reliability_score || 100).toFixed(0)}%</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">{t('dailyWage')}</p>
                  <p className="font-black text-earth-600 text-xl">{formatCurrency(profile.daily_wage)}</p>
                </div>
              </div>
            </div>
          )}

          <button type="submit" disabled={saving} className="btn-primary w-full py-4 text-base">
            {saving ? t('saving') : `💾 ${t('saveProfile')}`}
          </button>
        </form>
      </div>
    </div>
  );
}