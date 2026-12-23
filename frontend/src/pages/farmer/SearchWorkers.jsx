import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import api from '../../utils/api';
import WorkerCard from '../../components/ui/WorkerCard';
import DynamicText from '../../components/ui/DynamicText';
import Spinner from '../../components/ui/Spinner';
import { SKILL_CATEGORIES, AVAILABILITY_STATUSES, getSkillText } from '../../utils/helpers';
import { translateDynamic } from '../../utils/dynamicTranslate';
import useLanguageStore from '../../store/languageStore';

const INITIAL_FILTERS = {
  skill: '', village: '', availability: 'available_today',
  minWage: '', maxWage: '', minRating: '', experience: '', sort: 'rating',
};

const AVAIL_KEYS = {
  available_today: ['availableToday', 'bg-green-500'],
  available_tomorrow: ['availableTomorrow', 'bg-yellow-500'],
  busy: ['busy', 'bg-red-500'],
  out_of_village: ['outOfVillage', 'bg-gray-500'],
};

export default function SearchWorkers() {
  const { t } = useLanguageStore();
  const [workers, setWorkers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [hireModal, setHireModal] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [jobsLoaded, setJobsLoaded] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const fetchWorkers = useCallback(async () => {
    setLoading(true);
    try {
      const params = Object.fromEntries(Object.entries({ ...filters, page, limit: 12 }).filter(([, v]) => v));
      const res = await api.get('/workers', { params });
      setWorkers(res.data.workers || []);
      setTotal(res.data.total || 0);
    } catch {
      toast.error(t('failedToLoadWorkers'));
    } finally {
      setLoading(false);
    }
  }, [filters, page, t]);

  useEffect(() => { fetchWorkers(); }, [fetchWorkers]);

  const fetchMyOpenJobs = useCallback(async () => {
    try {
      const res = await api.get('/jobs/my', { params: { status: 'open' } });
      const openJobs = (res.data.jobs || []).filter(j => j.status === 'open');
      setJobs(openJobs);
      setJobsLoaded(true);
      return openJobs;
    } catch {
      setJobsLoaded(true);
      return [];
    }
  }, []);

  useEffect(() => {
    fetchMyOpenJobs();
  }, [fetchMyOpenJobs]);

  const handleHire = async (worker) => {
    const latestJobs = jobsLoaded ? jobs : await fetchMyOpenJobs();
    if (!latestJobs.length) {
      toast.error(t('postJobFirstError'));
    }
    setHireModal(worker);
  };

  const confirmHire = async (jobId, message) => {
    const numericJobId = Number(jobId);
    if (!numericJobId) {
      toast.error(t('selectJob'));
      return;
    }
    setSubmitting(true);
    try {
      await api.post('/bookings', {
        job_id: numericJobId,
        worker_id: hireModal.id,
        booking_type: 'individual',
        message: message?.trim() || '',
      });
      toast.success(t('bookingRequested'));
      setHireModal(null);
    } catch (err) {
      toast.error(err.response?.data?.message || t('failedToSendRequest'));
    } finally {
      setSubmitting(false);
    }
  };

  const setFilter = (k, v) => { setFilters(f => ({ ...f, [k]: v })); setPage(1); };
  const totalPages = Math.ceil(total / 12);

  return (
    <div className="page-container py-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-black text-gray-900">🔍 {t('searchWorkers')}</h1>
          <p className="text-gray-500 text-sm">{total} {t('workersFound')}</p>
        </div>
        <button onClick={() => setShowFilters(s => !s)} className="btn-secondary text-sm py-2 px-4 flex items-center gap-2">
          🎛️ {t('filters')} {showFilters ? '▲' : '▼'}
        </button>
      </div>

      <AnimatePresence>
        {showFilters && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden mb-5">
            <div className="card">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <label className="label">{t('skill')}</label>
                  <select className="input" value={filters.skill} onChange={e => setFilter('skill', e.target.value)}>
                    <option value="">{t('allSkills')}</option>
                    {SKILL_CATEGORIES.map(s => <option key={s.value} value={s.value}>{getSkillText(s.value, t)}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">{t('availability')}</label>
                  <select className="input" value={filters.availability} onChange={e => setFilter('availability', e.target.value)}>
                    <option value="">{t('allStatus')}</option>
                    {AVAILABILITY_STATUSES.map(a => (
                      <option key={a.value} value={a.value}>{t(AVAIL_KEYS[a.value]?.[0] || a.value)}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label">{t('villageDistrict')}</label>
                  <input className="input" placeholder={t('egPandharpur')} value={filters.village} onChange={e => setFilter('village', e.target.value)} />
                </div>
                <div>
                  <label className="label">{t('sortBy')}</label>
                  <select className="input" value={filters.sort} onChange={e => setFilter('sort', e.target.value)}>
                    <option value="rating">{t('highestRated')}</option>
                    <option value="wage_asc">{t('cheapestFirst')}</option>
                    <option value="wage_desc">{t('highestWage')}</option>
                    <option value="experience">{t('mostExperienced')}</option>
                    <option value="jobs">{t('mostJobsDone')}</option>
                  </select>
                </div>
                <div>
                  <label className="label">{t('minWage')}</label>
                  <input className="input" type="number" placeholder="300" value={filters.minWage} onChange={e => setFilter('minWage', e.target.value)} />
                </div>
                <div>
                  <label className="label">{t('maxWage')}</label>
                  <input className="input" type="number" placeholder="1000" value={filters.maxWage} onChange={e => setFilter('maxWage', e.target.value)} />
                </div>
                <div>
                  <label className="label">{t('minRating')}</label>
                  <select className="input" value={filters.minRating} onChange={e => setFilter('minRating', e.target.value)}>
                    <option value="">{t('anyRating')}</option>
                    {[3, 4, 4.5].map(r => <option key={r} value={r}>{r}+ {t('stars')}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">{t('minExperience')}</label>
                  <select className="input" value={filters.experience} onChange={e => setFilter('experience', e.target.value)}>
                    <option value="">{t('any')}</option>
                    {[1, 3, 5, 10].map(y => <option key={y} value={y}>{y}+ {t('years')}</option>)}
                  </select>
                </div>
              </div>
              <button onClick={() => { setFilters({ ...INITIAL_FILTERS, availability: '' }); setPage(1); }} className="mt-3 text-sm text-gray-500 hover:text-red-600">
                {t('clearFilters')}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex gap-2 mb-5 flex-wrap">
        {AVAILABILITY_STATUSES.map(a => {
          const [key, dot] = AVAIL_KEYS[a.value] || [a.value, 'bg-gray-500'];
          return (
            <button
              key={a.value}
              onClick={() => setFilter('availability', filters.availability === a.value ? '' : a.value)}
              className={`px-4 py-2 rounded-xl text-sm font-medium border-2 transition-all ${filters.availability === a.value ? 'border-primary-500 bg-primary-50 text-primary-700' : 'border-gray-200 text-gray-600 hover:border-gray-300'}`}
            >
              <span className={`inline-block w-2 h-2 rounded-full mr-1.5 ${dot}`} />
              {t(key)}
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><Spinner size="lg" /></div>
      ) : workers.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <p className="text-5xl mb-3">👷</p>
          <p className="text-lg font-semibold">{t('noWorkersFound')}</p>
          <p className="text-sm">{t('tryChangingFiltersOrLocation')}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {workers.map(w => <WorkerCard key={w.id} worker={w} onHire={handleHire} showHireButton />)}
        </div>
      )}

      {total > 12 && (
        <div className="flex justify-center gap-2 mt-8">
          <button disabled={page === 1} onClick={() => setPage(p => p - 1)} className="btn-secondary px-4 py-2 text-sm disabled:opacity-40">← {t('prev')}</button>
          <span className="px-4 py-2 text-sm text-gray-600">{t('page')} {page} {t('of')} {totalPages}</span>
          <button disabled={page >= totalPages} onClick={() => setPage(p => p + 1)} className="btn-secondary px-4 py-2 text-sm disabled:opacity-40">{t('next')} →</button>
        </div>
      )}

      <AnimatePresence>
        {hireModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center p-4">
            <motion.div initial={{ y: 100 }} animate={{ y: 0 }} exit={{ y: 100 }} className="bg-white rounded-3xl p-6 w-full max-w-md">
              <h3 className="text-lg font-bold text-gray-900 mb-1">
                {t('hire')} <DynamicText text={hireModal.name} type="name" />
              </h3>
              <p className="text-sm text-gray-500 mb-4">{t('selectJobToSendRequest')}</p>
              <HireWorkerForm jobs={jobs} submitting={submitting} onConfirm={confirmHire} onCancel={() => setHireModal(null)} />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function HireWorkerForm({ jobs, submitting, onConfirm, onCancel }) {
  const { language, t } = useLanguageStore();
  const [jobId, setJobId] = useState(jobs[0]?.id ? String(jobs[0].id) : '');
  const [message, setMessage] = useState('');
  const [translatedJobs, setTranslatedJobs] = useState({});

  useEffect(() => {
    if (!jobId && jobs.length) {
      setJobId(String(jobs[0].id));
    }
  }, [jobs, jobId]);

  useEffect(() => {
    let active = true;
    if (!jobs.length) return;
    Promise.all(
      jobs.map(async j => {
        const [title, village] = await Promise.all([
          translateDynamic(j.title, language),
          translateDynamic(j.village || '', language),
        ]);
        return [j.id, `${title}${village ? ` – ${village}` : ''}`];
      })
    ).then(entries => {
      if (active) setTranslatedJobs(Object.fromEntries(entries));
    }).catch(() => {});
    return () => { active = false; };
  }, [jobs, language]);

  return (
    <div className="space-y-4">
      <div>
        <label className="label">{t('selectJob')} *</label>
        <select className="input" value={jobId} onChange={e => setJobId(e.target.value)} required>
          <option value="">{t('chooseJob')}</option>
          {jobs.map(j => (
            <option key={j.id} value={j.id}>
              {translatedJobs[j.id] || `${j.title}${j.village ? ` – ${j.village}` : ''}`}
            </option>
          ))}
        </select>
        {!jobs.length && (
          <p className="text-xs text-red-500 mt-1">
            {t('noOpenJobs')}{' '}
            <Link to="/farmer/post-job" className="underline font-semibold text-primary-600">{t('postJob')}</Link>
          </p>
        )}
      </div>
      <div>
        <label className="label">{t('messageOptional')}</label>
        <textarea className="input" rows={3} placeholder={t('anySpecificInstructions')} value={message} onChange={e => setMessage(e.target.value)} />
      </div>
      <div className="flex gap-3">
        <button type="button" onClick={onCancel} className="flex-1 btn-secondary py-3">{t('cancel')}</button>
        <button type="button" disabled={!jobId || submitting} onClick={() => onConfirm(jobId, message)} className="flex-1 btn-primary py-3 disabled:opacity-50">
          {submitting ? t('loading') : t('sendRequest')}
        </button>
      </div>
    </div>
  );
}
