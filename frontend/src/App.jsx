import React, { useEffect, Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import useAuthStore from './store/authStore';
import useLanguageStore from './store/languageStore';
import Layout from './components/layout/Layout';
import Spinner from './components/ui/Spinner';

// Public Pages
const Home = lazy(() => import('./pages/public/Home'));
const About = lazy(() => import('./pages/public/About'));
const HowItWorks = lazy(() => import('./pages/public/HowItWorks'));
const Contact = lazy(() => import('./pages/public/Contact'));
const SuccessStories = lazy(() => import('./pages/public/SuccessStories'));
const Login = lazy(() => import('./pages/auth/Login'));
const Register = lazy(() => import('./pages/auth/Register'));

// Farmer Pages
const FarmerDashboard = lazy(() => import('./pages/farmer/Dashboard'));
const SearchWorkers = lazy(() => import('./pages/farmer/SearchWorkers'));
const SearchTeams = lazy(() => import('./pages/farmer/SearchTeams'));
const PostJob = lazy(() => import('./pages/farmer/PostJob'));
const EmergencyHiring = lazy(() => import('./pages/farmer/EmergencyHiring'));
const FarmerBookings = lazy(() => import('./pages/farmer/Bookings'));
const FarmerNotifications = lazy(() => import('./pages/farmer/Notifications'));
const FarmerProfile = lazy(() => import('./pages/farmer/Profile'));
const Complaints = lazy(() => import('./pages/public/Complaints'));

// Worker Pages
const WorkerDashboard = lazy(() => import('./pages/worker/Dashboard'));
const WorkerProfile = lazy(() => import('./pages/worker/Profile'));
const WorkerAvailability = lazy(() => import('./pages/worker/Availability'));
const WorkerRequests = lazy(() => import('./pages/worker/Requests'));
const WorkerEarnings = lazy(() => import('./pages/worker/Earnings'));
const WorkerRatings = lazy(() => import('./pages/worker/Ratings'));
const WorkerHistory = lazy(() => import('./pages/worker/History'));

// Team Leader Pages
const TeamDashboard = lazy(() => import('./pages/team/TeamDashboard'));
const ManageTeam = lazy(() => import('./pages/team/ManageTeam'));
const BulkRequests = lazy(() => import('./pages/team/BulkRequests'));
const TeamEarnings = lazy(() => import('./pages/team/TeamEarnings'));

// Admin Pages
const AdminPanel = lazy(() => import('./pages/admin/AdminPanel'));

// Worker Public Profile
const WorkerPublicProfile = lazy(() => import('./pages/public/WorkerPublicProfile'));
const TeamPublicProfile = lazy(() => import('./pages/public/TeamPublicProfile'));

const ProtectedRoute = ({ children, roles }) => {
  const { isAuthenticated, user } = useAuthStore();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user?.role)) return <Navigate to="/" replace />;
  return children;
};

const AuthRoute = ({ children }) => {
  const { isAuthenticated } = useAuthStore();
  return isAuthenticated ? <Navigate to="/dashboard" replace /> : children;
};

const DashboardRedirect = () => {
  const { user } = useAuthStore();
  if (!user) return <Navigate to="/login" replace />;
  const routes = {
    farmer: '/farmer/dashboard',
    worker: '/worker/dashboard',
    team_leader: '/team/dashboard',
    admin: '/admin',
  };
  return <Navigate to={routes[user.role] || '/login'} replace />;
};

export default function App() {
  const { fetchMe } = useAuthStore();
  const { language } = useLanguageStore();

  useEffect(() => {
    fetchMe();
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  return (
    <Suspense fallback={<div className="flex items-center justify-center min-h-screen"><Spinner size="lg" /></div>}>
      <Routes>
        <Route path="/" element={<Layout />}>
          {/* Public */}
          <Route index element={<Home />} />
          <Route path="about" element={<About />} />
          <Route path="how-it-works" element={<HowItWorks />} />
          <Route path="contact" element={<Contact />} />
          <Route path="success-stories" element={<SuccessStories />} />
          <Route path="worker/:id" element={<WorkerPublicProfile />} />
          <Route path="team/:id" element={<TeamPublicProfile />} />

          {/* Auth */}
          <Route path="login" element={<AuthRoute><Login /></AuthRoute>} />
          <Route path="register" element={<AuthRoute><Register /></AuthRoute>} />
          <Route path="dashboard" element={<ProtectedRoute><DashboardRedirect /></ProtectedRoute>} />

          {/* Farmer */}
          <Route path="farmer/dashboard" element={<ProtectedRoute roles={['farmer']}><FarmerDashboard /></ProtectedRoute>} />
          <Route path="farmer/search-workers" element={<ProtectedRoute roles={['farmer']}><SearchWorkers /></ProtectedRoute>} />
          <Route path="farmer/search-teams" element={<ProtectedRoute roles={['farmer']}><SearchTeams /></ProtectedRoute>} />
          <Route path="farmer/post-job" element={<ProtectedRoute roles={['farmer']}><PostJob /></ProtectedRoute>} />
          <Route path="farmer/emergency" element={<ProtectedRoute roles={['farmer']}><EmergencyHiring /></ProtectedRoute>} />
          <Route path="farmer/bookings" element={<ProtectedRoute roles={['farmer']}><FarmerBookings /></ProtectedRoute>} />
          <Route path="farmer/notifications" element={<ProtectedRoute roles={['farmer']}><FarmerNotifications /></ProtectedRoute>} />
          <Route path="farmer/profile" element={<ProtectedRoute roles={['farmer']}><FarmerProfile /></ProtectedRoute>} />

          {/* Shared Protected Routes */}
          <Route path="notifications" element={<ProtectedRoute><FarmerNotifications /></ProtectedRoute>} />
          <Route path="complaints" element={<ProtectedRoute><Complaints /></ProtectedRoute>} />
          <Route path="worker/notifications" element={<ProtectedRoute roles={['worker', 'team_leader']}><FarmerNotifications /></ProtectedRoute>} />
          <Route path="team/notifications" element={<ProtectedRoute roles={['team_leader']}><FarmerNotifications /></ProtectedRoute>} />
          <Route path="admin/notifications" element={<ProtectedRoute roles={['admin']}><FarmerNotifications /></ProtectedRoute>} />

          {/* Worker */}
          <Route path="worker/dashboard" element={<ProtectedRoute roles={['worker','team_leader']}><WorkerDashboard /></ProtectedRoute>} />
          <Route path="worker/profile" element={<ProtectedRoute roles={['worker','team_leader']}><WorkerProfile /></ProtectedRoute>} />
          <Route path="worker/availability" element={<ProtectedRoute roles={['worker','team_leader']}><WorkerAvailability /></ProtectedRoute>} />
          <Route path="worker/requests" element={<ProtectedRoute roles={['worker','team_leader']}><WorkerRequests /></ProtectedRoute>} />
          <Route path="worker/earnings" element={<ProtectedRoute roles={['worker','team_leader']}><WorkerEarnings /></ProtectedRoute>} />
          <Route path="worker/ratings" element={<ProtectedRoute roles={['worker','team_leader']}><WorkerRatings /></ProtectedRoute>} />
          <Route path="worker/history" element={<ProtectedRoute roles={['worker','team_leader']}><WorkerHistory /></ProtectedRoute>} />

          {/* Team Leader */}
          <Route path="team/dashboard" element={<ProtectedRoute roles={['team_leader']}><TeamDashboard /></ProtectedRoute>} />
          <Route path="team/manage" element={<ProtectedRoute roles={['team_leader']}><ManageTeam /></ProtectedRoute>} />
          <Route path="team/bulk-requests" element={<ProtectedRoute roles={['team_leader']}><BulkRequests /></ProtectedRoute>} />
          <Route path="team/earnings" element={<ProtectedRoute roles={['team_leader']}><TeamEarnings /></ProtectedRoute>} />


          {/* Admin */}
          <Route path="admin/*" element={<ProtectedRoute roles={['admin']}><AdminPanel /></ProtectedRoute>} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
