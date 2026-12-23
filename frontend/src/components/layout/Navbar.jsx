import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import useAuthStore from '../../store/authStore';
import useLanguageStore from '../../store/languageStore';
import { LANGUAGES } from '../../utils/helpers';

const menuVariants = {
  hidden: { opacity: 0, y: -10 },
  visible: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -10 },
};

const ROLE_LINKS = {
  farmer: [
    ['/farmer/dashboard', 'dashboard'],
    ['/farmer/search-workers', 'searchWorkers'],
    ['/farmer/search-teams', 'teams'],
    ['/farmer/post-job', 'postJob'],
    ['/farmer/emergency', 'emergency', '🚨 '],
    ['/farmer/bookings', 'bookings'],
  ],
  worker: [
    ['/worker/dashboard', 'dashboard'],
    ['/worker/availability', 'availability'],
    ['/worker/requests', 'requests'],
    ['/worker/earnings', 'earnings'],
  ],
  team_leader: [
    ['/team/dashboard', 'dashboard'],
    ['/team/manage', 'myTeam'],
    ['/team/bulk-requests', 'requests'],
    ['/worker/availability', 'availability'],
  ],
  admin: [['/admin', 'adminPanel']],
};

const PUBLIC_LINKS = [
  ['/', 'home'],
  ['/about', 'about'],
  ['/how-it-works', 'howItWorks'],
  ['/contact', 'contact'],
];

export default function Navbar() {
  const { isAuthenticated, user, logout } = useAuthStore();
  const { language, setLanguage, t } = useLanguageStore();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const rawLinks = isAuthenticated ? (ROLE_LINKS[user?.role] || []) : PUBLIC_LINKS;
  const navLinks = rawLinks.map(([to, key, prefix = '']) => ({ to, label: `${prefix}${t(key)}` }));
  const profilePath = user?.role === 'farmer' ? '/farmer/profile' : ['worker', 'team_leader'].includes(user?.role) ? '/worker/profile' : null;
  const notifPath = '/notifications';

  const handleLogout = () => {
    logout();
    navigate('/');
    setProfileOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-gray-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-9 h-9 gradient-green rounded-xl flex items-center justify-center text-white font-bold text-lg">ग्र</div>
            <div>
              <div className="font-bold text-primary-700 text-lg leading-none">GramRozgar</div>
              <div className="text-xs text-gray-400 leading-none">ग्रामरोजगार</div>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map(l => (
              <Link
                key={l.to}
                to={l.to}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${pathname === l.to ? 'bg-primary-50 text-primary-700' : 'text-gray-600 hover:text-primary-600 hover:bg-gray-50'}`}
              >
                {l.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <select
              value={language}
              onChange={e => setLanguage(e.target.value)}
              className="text-xs border border-gray-200 rounded-lg px-2 py-1.5 bg-white text-gray-600 cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary-400"
            >
              {LANGUAGES.map(l => <option key={l.value} value={l.value}>{l.label}</option>)}
            </select>

            {isAuthenticated ? (
              <div className="relative">
                <button
                  onClick={() => setProfileOpen(o => !o)}
                  className="flex items-center gap-2 bg-primary-50 text-primary-700 px-3 py-1.5 rounded-xl text-sm font-medium hover:bg-primary-100 transition-colors"
                >
                  <div className="w-7 h-7 bg-primary-600 rounded-full flex items-center justify-center text-white text-xs font-bold">
                    {user?.name?.[0]?.toUpperCase()}
                  </div>
                  <span className="hidden sm:block max-w-[100px] truncate">{user?.name}</span>
                  <span className="text-xs">▾</span>
                </button>

                <AnimatePresence>
                  {profileOpen && (
                    <motion.div
                      variants={menuVariants} initial="hidden" animate="visible" exit="exit"
                      className="absolute right-0 mt-2 w-48 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden z-50"
                    >
                      <div className="px-4 py-3 border-b border-gray-100">
                        <p className="text-sm font-semibold text-gray-900 truncate">{user?.name}</p>
                        <p className="text-xs text-gray-400 capitalize">{user?.role?.replace('_', ' ')}</p>
                      </div>
                      {profilePath && (
                        <Link to={profilePath} onClick={() => setProfileOpen(false)} className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50">
                          👤 {t('myProfile')}
                        </Link>
                      )}
                      <Link to={notifPath} onClick={() => setProfileOpen(false)} className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50">
                        🔔 {t('notifications')}
                      </Link>
                      {user?.role !== 'admin' && (
                        <Link to="/complaints" onClick={() => setProfileOpen(false)} className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50">
                          ⚠️ {t('complaints')}
                        </Link>
                      )}
                      <button onClick={handleLogout} className="w-full text-left flex items-center gap-2 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50">
                        🚪 {t('logout')}
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/login" className="text-sm font-medium text-gray-600 hover:text-primary-600 px-3 py-2">{t('login')}</Link>
                <Link to="/register" className="btn-primary text-sm py-2 px-4">{t('register')}</Link>
              </div>
            )}

            <button onClick={() => setMobileOpen(o => !o)} className="md:hidden p-2 rounded-lg text-gray-600 hover:bg-gray-100">
              {mobileOpen ? '✕' : '☰'}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {mobileOpen && (
            <motion.nav
              initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
              className="md:hidden border-t border-gray-100 py-3 flex flex-col gap-1 overflow-hidden"
            >
              {navLinks.map(l => (
                <Link
                  key={l.to}
                  to={l.to}
                  onClick={() => setMobileOpen(false)}
                  className={`px-4 py-2.5 rounded-xl text-sm font-medium ${pathname === l.to ? 'bg-primary-50 text-primary-700' : 'text-gray-700 hover:bg-gray-50'}`}
                >
                  {l.label}
                </Link>
              ))}
              {!isAuthenticated && (
                <div className="flex gap-2 mt-2 px-1">
                  <Link to="/login" onClick={() => setMobileOpen(false)} className="flex-1 btn-secondary text-center text-sm py-2">{t('login')}</Link>
                  <Link to="/register" onClick={() => setMobileOpen(false)} className="flex-1 btn-primary text-center text-sm py-2">{t('register')}</Link>
                </div>
              )}
            </motion.nav>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}