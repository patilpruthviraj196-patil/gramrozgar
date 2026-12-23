import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import useAuthStore from '../../store/authStore';
import useLanguageStore from '../../store/languageStore';
import Spinner from '../../components/ui/Spinner';
import api from '../../utils/api';

export default function Login() {
  const [form, setForm] = useState({ phone: '', password: '' });
  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotStep, setForgotStep] = useState(1);
  const [forgotForm, setForgotForm] = useState({ phone: '', otp: '', newPassword: '', confirmPassword: '' });
  const [forgotLoading, setForgotLoading] = useState(false);
  const { login, loading } = useAuthStore();
  const { t } = useLanguageStore();
  const navigate = useNavigate();

  const roleRoutes = { farmer: '/farmer/dashboard', worker: '/worker/dashboard', team_leader: '/team/dashboard', admin: '/admin' };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const { user } = await login(form.phone.trim(), form.password);
      toast.success(t('loginSuccess'));
      navigate(roleRoutes[user.role] || '/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || t('loginFailed'));
    }
  };

  const handleForgotRequest = async (e) => {
    e.preventDefault();
    if (!forgotForm.phone.trim()) {
      toast.error(t('phoneRequired'));
      return;
    }

    setForgotLoading(true);
    try {
      const res = await api.post('/auth/forgot-password', { phone: forgotForm.phone.trim() });
      toast.success(res.data.message);
      setForgotStep(2);
    } catch (err) {
      toast.error(err.response?.data?.message || t('otpSendFailed'));
    } finally {
      setForgotLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!forgotForm.otp.trim()) {
      toast.error(t('otpRequired'));
      return;
    }
    if (forgotForm.newPassword.length < 6) {
      toast.error(t('passwordMin'));
      return;
    }
    if (forgotForm.newPassword !== forgotForm.confirmPassword) {
      toast.error(t('passwordsDoNotMatch'));
      return;
    }

    setForgotLoading(true);
    try {
      const res = await api.post('/auth/reset-password', {
        phone: forgotForm.phone.trim(),
        otp: forgotForm.otp.trim(),
        newPassword: forgotForm.newPassword,
      });
      toast.success(res.data.message);
      setForgotOpen(false);
      setForgotStep(1);
      setForgotForm({ phone: '', otp: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || t('passwordResetFailed'));
    } finally {
      setForgotLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-earth-50 flex items-center justify-center px-4 py-12">
      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-fit min-w-[4rem] h-16 px-6 gradient-green rounded-2xl flex items-center justify-center text-white text-2xl sm:text-3xl font-bold mx-auto mb-3 shadow-lg whitespace-nowrap">
            {t('appName')}
          </div>
          <p className="text-gray-500 mt-1">{t('signInSubtitle')}</p>
        </div>

        <div className="card shadow-xl border-gray-100">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="label">{t('phone')}</label>
              <input
                type="tel" className="input" name="phone" autoComplete="username" placeholder="9876543210" maxLength={10}
                value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} required
              />
            </div>
            <div>
              <label className="label">{t('password')}</label>
              <input
                type="password" className="input" name="password" autoComplete="current-password" placeholder={t('enterPassword')}
                value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required minLength={6}
              />
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setForgotForm({ ...forgotForm, phone: form.phone });
                  setForgotOpen(true);
                  setForgotStep(1);
                }}
                className="text-sm font-semibold text-primary-600 hover:underline"
              >
                {t('forgotPassword')}
              </button>
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full py-3 text-base flex items-center justify-center gap-2">
              {loading ? <><Spinner size="sm" /> {t('signingIn')}</> : `${t('login')} →`}
            </button>
          </form>

          <div className="mt-5 pt-5 border-t border-gray-100 text-center">
            <p className="text-gray-600 text-sm">
              {t('noAccountYet')}{' '}
              <Link to="/register" className="text-primary-600 font-semibold hover:underline">{t('register')}</Link>
            </p>
          </div>

        </div>
      </motion.div>

      <AnimatePresence>
        {forgotOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
            <motion.div initial={{ y: 24, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 24, opacity: 0 }} className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-xl font-bold text-gray-900">{t('forgotPasswordTitle')}</h3>
                  <p className="text-sm text-gray-500 mt-1">{forgotStep === 1 ? t('forgotPasswordDesc') : t('enterOtpDesc')}</p>
                </div>
                <button type="button" onClick={() => { setForgotOpen(false); setForgotStep(1); setForgotForm({ phone: '', otp: '', newPassword: '', confirmPassword: '' }); }} className="text-gray-400 hover:text-gray-600">✕</button>
              </div>

              {forgotStep === 1 ? (
                <form onSubmit={handleForgotRequest} className="space-y-4">
                  <div>
                    <label className="label">{t('phone')}</label>
                    <input
                      type="tel"
                      className="input"
                      name="phone" autoComplete="username" placeholder="9876543210"
                      maxLength={10}
                      value={forgotForm.phone}
                      onChange={e => setForgotForm({ ...forgotForm, phone: e.target.value })}
                      required
                    />
                  </div>
                  <button type="submit" disabled={forgotLoading} className="btn-primary w-full py-3 flex items-center justify-center gap-2">
                    {forgotLoading ? <><Spinner size="sm" /> {t('sendingOtp')}</> : t('sendOtp')}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleResetPassword} className="space-y-4">
                  <div>
                    <label className="label">{t('otp')}</label>
                    <input
                      type="text"
                      className="input"
                      placeholder="123456"
                      maxLength={6}
                      value={forgotForm.otp}
                      onChange={e => setForgotForm({ ...forgotForm, otp: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <label className="label">{t('newPassword')}</label>
                    <input
                      type="password"
                      className="input"
                      placeholder={t('newPassword')}
                      value={forgotForm.newPassword}
                      onChange={e => setForgotForm({ ...forgotForm, newPassword: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <label className="label">{t('confirmPassword')}</label>
                    <input
                      type="password"
                      className="input"
                      placeholder={t('confirmPassword')}
                      value={forgotForm.confirmPassword}
                      onChange={e => setForgotForm({ ...forgotForm, confirmPassword: e.target.value })}
                      required
                    />
                  </div>
                  <div className="flex gap-3">
                    <button type="button" onClick={() => setForgotStep(1)} className="flex-1 btn-secondary py-3">{t('back')}</button>
                    <button type="submit" disabled={forgotLoading} className="flex-1 btn-primary py-3 flex items-center justify-center gap-2">
                      {forgotLoading ? <><Spinner size="sm" /> {t('resetting')}</> : t('resetPassword')}
                    </button>
                  </div>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
