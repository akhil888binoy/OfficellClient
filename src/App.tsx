
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { lazy, Suspense, useEffect, useState, type ReactNode } from 'react';
import axios from 'axios';
import LandscapePrompt from './components/common/LandScapePrompt';
import { Slide, ToastContainer } from 'react-toastify';

const FeedPage = lazy(() => import('./pages/FeedPage').then(m => ({ default: m.FeedPage })));
const CompaniesPage = lazy(() => import('./pages/CompaniesPage').then(m => ({ default: m.CompaniesPage })));
const CompanyDetailsPage = lazy(() => import('./pages/CompanyDetailsPage').then(m => ({ default: m.CompanyDetailsPage })));
const VentDetailsPage = lazy(() => import('./pages/VentDetailsPage').then(m => ({ default: m.VentDetailsPage })));
const ProfilePage = lazy(() => import('./pages/ProfilePage').then(m => ({ default: m.ProfilePage })));
const AdminReportsPage = lazy(() => import('./pages/AdminReportsPage').then(m => ({ default: m.AdminReportsPage })));
const LandingPage = lazy(() => import('./pages/LandingPage').then(m => ({ default: m.LandingPage })));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const SettingsPage = lazy(() => import('./pages/SettingsPage'));
const NotificationsPage = lazy(() => import('./pages/NotificationsPage'));
const RegisterCompanyPage = lazy(() => import('./pages/RegisterCompanyPage'));
const AddUsernamePage = lazy(() => import('./pages/AddUsernamePage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));
const SessionExpiredPage = lazy(() => import('./pages/SessionExpiredPage'));

function RequireAuth({ children }: { children: ReactNode }) {
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    axios.get(`${import.meta.env.VITE_API}/profile`, { withCredentials: true, signal: controller.signal })
      .then(() => setAuthenticated(true))
      .catch(error => { if (!axios.isCancel(error)) setAuthenticated(false); });
    return () => controller.abort();
  }, []);
  if (authenticated === null) return <div className="min-h-screen bg-[#020817]" aria-label="Checking session" />;
  return authenticated ? children : <Navigate to="/sessionexpired" replace />;
}

function App() {

  return (
    <>
      <LandscapePrompt />
      <ToastContainer position="bottom-center" theme="dark" autoClose={3000} hideProgressBar icon={false} closeButton={false} transition={Slide} closeOnClick pauseOnHover draggable={false} limit={2} />
      <BrowserRouter>
      <Suspense fallback={<div className="min-h-screen bg-[#020817]" aria-label="Loading page" />}>
      <Routes>
        <Route path="/" element={<LandingPage></LandingPage>} ></Route>
        <Route path="/login" element={<LoginPage></LoginPage>} ></Route>
        <Route path="/username" element={<AddUsernamePage></AddUsernamePage>} ></Route>
        <Route path="/feed" element={<RequireAuth><FeedPage /></RequireAuth>} />
        <Route path="/trending" element={<Navigate to="/feed?sort=hot" replace />} />
        <Route path="/companies" element={<RequireAuth><CompaniesPage /></RequireAuth>} />
        <Route path="/companies/:id" element={<RequireAuth><CompanyDetailsPage /></RequireAuth>} />
        <Route path="/companies/register" element={<RequireAuth><RegisterCompanyPage /></RequireAuth>} />
        <Route path="/vent/:id" element={<RequireAuth><VentDetailsPage /></RequireAuth>} />
        <Route path="/profile" element={<RequireAuth><ProfilePage /></RequireAuth>} />
        <Route path="/settings" element={<RequireAuth><SettingsPage /></RequireAuth>} />
        <Route path="/notifications" element={<RequireAuth><NotificationsPage /></RequireAuth>} />
        <Route path="/sessionexpired" element={ <SessionExpiredPage></SessionExpiredPage>} ></Route>       
        <Route path="/admin/reports" element={<AdminReportsPage></AdminReportsPage>} ></Route>       
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
      </Suspense>
      </BrowserRouter>
    </>
  
  );
}

export default App;
