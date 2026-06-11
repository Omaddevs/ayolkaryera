import { useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { forceUnlockScroll } from './utils/scrollLock';
import AppLayout from './components/layout/AppLayout';
import Home from './pages/Home';
import Jobs from './pages/Jobs';
import CV from './pages/CV';
import Saved from './pages/Saved';
import Applications from './pages/Applications';
import Messages from './pages/Messages';
import Companies from './pages/Companies';
import Advice from './pages/Advice';
import Settings from './pages/Settings';
import Contact from './pages/Contact';
import Login from './pages/Login';
import Register from './pages/Register';

import AdminLogin from './admin/AdminLogin';
import AdminLayout from './admin/AdminLayout';
import Dashboard from './admin/pages/Dashboard';
import AdminJobs from './admin/pages/AdminJobs';
import AdminCompanies from './admin/pages/AdminCompanies';
import AdminUsers from './admin/pages/AdminUsers';
import AdminApplications from './admin/pages/AdminApplications';
import AdminArticles from './admin/pages/AdminArticles';
import AdminBanners from './admin/pages/AdminBanners';
import AdminContacts from './admin/pages/AdminContacts';

function ScrollReset() {
  const { pathname } = useLocation();
  useEffect(() => { forceUnlockScroll(); }, [pathname]);
  return null;
}

export default function App() {
  return (
    <>
      <ScrollReset />
      <Routes>
      {/* ── Admin panel (before AppLayout catch-all) ── */}
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route path="/admin" element={<AdminLayout />}>
        <Route index              element={<Dashboard />} />
        <Route path="jobs"        element={<AdminJobs />} />
        <Route path="companies"   element={<AdminCompanies />} />
        <Route path="users"       element={<AdminUsers />} />
        <Route path="applications"element={<AdminApplications />} />
        <Route path="articles"    element={<AdminArticles />} />
        <Route path="banners"     element={<AdminBanners />} />
        <Route path="contacts"    element={<AdminContacts />} />
      </Route>

      {/* ── Auth pages (standalone, no sidebar) ── */}
      <Route path="/login"    element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* ── User-facing app ── */}
      <Route element={<AppLayout />}>
        <Route path="/"             element={<Home />} />
        <Route path="/jobs"         element={<Jobs />} />
        <Route path="/cv"           element={<CV />} />
        <Route path="/saved"        element={<Saved />} />
        <Route path="/applications" element={<Applications />} />
        <Route path="/messages"     element={<Messages />} />
        <Route path="/companies"    element={<Companies />} />
        <Route path="/advice"       element={<Advice />} />
        <Route path="/contact"      element={<Contact />} />
        <Route path="/settings"     element={<Settings />} />
        <Route path="*"             element={<Home />} />
      </Route>
    </Routes>
    </>
  );
}
