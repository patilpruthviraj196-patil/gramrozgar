import React, { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import api from '../../utils/api';
import Spinner from '../../components/ui/Spinner';
import DynamicText from '../../components/ui/DynamicText';
import useLanguageStore from '../../store/languageStore';
import { formatCurrency, formatDate, getStatusColor } from '../../utils/helpers';

const TABS = ['all', 'pending', 'accepted', 'completed'];
const COMPLAINT_TYPES = ['payment_issue', 'fake_farmer', 'fraud', 'harassment', 'other'];

export default function WorkerRequests() {
  const { t } = useLanguageStore();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('pending');
  const [updating, setUpdating] = useState(null);
  const [rateModal, setRateModal] = useState(null);
  const [complaintModal, setComplaintModal] = useState(null);

  const fetchBookings = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/bookings/my', { params: activeTab !== 'all' ? { status: activeTab } : {} });
      setBookings(res.data.bookings || []);
    } catch {
      toast.error(t('failedToLoadRequests'));
    } finally {
      setLoading(false);
    }
  }, [activeTab, t]);

  useEffect(() => { fetchBookings(); }, [fetchBookings]);

  const handleStatus = async (id, status, reason = '') => {
    setUpdating(id);
    try {
      await api.put(`/bookings/${id}/status`, { status, rejection_reason: reason });
      toast.success(`${t('booking')} ${t(status)}!`);
      fetchBookings();
    } catch (err) {
      toast.error(err.response?.data?.message || t('failedToUpdate'));
    } finally {
      setUpdating(null);
    }
  };

  return (
    <div className="page-container py-6">
      <h1 className="text-2xl font-black text-gray-900 mb-5">📩 {t('jobRequests')}</h1>

      <div className="flex gap-2 mb-5 overflow-x-auto pb-1">
        {TABS.map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${activeTab === tab ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
          >
            {t(tab)}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><Spinner size="lg" /></div>
      ) : bookings.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <p className="text-5xl mb-3">📩</p>
          <p className="text-lg font-semibold">{t('noRequestsFound')}</p>
          <p className="text-sm">{t('updateAvailToGetRequests')}</p>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map(b => (
            <motion.div
              key={b.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`card ${b.is_emergency ? 'border-2 border-red-300 bg-red-50' : ''}`}
            >
              {Boolean(b.is_emergency) && (
                <div className="badge bg-red-100 text-red-700 border border-red-300 mb-2">🚨 {t('emergencyJobUpper')}</div>
              )}
              <div className="flex items-start justify-between flex-wrap gap-3">
                <div className="flex-1">
                  <h3 className="font-bold text-gray-900"><DynamicText text={b.title} /></h3>
                  <p className="text-sm text-gray-500">
                    👨‍🌾 <DynamicText text={b.farmer_name} type="name" />
                    {b.farmer_phone && <a href={`tel:${b.farmer_phone}`} className="ml-2 text-primary-600">📞</a>}
                  </p>
                  <p className="text-sm text-gray-500 mt-1">
                    📅 {formatDate(b.work_date)} • 📍 <DynamicText text={b.village} />
                  </p>
                  <p className="text-lg font-black text-primary-600 mt-1">
                    {formatCurrency(b.agreed_wage)}<span className="text-sm font-normal text-gray-400">{t('per_day')}</span>
                  </p>
                  {b.message && (
                    <div className="mt-2 bg-gray-100 rounded-xl p-2.5">
                      <p className="text-xs text-gray-600 italic">"<DynamicText text={b.message} />"</p>
                    </div>
                  )}
                </div>
                <span className={`badge ${getStatusColor(b.status)} self-start`}>{t(b.status)}</span>
              </div>

              {b.status === 'pending' && (
                <div className="mt-4 flex gap-2">
                  <button
                    disabled={updating === b.id}
                    onClick={() => handleStatus(b.id, 'accepted')}
                    className="flex-1 btn-primary py-2.5 text-sm flex items-center justify-center gap-1"
                  >
                    {updating === b.id ? '...' : `✅ ${t('acceptJob')}`}
                  </button>
                  <button
                    disabled={updating === b.id}
                    onClick={() => handleStatus(b.id, 'rejected', 'Not available on this date')}
                    className="flex-1 btn-danger py-2.5 text-sm"
                  >
                    ✕ {t('decline')}
                  </button>
                </div>
              )}
              {b.status === 'accepted' && (
                <div className="mt-4">
                  <button
                    disabled={updating === b.id}
                    onClick={() => handleStatus(b.id, 'completed')}
                    className="btn-primary w-full py-2.5 text-sm"
                  >
                    ✅ {t('markAsCompleted')}
                  </button>
                </div>
              )}
              {b.status === 'completed' && (
                <div className="mt-3 flex gap-2 flex-wrap">
                  {!b.worker_reviewed ? (
                    <button onClick={() => setRateModal(b)} className="btn-secondary text-xs py-1.5 px-3">
                      ⭐ {t('rateFarmer')}
                    </button>
                  ) : (
                    <span className="badge bg-yellow-50 text-yellow-700 border border-yellow-200 text-xs">★ {t('rated')}</span>
                  )}
                  <button onClick={() => setComplaintModal(b)} className="text-xs px-2.5 py-1.5 rounded-xl bg-gray-100 text-gray-600 hover:bg-red-50 hover:text-red-600">
                    ⚠️ {t('reportIssue')}
                  </button>
                </div>
              )}
            </motion.div>
          ))}
        </div>
      )}

      <AnimatePresence>
        {rateModal && (
          <RateFarmerModal booking={rateModal} onClose={() => setRateModal(null)} onSubmitted={() => { setRateModal(null); fetchBookings(); }} />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {complaintModal && (
          <WorkerComplaintModal booking={complaintModal} onClose={() => setComplaintModal(null)} />
        )}
      </AnimatePresence>
    </div>
  );
}

function RateFarmerModal({ booking, onClose, onSubmitted }) {
  const { t } = useLanguageStore();
  const [rating, setRating] = useState(5);
  const [review, setReview] = useState('');
  const [saving, setSaving] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/ratings', {
        booking_id: booking.id,
        ratee_id: booking.farmer_id,
        ratee_type: 'farmer',
        rating,
        review: review.trim() || null,
      });
      toast.success(t('ratingSubmitted'));
      onSubmitted();
    } catch (err) {
      toast.error(err.response?.data?.message || t('failedToSubmitRating'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <motion.form onSubmit={submit} initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }} className="bg-white rounded-3xl p-6 w-full max-w-md space-y-4">
        <h3 className="text-lg font-bold text-gray-900">
          ⭐ {t('rateFarmer')}: <DynamicText text={booking.farmer_name} type="name" />
        </h3>
        <div className="flex gap-2">
          {[1, 2, 3, 4, 5].map(n => (
            <button key={n} type="button" onClick={() => setRating(n)} className={`text-2xl ${n <= rating ? 'text-yellow-400' : 'text-gray-300'}`}>★</button>
          ))}
        </div>
        <textarea className="input" rows={3} placeholder={t('writeReviewPlaceholder')} value={review} onChange={e => setReview(e.target.value)} />
        <div className="flex gap-3">
          <button type="button" onClick={onClose} className="flex-1 btn-secondary py-2.5">{t('cancel')}</button>
          <button type="submit" disabled={saving} className="flex-1 btn-primary py-2.5">{saving ? t('saving') : t('submit')}</button>
        </div>
      </motion.form>
    </motion.div>
  );
}

function WorkerComplaintModal({ booking, onClose }) {
  const { t } = useLanguageStore();
  const [type, setType] = useState('payment_issue');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/complaints', {
        booking_id: booking.id,
        accused_id: booking.farmer_id,
        type,
        title,
        description,
      });
      toast.success(t('complaintFiled'));
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || t('failedToFileComplaint'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <motion.form onSubmit={submit} initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }} className="bg-white rounded-3xl p-6 w-full max-w-md space-y-4">
        <h3 className="text-lg font-bold text-gray-900">⚠️ {t('fileComplaint')}</h3>
        <div>
          <label className="label">{t('complaintType')}</label>
          <select className="input" value={type} onChange={e => setType(e.target.value)}>
            {COMPLAINT_TYPES.map(ct => <option key={ct} value={ct}>{t(`complaint_${ct}`)}</option>)}
          </select>
        </div>
        <div>
          <label className="label">{t('complaintTitle')} *</label>
          <input className="input" value={title} onChange={e => setTitle(e.target.value)} required />
        </div>
        <div>
          <label className="label">{t('description')} *</label>
          <textarea className="input" rows={3} value={description} onChange={e => setDescription(e.target.value)} required />
        </div>
        <div className="flex gap-3">
          <button type="button" onClick={onClose} className="flex-1 btn-secondary py-2.5">{t('cancel')}</button>
          <button type="submit" disabled={saving} className="flex-1 btn-primary py-2.5">{saving ? t('saving') : t('submit')}</button>
        </div>
      </motion.form>
    </motion.div>
  );
}
