import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import api from '../../utils/api';
import Spinner from '../../components/ui/Spinner';
import DynamicText from '../../components/ui/DynamicText';
import useLanguageStore from '../../store/languageStore';
import { formatCurrency, formatDate, getStatusColor, getSkillText } from '../../utils/helpers';

const STATUS_TABS = ['all', 'pending', 'accepted', 'completed', 'rejected'];
const PAYMENT_METHODS = ['cash', 'upi', 'bank_transfer'];
const COMPLAINT_TYPES = ['payment_issue', 'fake_worker', 'fraud', 'harassment', 'other'];

export default function FarmerBookings() {
  const { t } = useLanguageStore();
  const [viewMode, setViewMode] = useState('bookings'); // 'bookings' | 'jobs'
  const [bookings, setBookings] = useState([]);
  const [myJobs, setMyJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  const [payModal, setPayModal] = useState(null);
  const [payMethod, setPayMethod] = useState('cash');
  const [rateModal, setRateModal] = useState(null);
  const [complaintModal, setComplaintModal] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchBookings = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/bookings/my', { params: activeTab !== 'all' ? { status: activeTab } : {} });
      setBookings(res.data.bookings || []);
    } catch {
      toast.error(t('failedToLoadBookings'));
    } finally {
      setLoading(false);
    }
  }, [activeTab, t]);

  const fetchMyJobs = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/jobs/my');
      setMyJobs(res.data.jobs || []);
    } catch {
      toast.error(t('failedToLoadBookings'));
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    if (viewMode === 'bookings') fetchBookings();
    else fetchMyJobs();
  }, [viewMode, fetchBookings, fetchMyJobs]);

  const handleStatus = async (bookingId, status) => {
    try {
      await api.put(`/bookings/${bookingId}/status`, { status });
      toast.success(`${t('booking')} ${t(status)}`);
      fetchBookings();
    } catch (err) {
      toast.error(err.response?.data?.message || t('failedToUpdateBooking'));
    }
  };

  const handleJobStatus = async (jobId, status) => {
    try {
      await api.put(`/jobs/${jobId}/status`, { status });
      toast.success(t('jobStatusUpdated'));
      fetchMyJobs();
    } catch (err) {
      toast.error(err.response?.data?.message || t('failedToUpdate'));
    }
  };

  const handleMarkPaid = async () => {
    if (!payModal) return;
    setSubmitting(true);
    try {
      await api.put(`/earnings/booking/${payModal.id}/mark-paid`, { payment_method: payMethod });
      toast.success(t('paymentMarkedPaid'));
      setPayModal(null);
      fetchBookings();
    } catch (err) {
      toast.error(err.response?.data?.message || t('failedToUpdate'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-container py-6">
      <div className="flex items-center justify-between flex-wrap gap-3 mb-5">
        <h1 className="text-2xl font-black text-gray-900">
          📋 {viewMode === 'bookings' ? t('myBookings') : t('myJobs')}
        </h1>
        <div className="flex gap-2 bg-gray-100 p-1 rounded-xl">
          <button
            onClick={() => setViewMode('bookings')}
            className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition-all ${viewMode === 'bookings' ? 'bg-white text-primary-700 shadow-sm' : 'text-gray-600'}`}
          >
            {t('myBookings')}
          </button>
          <button
            onClick={() => setViewMode('jobs')}
            className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition-all ${viewMode === 'jobs' ? 'bg-white text-primary-700 shadow-sm' : 'text-gray-600'}`}
          >
            {t('myJobs')}
          </button>
        </div>
      </div>

      {viewMode === 'bookings' ? (
        <>
          <div className="flex gap-2 mb-5 overflow-x-auto pb-1">
            {STATUS_TABS.map(tab => (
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
              <p className="text-5xl mb-3">📋</p>
              <p className="text-lg font-semibold">{t('noBookingsFound')}</p>
            </div>
          ) : (
            <div className="space-y-4">
              {bookings.map(b => (
                <motion.div key={b.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card">
                  <div className="flex items-start justify-between flex-wrap gap-3">
                    <div>
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        {Boolean(b.is_emergency) && <span className="badge bg-red-100 text-red-700 text-xs">🚨 {t('emergency')}</span>}
                        <span className={`badge ${getStatusColor(b.status)}`}>{t(b.status)}</span>
                        {b.booking_type && <span className="badge bg-gray-100 text-gray-700 text-xs">{t(b.booking_type)}</span>}
                        {b.status === 'completed' && b.payment_status === 'paid' && (
                          <span className="badge bg-green-100 text-green-700 text-xs">💰 {t('paid')}</span>
                        )}
                      </div>
                      <h3 className="font-bold text-gray-900"><DynamicText text={b.title} /></h3>
                      <p className="text-sm text-gray-500">
                        {b.worker_name ? <>👷 <DynamicText text={b.worker_name} type="name" /></> : b.team_name ? <>👥 <DynamicText text={b.team_name} type="name" /></> : ''}
                        {b.worker_phone && <a href={`tel:${b.worker_phone}`} className="ml-2 text-primary-600">📞</a>}
                      </p>
                      <p className="text-sm text-gray-500 mt-1">
                        💰 {formatCurrency(b.agreed_wage)}{t('per_day')} • 📅 {formatDate(b.work_date)}
                      </p>
                      {b.message && <p className="text-xs text-gray-400 mt-1 italic">"<DynamicText text={b.message} />"</p>}
                    </div>

                    <div className="flex gap-2 flex-wrap">
                      {b.status === 'accepted' && (
                        <button onClick={() => handleStatus(b.id, 'completed')} className="btn-primary text-xs py-1.5 px-3">✅ {t('markComplete')}</button>
                      )}
                      {b.status === 'pending' && (
                        <button onClick={() => handleStatus(b.id, 'cancelled')} className="btn-danger text-xs py-1.5 px-3">{t('cancel')}</button>
                      )}
                      {b.status === 'completed' && b.payment_status !== 'paid' && (
                        <button onClick={() => { setPayModal(b); setPayMethod('cash'); }} className="btn-primary text-xs py-1.5 px-3">
                          💳 {t('markAsPaid')}
                        </button>
                      )}
                      {b.status === 'completed' && !b.farmer_reviewed && (
                        <button onClick={() => setRateModal(b)} className="btn-secondary text-xs py-1.5 px-3">
                          ⭐ {t('rateNow')}
                        </button>
                      )}
                      {b.status === 'completed' && Boolean(b.farmer_reviewed) && (
                        <span className="badge bg-yellow-50 text-yellow-700 border border-yellow-200 text-xs">★ {t('rated')}</span>
                      )}
                      {(b.worker_id || b.team_leader_id) && (
                        <button onClick={() => setComplaintModal(b)} className="text-xs px-2.5 py-1.5 rounded-xl bg-gray-100 text-gray-600 hover:bg-red-50 hover:text-red-600">
                          ⚠️ {t('reportIssue')}
                        </button>
                      )}
                    </div>
                  </div>

                  {b.payment_status === 'pending' && b.status === 'completed' && (
                    <div className="mt-3 bg-amber-50 rounded-xl p-3 text-sm text-amber-700">
                      ⚠️ {t('paymentPending')}: {formatCurrency(b.agreed_wage)}
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          )}
        </>
      ) : loading ? (
        <div className="flex justify-center py-16"><Spinner size="lg" /></div>
      ) : myJobs.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <p className="text-5xl mb-3">📝</p>
          <p className="text-lg font-semibold mb-3">{t('noOpenJobs')}</p>
          <Link to="/farmer/post-job" className="btn-primary px-6 py-2.5 text-sm">+ {t('postJob')}</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {myJobs.map(j => (
            <motion.div key={j.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card">
              <div className="flex items-start justify-between flex-wrap gap-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    {Boolean(j.is_emergency) && <span className="badge bg-red-100 text-red-700 text-xs">🚨 {t('emergency')}</span>}
                    <span className={`badge ${getStatusColor(j.status)}`}>{t(j.status)}</span>
                    <span className="badge bg-primary-50 text-primary-700 text-xs">{getSkillText(j.work_type, t)}</span>
                  </div>
                  <h3 className="font-bold text-gray-900"><DynamicText text={j.title} /></h3>
                  <p className="text-sm text-gray-500 mt-1">
                    📍 <DynamicText text={j.village} /> • 📅 {formatDate(j.work_date)} • 💰 {formatCurrency(j.wage_per_day)}{t('per_day')} • 👷 {j.workers_needed} • 📩 {j.total_applications || 0} {t('applications')}
                  </p>
                </div>
                <div className="flex gap-2 flex-wrap">
                  {j.status === 'open' && (
                    <>
                      <button onClick={() => handleJobStatus(j.id, 'completed')} className="btn-primary text-xs py-1.5 px-3">✅ {t('markComplete')}</button>
                      <button onClick={() => handleJobStatus(j.id, 'cancelled')} className="btn-danger text-xs py-1.5 px-3">{t('cancel')}</button>
                    </>
                  )}
                  {j.status === 'cancelled' && (
                    <button onClick={() => handleJobStatus(j.id, 'open')} className="btn-secondary text-xs py-1.5 px-3">{t('reopenJob')}</button>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Mark Paid Modal */}
      <AnimatePresence>
        {payModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }} className="bg-white rounded-3xl p-6 w-full max-w-sm">
              <h3 className="text-lg font-bold text-gray-900 mb-1">{t('confirmPayment')}</h3>
              <p className="text-sm text-gray-500 mb-4">
                {formatCurrency(payModal.agreed_wage)} — <DynamicText text={payModal.worker_name || payModal.team_name} type="name" />
              </p>
              <label className="label">{t('paymentMethod')}</label>
              <div className="grid grid-cols-3 gap-2 mb-5">
                {PAYMENT_METHODS.map(m => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setPayMethod(m)}
                    className={`py-2 px-2 rounded-xl border-2 text-xs font-semibold ${payMethod === m ? 'border-primary-500 bg-primary-50 text-primary-700' : 'border-gray-200 text-gray-600'}`}
                  >
                    {t(m)}
                  </button>
                ))}
              </div>
              <div className="flex gap-3">
                <button type="button" onClick={() => setPayModal(null)} className="flex-1 btn-secondary py-2.5">{t('cancel')}</button>
                <button type="button" disabled={submitting} onClick={handleMarkPaid} className="flex-1 btn-primary py-2.5">
                  {submitting ? t('saving') : t('markAsPaid')}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Rating Modal */}
      <AnimatePresence>
        {rateModal && (
          <RatingModal
            booking={rateModal}
            rateeId={rateModal.booking_type === 'team' ? rateModal.team_id : rateModal.worker_id}
            rateeType={rateModal.booking_type === 'team' ? 'team' : 'worker'}
            rateeName={rateModal.booking_type === 'team' ? rateModal.team_name : rateModal.worker_name}
            onClose={() => setRateModal(null)}
            onSubmitted={() => { setRateModal(null); fetchBookings(); }}
          />
        )}
      </AnimatePresence>

      {/* Complaint Modal */}
      <AnimatePresence>
        {complaintModal && (
          <ComplaintModal
            booking={complaintModal}
            accusedId={complaintModal.worker_id || complaintModal.team_leader_id}
            onClose={() => setComplaintModal(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function RatingModal({ booking, rateeId, rateeType, rateeName, onClose, onSubmitted }) {
  const { t } = useLanguageStore();
  const [rating, setRating] = useState(5);
  const [punctuality, setPunctuality] = useState(5);
  const [quality, setQuality] = useState(5);
  const [communication, setCommunication] = useState(5);
  const [review, setReview] = useState('');
  const [saving, setSaving] = useState(false);

  const submitRating = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/ratings', {
        booking_id: booking.id,
        ratee_id: rateeId,
        ratee_type: rateeType,
        rating,
        punctuality,
        quality,
        communication,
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
      <motion.form onSubmit={submitRating} initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }} className="bg-white rounded-3xl p-6 w-full max-w-md space-y-4">
        <h3 className="text-lg font-bold text-gray-900">
          ⭐ {t('rateNow')}: <DynamicText text={rateeName} type="name" />
        </h3>
        <div>
          <label className="label">{t('rating')}</label>
          <div className="flex gap-2">
            {[1, 2, 3, 4, 5].map(n => (
              <button key={n} type="button" onClick={() => setRating(n)} className={`text-2xl ${n <= rating ? 'text-yellow-400' : 'text-gray-300'}`}>★</button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {[
            [t('punctuality'), punctuality, setPunctuality],
            [t('quality'), quality, setQuality],
            [t('communication'), communication, setCommunication],
          ].map(([label, val, setter]) => (
            <div key={label}>
              <label className="text-xs font-medium text-gray-600 block mb-1">{label}</label>
              <select className="input py-1.5 text-sm" value={val} onChange={e => setter(Number(e.target.value))}>
                {[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{n} ★</option>)}
              </select>
            </div>
          ))}
        </div>
        <div>
          <label className="label">{t('reviews')}</label>
          <textarea className="input" rows={3} placeholder={t('writeReviewPlaceholder')} value={review} onChange={e => setReview(e.target.value)} />
        </div>
        <div className="flex gap-3">
          <button type="button" onClick={onClose} className="flex-1 btn-secondary py-2.5">{t('cancel')}</button>
          <button type="submit" disabled={saving} className="flex-1 btn-primary py-2.5">{saving ? t('saving') : t('submit')}</button>
        </div>
      </motion.form>
    </motion.div>
  );
}

function ComplaintModal({ booking, accusedId, onClose }) {
  const { t } = useLanguageStore();
  const [type, setType] = useState('payment_issue');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);

  const submitComplaint = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/complaints', {
        booking_id: booking.id,
        accused_id: accusedId || null,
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
      <motion.form onSubmit={submitComplaint} initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }} className="bg-white rounded-3xl p-6 w-full max-w-md space-y-4">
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
