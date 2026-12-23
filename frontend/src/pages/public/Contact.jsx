import React, { useState } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import useLanguageStore from '../../store/languageStore';

export default function Contact() {
  const [form, setForm] = useState({ name: '', phone: '', message: '' });
  const { t } = useLanguageStore();

  const handleSubmit = (e) => {
    e.preventDefault();
    toast.success(t('messageSent'));
    setForm({ name: '', phone: '', message: '' });
  };

  return (
    <div className="page-container py-12">
      <div className="max-w-2xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="text-center mb-10">
            <h1 className="text-4xl font-black text-gray-900 mb-2">{t('contactTitle')}</h1>
            <p className="text-gray-500">{t('contactSubtitle')}</p>
          </div>

          <div className="card">
            <h2 className="text-xl font-bold text-gray-900 mb-5">{t('sendUsMessage')}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="label">{t('yourName')}</label>
                <input type="text" className="input" placeholder="Ramesh Patil" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
              </div>
              <div>
                <label className="label">{t('phoneNumber')}</label>
                <input type="tel" className="input" placeholder="9876543210" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} required />
              </div>
              <div>
                <label className="label">{t('message')}</label>
                <textarea className="input" rows={4} placeholder={t('messagePlaceholder')} value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} required />
              </div>
              <button type="submit" className="btn-primary w-full py-3">{t('sendMessageButton')} 📨</button>
            </form>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
