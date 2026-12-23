import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import useAuthStore from '../../store/authStore';
import useLanguageStore from '../../store/languageStore';
import { ROLES, LANGUAGES, MAHARASHTRA_DISTRICTS, getDistrictText } from '../../utils/helpers';
import Spinner from '../../components/ui/Spinner';

const ROLE_KEY_MAP = { farmer: 'farmer', worker: 'worker', team_leader: 'teamLeader' };

export default function Register() {
  const [form, setForm] = useState({ name: '', phone: '', password: '', role: 'worker', village: '', district: 'Solapur', language: 'mr' });
  const [step, setStep] = useState(1);
  const { register, loading } = useAuthStore();
  const { t } = useLanguageStore();
  const navigate = useNavigate();
  const roleRoutes = { farmer: '/farmer/dashboard', worker: '/worker/dashboard', team_leader: '/team/dashboard',  admin: '/admin' };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const { user } = await register(form);
      toast.success(t('registerSuccess'));
      navigate(roleRoutes[user.role] || '/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || t('registerFailed'));
    }
  };

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-earth-50 flex items-center justify-center px-4 py-12">
      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
        <div className="text-center mb-6">
          <div className="w-16 h-16 gradient-green rounded-2xl flex items-center justify-center text-white text-3xl font-bold mx-auto mb-3 shadow-lg">ग्र</div>
          <h1 className="text-2xl font-bold text-gray-900">{t('createAccount')}</h1>
          <p className="text-gray-500 text-sm mt-1">{t('joinPlatform')}</p>
        </div>

        <div className="card shadow-xl">
          <form autoComplete="off" onSubmit={handleSubmit} className="space-y-4">
            {/* Step indicator */}
            <div className="flex gap-2 mb-2">
              {[1, 2].map(s => (
                <div key={s} className={`h-1.5 flex-1 rounded-full transition-colors ${step >= s ? 'bg-primary-500' : 'bg-gray-200'}`} />
              ))}
            </div>

            {step === 1 && (
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
                <div>
                  <label className="label">{t('name')} *</label>
                  <input type="text" className="input" name="full_name" autoComplete="name" placeholder="Ramesh Patil" value={form.name} onChange={e => set('name', e.target.value)} required />
                </div>
                <div>
                  <label className="label">{t('phone')} *</label>
                  <input type="tel" className="input" name="phone" autoComplete="tel" placeholder="9876543210" maxLength={10} value={form.phone} onChange={e => set('phone', e.target.value)} required />
                </div>
                <div>
                  <label className="label">{t('password')} *</label>
                  <input type="password" className="input" name="password" autoComplete="new-password" placeholder={t('minCharacters')} value={form.password} onChange={e => set('password', e.target.value)} required minLength={6} />
                </div>
                <div>
                  <label className="label">{t('iamA')} *</label>
                  <div className="grid grid-cols-2 gap-2">
                    {ROLES.map(r => (
                      <button type="button" key={r.value}
                        onClick={() => set('role', r.value)}
                        className={`p-3 rounded-xl border-2 text-sm font-medium transition-all ${form.role === r.value ? 'border-primary-500 bg-primary-50 text-primary-700' : 'border-gray-200 text-gray-600 hover:border-gray-300'}`}
                      >
                        {t(ROLE_KEY_MAP[r.value] || r.value)}
                      </button>
                    ))}
                  </div>
                </div>
                <button type="button" onClick={() => setStep(2)} disabled={!form.name || !form.phone || !form.password} className="btn-primary w-full py-3">
                  {t('next')} →
                </button>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
                <div>
                  <label className="label">{t('village')} *</label>
                  <input type="text" className="input" placeholder="Pandharpur" value={form.village} onChange={e => set('village', e.target.value)} required />
                </div>
                <div>
                  <label className="label">{t('district')} *</label>
                  <select className="input" value={form.district} onChange={e => set('district', e.target.value)}>
                    {MAHARASHTRA_DISTRICTS.map(d => <option key={d} value={d}>{getDistrictText(d, t)}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">{t('language')}</label>
                  <div className="flex gap-2">
                    {LANGUAGES.map(l => (
                      <button type="button" key={l.value} onClick={() => set('language', l.value)}
                        className={`flex-1 py-2.5 rounded-xl border-2 text-sm font-medium transition-all ${form.language === l.value ? 'border-primary-500 bg-primary-50 text-primary-700' : 'border-gray-200 text-gray-600'}`}
                      >
                        {l.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex gap-2">
                  <button type="button" onClick={() => setStep(1)} className="btn-secondary flex-1 py-3">← {t('back')}</button>
                  <button type="submit" disabled={loading || !form.village} className="btn-primary flex-1 py-3 flex items-center justify-center gap-2">
                    {loading ? <><Spinner size="sm" /> {t('registering')}</> : `${t('registerButton')} 🌾`}
                  </button>
                </div>
              </motion.div>
            )}
          </form>

          <div className="mt-4 pt-4 border-t border-gray-100 text-center">
            <p className="text-gray-600 text-sm">{t('alreadyHaveAccount')} <Link to="/login" className="text-primary-600 font-semibold hover:underline">{t('login')}</Link></p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
