import React, { useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import api from '../../utils/api';
import useAuthStore from '../../store/authStore';
import useLanguageStore from '../../store/languageStore';
import Spinner from '../../components/ui/Spinner';
import AvailabilityBadge from '../../components/ui/AvailabilityBadge';
import DynamicText from '../../components/ui/DynamicText';
import { SKILL_CATEGORIES, formatCurrency, getSkillText } from '../../utils/helpers';

export default function ManageTeam() {
  const { user } = useAuthStore();
  const { t } = useLanguageStore();
  const [team, setTeam] = useState(null);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [addWorkerPhone, setAddWorkerPhone] = useState('');
  const [createForm, setCreateForm] = useState({
    name: '', village: user?.village || '', district: user?.district || '',
    specialization: 'general', description: '',
  });

  const tr = (val, fb = val) => (val && t(val) !== val ? t(val) : fb);

  const fetchTeam = useCallback(async () => {
    try {
      const res = await api.get('/teams/my/team');
      setTeam(res.data.team);
      setMembers(res.data.members || []);
    } catch (err) {
      if (err.response?.status === 404) setTeam(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchTeam(); }, [fetchTeam]);

  const createTeam = async (e) => {
    e.preventDefault();
    try {
      await api.post('/teams', createForm);
      toast.success(`${t('teamCreated')}! 🎉`);
      setShowCreate(false);
      fetchTeam();
    } catch (err) {
      toast.error(err.response?.data?.message || t('failedToCreateTeam'));
    }
  };

  const addMember = async (e) => {
    e.preventDefault();
    const cleanPhone = addWorkerPhone.trim();
    if (!cleanPhone) {
      return toast.error(t('phoneRequired'));
    }
    try {
      await api.post(`/teams/${team.id}/add-member`, { phone: cleanPhone });
      toast.success(`${t('memberAdded')}!`);
      setAddWorkerPhone('');
      fetchTeam();
    } catch (err) {
      toast.error(err.response?.data?.message || t('failedToAddMember'));
    }
  };

  const removeMember = async (workerId, workerName) => {
    if (!window.confirm(`${workerName}: ${t('confirmRemoveMember')}`)) return;
    try {
      await api.delete(`/teams/${team.id}/remove-member/${workerId}`);
      toast.success(t('memberRemoved'));
      fetchTeam();
    } catch {
      toast.error(t('failedToRemoveMember'));
    }
  };

  if (loading) return <div className="flex justify-center py-20"><Spinner size="lg" /></div>;

  return (
    <div className="page-container py-6">
      <h1 className="text-2xl font-black text-gray-900 mb-6">👥 {t('manageTeam')}</h1>

      {!team ? (
        !showCreate ? (
          <div className="card text-center py-12">
            <p className="text-5xl mb-4">👥</p>
            <h2 className="text-xl font-bold text-gray-900 mb-2">{t('createYourTeam')}</h2>
            <p className="text-gray-500 mb-6 max-w-sm mx-auto">{t('createTeamSubtitle')}</p>
            <button onClick={() => setShowCreate(true)} className="btn-primary px-8 py-3">
              + {t('createTeam')}
            </button>
          </div>
        ) : (
          <div className="card max-w-lg mx-auto">
            <h3 className="font-bold text-gray-900 mb-4">{t('createNewTeam')}</h3>
            <form onSubmit={createTeam} className="space-y-4">
              <div>
                <label className="label">{t('teamName')} *</label>
                <input
                  className="input"
                  placeholder={t('teamNamePlaceholder')}
                  value={createForm.name}
                  onChange={e => setCreateForm(f => ({ ...f, name: e.target.value }))}
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">{t('village')}</label>
                  <input className="input" value={createForm.village} onChange={e => setCreateForm(f => ({ ...f, village: e.target.value }))} />
                </div>
                <div>
                  <label className="label">{t('district')}</label>
                  <input className="input" value={createForm.district} onChange={e => setCreateForm(f => ({ ...f, district: e.target.value }))} />
                </div>
              </div>
              <div>
                <label className="label">{t('specialization')}</label>
                <select className="input" value={createForm.specialization} onChange={e => setCreateForm(f => ({ ...f, specialization: e.target.value }))}>
                  {SKILL_CATEGORIES.map(s => <option key={s.value} value={s.value}>{getSkillText(s.value, t)}</option>)}
                </select>
              </div>
              <div>
                <label className="label">{t('teamDescription')}</label>
                <textarea className="input" rows={2} value={createForm.description} onChange={e => setCreateForm(f => ({ ...f, description: e.target.value }))} />
              </div>
              <div className="flex gap-3">
                <button type="button" onClick={() => setShowCreate(false)} className="flex-1 btn-secondary py-3">{t('cancel')}</button>
                <button type="submit" className="flex-1 btn-primary py-3">{t('createTeam')} 🎉</button>
              </div>
            </form>
          </div>
        )
      ) : (
        <div>
          <div className="card mb-5 border-2 border-primary-100 bg-primary-50">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-xl font-black text-gray-900">
                  <DynamicText text={team.name} type="name" />
                </h2>
                <p className="text-gray-500 text-sm">
                  📍 <DynamicText text={team.village} /> • {getSkillText(team.specialization, t)}
                </p>
              </div>
              <div className="text-right">
                <p className="text-2xl font-black text-primary-600">{team.total_workers}</p>
                <p className="text-xs text-gray-500">{t('members')}</p>
              </div>
            </div>
            {team.description && (
              <p className="mt-2 text-sm text-gray-600"><DynamicText text={team.description} /></p>
            )}
          </div>

          <div className="card mb-5">
            <h3 className="font-bold text-gray-900 mb-3">{t('addTeamMember')}</h3>
            <form onSubmit={addMember} className="flex gap-2">
              <input
                className="input flex-1"
                type="tel"
                placeholder={t('workerPhonePlaceholder')}
                value={addWorkerPhone}
                onChange={e => setAddWorkerPhone(e.target.value)}
                maxLength={10}
              />
              <button type="submit" className="btn-primary px-5 whitespace-nowrap">{t('addMember')}</button>
            </form>
            <p className="text-xs text-gray-400 mt-1">{t('workerMustBeRegistered')}</p>
          </div>

          <div className="card">
            <h3 className="font-bold text-gray-900 mb-4">{t('teamMembers')} ({members.length})</h3>
            {members.length === 0 ? (
              <p className="text-gray-400 text-sm text-center py-6">{t('noMembersYet')}</p>
            ) : (
              <div className="space-y-2">
                {members.map(m => (
                  <motion.div key={m.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center justify-between bg-gray-50 rounded-xl p-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center text-primary-600 font-bold">
                        {m.name?.[0]?.toUpperCase() || '?'}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900 text-sm">
                          <DynamicText text={m.name} type="name" />
                        </p>
                        <p className="text-xs text-gray-500">
                          {getSkillText(m.skill_category, t)} • <DynamicText text={m.village} />
                        </p>
                        <p className="text-xs text-primary-600 font-medium">{formatCurrency(m.daily_wage)}{t('per_day')}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <AvailabilityBadge status={m.availability_status} size="sm" />
                      <button onClick={() => removeMember(m.id, m.name)} className="text-red-400 hover:text-red-600 text-lg leading-none">
                        ×
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}