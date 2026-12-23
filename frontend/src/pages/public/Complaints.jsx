import React, { useEffect, useState, useCallback } from 'react';
import toast from 'react-hot-toast';
import api from '../../utils/api';
import Spinner from '../../components/ui/Spinner';
import DynamicText from '../../components/ui/DynamicText';
import useLanguageStore from '../../store/languageStore';
import { formatDate, getStatusColor } from '../../utils/helpers';

const COMPLAINT_TYPES = ['payment_issue', 'fake_worker', 'fake_farmer', 'fraud', 'harassment', 'other'];

export default function Complaints() {
  const { t } = useLanguageStore();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ type: 'payment_issue', title: '', description: '' });

  const fetchComplaints = useCallback(async () => {
    try {
      const res = await api.get('/complaints/my');
      setComplaints(res.data.complaints || []);
    } catch {
      toast.error(t('failedToLoadData'));
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    fetchComplaints();
  }, [fetchComplaints]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/complaints', form);
      toast.success(t('complaintFiled'));
      setForm({ type: 'payment_issue', title: '', description: '' });
      fetchComplaints();
    } catch (err) {
      toast.error(err.response?.data?.message || t('failedToFileComplaint'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="page-container py-6 max-w-3xl mx-auto">
      <h1 className="text-2xl font-black text-gray-900 mb-6">⚠️ {t('complaints')}</h1>

      <form onSubmit={handleSubmit} className="card space-y-4 mb-6">
        <h2 className="font-bold text-gray-900">{t('fileComplaint')}</h2>
        <div>
          <label className="label">{t('complaintType')}</label>
          <select className="input" value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}>
            {COMPLAINT_TYPES.map(ct => <option key={ct} value={ct}>{t(`complaint_${ct}`)}</option>)}
          </select>
        </div>
        <div>
          <label className="label">{t('complaintTitle')} *</label>
          <input className="input" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} required />
        </div>
        <div>
          <label className="label">{t('description')} *</label>
          <textarea className="input" rows={3} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} required />
        </div>
        <button type="submit" disabled={saving} className="btn-primary py-3 px-6">
          {saving ? t('saving') : t('submit')}
        </button>
      </form>

      <div className="card">
        <h2 className="font-bold text-gray-900 mb-4">{t('myComplaints')}</h2>
        {loading ? (
          <div className="flex justify-center py-8"><Spinner size="md" /></div>
        ) : complaints.length === 0 ? (
          <p className="text-gray-400 text-sm text-center py-6">{t('noComplaintsYet')}</p>
        ) : (
          <div className="space-y-3">
            {complaints.map(c => (
              <div key={c.id} className="bg-gray-50 rounded-xl p-4">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="badge bg-gray-200 text-gray-700 text-xs">{t(`complaint_${c.type}`)}</span>
                  <span className={`badge ${getStatusColor(c.status)} text-xs`}>{t(`complaintStatus_${c.status}`)}</span>
                </div>
                <p className="font-bold text-gray-900 text-sm"><DynamicText text={c.title} /></p>
                <p className="text-xs text-gray-600 mt-1"><DynamicText text={c.description} /></p>
                {c.admin_notes && (
                  <p className="text-xs text-primary-700 bg-primary-50 rounded-lg p-2 mt-2">
                    {t('adminNotes')}: <DynamicText text={c.admin_notes} />
                  </p>
                )}
                <p className="text-xs text-gray-400 mt-2">{formatDate(c.created_at)}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
