import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../utils/api';
import useAuthStore from '../../store/authStore';
import useLanguageStore from '../../store/languageStore';
import Spinner from '../../components/ui/Spinner';
import { CROP_TYPES, MAHARASHTRA_DISTRICTS, getDistrictText } from '../../utils/helpers';

export default function FarmerProfile() {
  const { user, updateProfile } = useAuthStore();
  const { t } = useLanguageStore();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [userForm, setUserForm] = useState({ name: '', village: '', district: '' });
  const [farmForm, setFarmForm] = useState({ farm_size_acres: '', land_location: '', crops: [] });

  useEffect(() => {
    api.get('/auth/me')
      .then(r => {
        const u = r.data.user || user || {};
        const p = r.data.profile || {};
        setUserForm({ name: u.name || '', village: u.village || '', district: u.district || '' });
        let parsedCrops = [];
        try {
          parsedCrops = Array.isArray(p.crops) ? p.crops : JSON.parse(p.crops || '[]');
        } catch {
          parsedCrops = [];
        }
        setFarmForm({
          farm_size_acres: p.farm_size_acres || '',
          land_location: p.land_location || '',
          crops: parsedCrops,
        });
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [user]);

  const toggleCrop = (crop) => {
    setFarmForm(f => ({
      ...f,
      crops: f.crops.includes(crop) ? f.crops.filter(c => c !== crop) : [...f.crops, crop],
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await Promise.all([
        updateProfile(userForm),
        api.put('/farmers/profile', farmForm),
      ]);
      toast.success(`${t('profileUpdated')}! ✅`);
    } catch {
      toast.error(t('failedToUpdateProfile'));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="flex justify-center py-20"><Spinner size="lg" /></div>;

  return (
    <div className="page-container py-6">
      <div className="max-w-xl mx-auto">
        <h1 className="text-2xl font-black text-gray-900 mb-6">👤 {t('myProfile')}</h1>

        <form onSubmit={handleSave} className="space-y-5">
          <div className="card space-y-4">
            <h3 className="font-bold text-gray-900 pb-2 border-b">{t('personalInformation')}</h3>
            <div>
              <label className="label">{t('name')}</label>
              <input className="input" value={userForm.name} onChange={e => setUserForm(f => ({ ...f, name: e.target.value }))} required />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">{t('village')}</label>
                <input className="input" value={userForm.village} onChange={e => setUserForm(f => ({ ...f, village: e.target.value }))} />
              </div>
              <div>
                <label className="label">{t('district')}</label>
                <select className="input" value={userForm.district} onChange={e => setUserForm(f => ({ ...f, district: e.target.value }))}>
                  <option value="">{t('selectDistrict')}</option>
                  {MAHARASHTRA_DISTRICTS.map(d => <option key={d} value={d}>{getDistrictText(d, t)}</option>)}
                </select>
              </div>
            </div>
          </div>

          <div className="card space-y-4">
            <h3 className="font-bold text-gray-900 pb-2 border-b">{t('farmDetails')}</h3>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">{t('farmSizeAcres')}</label>
                <input className="input" type="number" step="0.5" min="0" value={farmForm.farm_size_acres} onChange={e => setFarmForm(f => ({ ...f, farm_size_acres: e.target.value }))} />
              </div>
              <div>
                <label className="label">{t('landLocation')}</label>
                <input className="input" value={farmForm.land_location} onChange={e => setFarmForm(f => ({ ...f, land_location: e.target.value }))} />
              </div>
            </div>
            <div>
              <label className="label">{t('cropType')}</label>
              <div className="flex flex-wrap gap-2">
                {CROP_TYPES.map(c => (
                  <button
                    key={c.value}
                    type="button"
                    onClick={() => toggleCrop(c.value)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${farmForm.crops.includes(c.value) ? 'bg-primary-50 border-primary-500 text-primary-700' : 'bg-gray-50 border-gray-200 text-gray-600'}`}
                  >
                    {t(c.value) !== c.value ? t(c.value) : c.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button type="submit" disabled={saving} className="btn-primary w-full py-4 text-base">
            {saving ? t('saving') : `💾 ${t('saveProfile')}`}
          </button>
        </form>
      </div>
    </div>
  );
}
