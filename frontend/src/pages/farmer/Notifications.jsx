import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import api from '../../utils/api';
import Spinner from '../../components/ui/Spinner';
import DynamicText from '../../components/ui/DynamicText';
import useLanguageStore from '../../store/languageStore';
import { formatDate } from '../../utils/helpers';

const TYPE_ICONS = {
  job_alert: '🔔', hiring_request: '📩', booking_confirmation: '✅', emergency_alert: '🚨',
  payment_received: '💰', rating_received: '⭐', complaint: '⚠️', system: '🔧', general: '📢',
};

export default function Notifications() {
  const { t } = useLanguageStore();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    api.get('/notifications/my')
      .then(res => {
        setNotifications(res.data.notifications || []);
        setUnread(res.data.unread || 0);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const markRead = async (id) => {
    await api.put(`/notifications/${id}/read`);
    setNotifications(ns => ns.map(n => (n.id === id ? { ...n, is_read: 1 } : n)));
    setUnread(u => Math.max(0, u - 1));
  };

  const markAllRead = async () => {
    await api.put('/notifications/read-all');
    setNotifications(ns => ns.map(n => ({ ...n, is_read: 1 })));
    setUnread(0);
  };

  return (
    <div className="page-container py-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-black text-gray-900">🔔 {t('notifications')}</h1>
          {unread > 0 && <span className="badge bg-red-100 text-red-700 mt-1">{unread} {t('unread')}</span>}
        </div>
        {unread > 0 && (
          <button onClick={markAllRead} className="text-sm text-primary-600 font-medium hover:underline">
            {t('markAllRead')}
          </button>
        )}
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><Spinner size="lg" /></div>
      ) : notifications.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <p className="text-5xl mb-3">🔔</p>
          <p>{t('noNotifications')}</p>
        </div>
      ) : (
        <div className="space-y-2">
          {notifications.map(n => (
            <motion.div
              key={n.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              onClick={() => !n.is_read && markRead(n.id)}
              className={`card cursor-pointer hover:shadow-md transition-all ${!n.is_read ? 'border-l-4 border-l-primary-400 bg-primary-50' : ''}`}
            >
              <div className="flex items-start gap-3">
                <span className="text-2xl">{TYPE_ICONS[n.type] || '📢'}</span>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <p className={`font-semibold text-gray-900 ${!n.is_read ? 'text-primary-700' : ''}`}>
                      <DynamicText text={n.title} />
                    </p>
                    <span className="text-xs text-gray-400">{formatDate(n.created_at)}</span>
                  </div>
                  <p className="text-sm text-gray-600 mt-0.5">
                    <DynamicText text={n.message} />
                  </p>
                </div>
                {!n.is_read && <div className="w-2.5 h-2.5 rounded-full bg-primary-500 flex-shrink-0 mt-1" />}
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}