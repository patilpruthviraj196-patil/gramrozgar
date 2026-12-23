import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import api from '../../utils/api';
import TeamCard from '../../components/ui/TeamCard';
import DynamicText from '../../components/ui/DynamicText';
import Spinner from '../../components/ui/Spinner';
import { SKILL_CATEGORIES, getSkillText } from '../../utils/helpers';
import { translateDynamic } from '../../utils/dynamicTranslate';
import useLanguageStore from '../../store/languageStore';

export default function SearchTeams() {
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({ village: '', specialization: '', minWorkers: '', sort: 'rating' });
  const [hireModal, setHireModal] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [jobsLoaded, setJobsLoaded] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { t } = useLanguageStore();

  const fetchTeams = useCallback(async () => {
    setLoading(true);
    try {
      const params = Object.fromEntries(Object.entries({ ...filters, page, limit: 12 }).filter(([, v]) => v));
      const res = await api.get('/teams', { params });
      setTeams(res.data.teams || []);
      setTotal(res.data.total || 0);
    } catch {
      toast.error(t('failedToLoadTeams'));
    } finally {
      setLoading(false);
    }
  }, [filters, page, t]);

  useEffect(() => { fetchTeams(); }, [fetchTeams]);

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

  const openHireModal = async (team) => {
    const latestJobs = jobsLoaded ? jobs : await fetchMyOpenJobs();
    if (!latestJobs.length) {
      toast.error(t('postJobFirstError'));
    }
    setHireModal(team);
  };

  const confirmHireTeam = async (jobId, message, teamId) => {
    const numericJobId = Number(jobId);
    if (!numericJobId) {
      toast.error(t('selectJob'));
      return;
    }
    setSubmitting(true);
    try {
      await api.post('/bookings', {
        job_id: numericJobId,
        team_id: teamId,
        booking_type: 'team',
        message: message?.trim() || '',
      });
      toast.success(t('teamHiringRequestSent'));
      setHireModal(null);
    } catch (err) {
      toast.error(err.response?.data?.message || t('failedToSendRequest'));
    } finally {
      setSubmitting(false);
    }
  };

  const setFilter = (k, v) => {
    setFilters(f => ({ ...f, [k]: v }));
    setPage(1);
  };
  const totalPages = Math.ceil(total / 12);

  return (
    <div className="page-container py-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-black text-gray-900">👥 {t('searchTeams')}</h1>
          <p className="text-gray-500 text-sm">{total} {t('teamsAvailable')}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="card mb-5">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <label className="label">{t('specialization')}</label>
            <select className="input" value={filters.specialization} onChange={e => setFilter('specialization', e.target.value)}>
              <option value="">{t('allSkills')}</option>
              {SKILL_CATEGORIES.map(s => <option key={s.value} value={s.value}>{getSkillText(s.value, t)}</option>)}
            </select>
          </div>
          <div>
            <label className="label">{t('villageDistrict')}</label>
            <input className="input" placeholder={t('egPandharpur')} value={filters.village} onChange={e => setFilter('village', e.target.value)} />
          </div>
          <div>
            <label className="label">{t('minAvailableWorkers')}</label>
            <select className="input" value={filters.minWorkers} onChange={e => setFilter('minWorkers', e.target.value)}>
              <option value="">{t('anySize')}</option>
              <option value="3">3+</option>
              <option value="5">5+</option>
              <option value="10">10+</option>
              <option value="20">20+</option>
            </select>
          </div>
          <div>
            <label className="label">{t('sortBy')}</label>
            <select className="input" value={filters.sort} onChange={e => setFilter('sort', e.target.value)}>
              <option value="rating">{t('highestRated')}</option>
              <option value="workers">{t('mostWorkers')}</option>
              <option value="jobs">{t('mostExperienced')}</option>
              <option value="wage_asc">{t('lowestWage')}</option>
            </select>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><Spinner size="lg" /></div>
      ) : teams.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <p className="text-5xl mb-3">👥</p>
          <p className="text-lg font-semibold">{t('noTeamsFound')}</p>
          <p className="text-sm">{t('tryDifferentFilters')}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {teams.map(team => <TeamCard key={team.id} team={team} onHire={() => openHireModal(team)} showHireButton />)}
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
              <h3 className="text-lg font-bold mb-4">
                {t('hireTeamTitle')} <DynamicText text={hireModal.name} type="name" />
              </h3>
              <HireTeamForm
                jobs={jobs}
                submitting={submitting}
                onConfirm={(jId, msg) => confirmHireTeam(jId, msg, hireModal.id)}
                onCancel={() => setHireModal(null)}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function HireTeamForm({ jobs, submitting, onConfirm, onCancel }) {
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
        <textarea className="input" rows={3} placeholder={t('workDetailsPlaceholder')} value={message} onChange={e => setMessage(e.target.value)} />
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
