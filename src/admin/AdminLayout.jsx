import { useState, useEffect } from 'react';
import { NavLink, Outlet, useNavigate, Navigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Briefcase, Building2, Users, FileText,
  BookOpen, LogOut, Menu, X, Bell, ChevronRight, Shield, Megaphone, Settings, Mail
} from 'lucide-react';
import s from './AdminLayout.module.css';

const navItems = [
  { path: '/admin',              label: 'Dashboard',         icon: LayoutDashboard, end: true },
  { path: '/admin/jobs',         label: "Ish e'lonlari",     icon: Briefcase },
  { path: '/admin/companies',    label: 'Kompaniyalar',      icon: Building2 },
  { path: '/admin/users',        label: 'Foydalanuvchilar',  icon: Users },
  { path: '/admin/applications', label: 'Arizalar',          icon: FileText },
  { path: '/admin/articles',     label: 'Maqolalar',         icon: BookOpen },
  { path: '/admin/banners',      label: 'Bannerlar',         icon: Megaphone },
  { path: '/admin/contacts',     label: 'Aloqa',             icon: Mail },
];

function getAdminUser() {
  try { return JSON.parse(localStorage.getItem('admin_user') || 'null'); }
  catch { return null; }
}

function isAdminUser(user) {
  return user?.role === 'admin' || user?.is_staff || user?.is_superuser;
}

function hasAdminSession() {
  return !!localStorage.getItem('access_token') && isAdminUser(getAdminUser());
}

function getPageLabel(pathname) {
  const item = navItems.find(n => n.end ? pathname === n.path : pathname.startsWith(n.path));
  return item?.label ?? 'Admin';
}

export default function AdminLayout() {
  const [sideOpen, setSideOpen] = useState(false);
  const [adminUser] = useState(getAdminUser);
  const navigate  = useNavigate();
  const location  = useLocation();

  const handleLogout = () => {
    if (!window.confirm('Admin paneldan chiqasizmi?')) return;
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('admin_user');
    localStorage.removeItem('user');
    navigate('/admin/login', { replace: true });
  };

  if (!hasAdminSession()) return <Navigate to="/admin/login" replace />;

  const initials = adminUser
    ? (`${adminUser.first_name?.[0] || ''}${adminUser.last_name?.[0] || ''}` || 'A').toUpperCase()
    : 'A';

  const pageLabel = getPageLabel(location.pathname);

  return (
    <div className={s.root}>
      {sideOpen && (
        <button type="button" className={s.overlay}
          onClick={() => setSideOpen(false)} aria-label="Yopish" />
      )}

      {/* ── Sidebar ── */}
      <aside className={`${s.sidebar} ${sideOpen ? s.sideOpen : ''}`}>
        {/* Brand */}
        <div className={s.brand}>
          <span className={s.brandIcon}><Shield size={20} color="#fff" /></span>
          <div>
            <span className={s.brandName}>AyolKaryera</span>
            <span className={s.brandSub}>Admin Panel</span>
          </div>
          <button className={s.sideClose} onClick={() => setSideOpen(false)}>
            <X size={18} />
          </button>
        </div>

        {/* Nav */}
        <nav className={s.nav}>
          {navItems.map(item => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.end}
                className={({ isActive }) => `${s.navItem} ${isActive ? s.navActive : ''}`}
                onClick={() => setSideOpen(false)}
              >
                <Icon size={17} />
                <span>{item.label}</span>
                <ChevronRight size={13} className={s.navArrow} />
              </NavLink>
            );
          })}
        </nav>

        {/* Admin info */}
        <div className={s.adminInfo}>
          <div className={s.adminAvtSmall}>{initials}</div>
          <div className={s.adminInfoText}>
            <span className={s.adminName}>
              {adminUser ? `${adminUser.first_name} ${adminUser.last_name}`.trim() || 'Admin' : 'Admin'}
            </span>
            <span className={s.adminEmail}>{adminUser?.email || ''}</span>
          </div>
        </div>

        <button className={s.logoutBtn} onClick={handleLogout}>
          <LogOut size={15} />
          <span>Chiqish</span>
        </button>
      </aside>

      {/* ── Main ── */}
      <div className={s.main}>
        {/* Topbar */}
        <header className={s.topbar}>
          <button className={s.menuBtn} onClick={() => setSideOpen(v => !v)}>
            <Menu size={20} />
          </button>

          <div className={s.topbarBreadcrumb}>
            <span>Admin</span>
            <span className={s.topbarSep}>/</span>
            <span>{pageLabel}</span>
          </div>

          <div className={s.topbarRight}>
            <button className={s.topbarBtn} title="Sozlamalar" onClick={() => navigate('/admin')}>
              <Settings size={17} />
            </button>
            <button className={s.topbarBtn} title="Bildirishnomalar">
              <Bell size={17} />
              <span className={s.notifDot} />
            </button>
            <div className={s.topbarDivider} />
            <div className={s.adminAvatarTop} title={adminUser?.email}>{initials}</div>
          </div>
        </header>

        {/* Content */}
        <main className={s.content}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
