import {
  Briefcase, Building2, Users, FileText, TrendingUp,
  TrendingDown, Eye, CheckCircle, Clock, XCircle,
  BarChart3, ArrowUpRight, Calendar, Star, RefreshCw
} from 'lucide-react';
import { useApi, api } from '../../hooks/useApi';
import s from './Dashboard.module.css';

const APP_STATUS_MAP = {
  pending:   { label: 'Yuborildi',          color: '#64748b', bg: '#f1f5f9', icon: Clock },
  review:    { label: "Ko'rib chiqilmoqda", color: '#f59e0b', bg: '#fffbeb', icon: Eye },
  interview: { label: 'Suhbat',             color: '#3b82f6', bg: '#eff6ff', icon: Star },
  accepted:  { label: 'Qabul qilindi',      color: '#10b981', bg: '#ecfdf5', icon: CheckCircle },
  rejected:  { label: 'Rad etildi',         color: '#ef4444', bg: '#fef2f2', icon: XCircle },
};

export default function Dashboard() {
  const { data: jobsResp,    reload: reloadJobs }    = useApi(() => api.get('/api/jobs/?page_size=100'));
  const { data: companiesResp, reload: reloadComps } = useApi(() => api.get('/api/companies/?page_size=100'));
  const { data: appsResp,    reload: reloadApps }    = useApi(() => api.get('/api/applications/?page_size=200&scope=all'));
  const { data: usersResp,   reload: reloadUsers }   = useApi(() => api.get('/api/auth/users/?page_size=200'));

  const reloadAll = () => { reloadJobs(); reloadComps(); reloadApps(); reloadUsers(); };

  const jobs        = jobsResp?.results      ?? [];
  const companies   = companiesResp?.results ?? [];
  const applications = appsResp?.results     ?? [];
  const users       = usersResp?.results     ?? [];

  const totalJobs  = jobsResp?.count      ?? jobs.length;
  const totalComps = companiesResp?.count ?? companies.length;
  const totalApps  = appsResp?.count      ?? applications.length;
  const totalUsers = usersResp?.count     ?? users.length;

  const STATS = [
    { label: "Ish e'lonlari", value: totalJobs,  change: '+12%', up: true,  icon: Briefcase,  color: '#e91e8c', bg: '#fdf2f8' },
    { label: 'Kompaniyalar',  value: totalComps, change: '+5%',  up: true,  icon: Building2,  color: '#8b5cf6', bg: '#f5f3ff' },
    { label: 'Foydalanuvchilar', value: totalUsers, change: '+23%', up: true, icon: Users, color: '#3b82f6', bg: '#eff6ff' },
    { label: 'Jami arizalar', value: totalApps,  change: '-3%',  up: false, icon: FileText,   color: '#10b981', bg: '#ecfdf5' },
  ];

  const appByStatus = applications.reduce((acc, a) => {
    acc[a.status] = (acc[a.status] || 0) + 1;
    return acc;
  }, {});

  const recentApps = [...applications].slice(0, 5);
  const recentJobs = [...jobs].slice(0, 5);

  const formatDate = (dt) => dt ? new Date(dt).toLocaleDateString('uz-UZ') : '';

  return (
    <div className={s.page}>
      <div className={s.pageHeader}>
        <div>
          <h1 className={s.pageTitle}>Dashboard</h1>
          <p className={s.pageSub}>AyolKaryera platformasi statistikasi</p>
        </div>
        <button
          style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '9px 16px', border: '1.5px solid #e2e8f0', borderRadius: 10, background: '#fff', color: '#475569', cursor: 'pointer', fontSize: 13, fontWeight: 600, boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}
          onClick={reloadAll}
        >
          <RefreshCw size={14} /> Yangilash
        </button>
      </div>

      <div className={s.statsGrid}>
        {STATS.map((st) => {
          const Icon = st.icon;
          return (
            <div key={st.label} className={s.statCard}>
              <div className={s.statLeft}>
                <span className={s.statLabel}>{st.label}</span>
                <span className={s.statValue}>{st.value.toLocaleString()}</span>
                <span className={`${s.statChange} ${st.up ? s.statUp : s.statDown}`}>
                  {st.up ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                  {st.change}
                </span>
              </div>
              <div className={s.statIcon} style={{ background: st.bg }}>
                <Icon size={22} color={st.color} />
              </div>
            </div>
          );
        })}
      </div>

      <div className={s.bodyGrid}>
        {/* Application statuses */}
        <div className={s.card}>
          <div className={s.cardHeader}>
            <h2 className={s.cardTitle}><BarChart3 size={16} /> Ariza holatlari</h2>
          </div>
          <div className={s.statusList}>
            {Object.entries(APP_STATUS_MAP).map(([key, cfg]) => {
              const count = appByStatus[key] || 0;
              const pct   = totalApps > 0 ? Math.round((count / totalApps) * 100) : 0;
              const Icon  = cfg.icon;
              return (
                <div key={key} className={s.statusRow}>
                  <div className={s.statusLeft}>
                    <span className={s.statusDot} style={{ background: cfg.color }} />
                    <Icon size={13} color={cfg.color} />
                    <span className={s.statusLabel}>{cfg.label}</span>
                  </div>
                  <div className={s.statusRight}>
                    <div className={s.progressBar}>
                      <div className={s.progressFill} style={{ width: `${pct}%`, background: cfg.color }} />
                    </div>
                    <span className={s.statusCount}>{count}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent applications */}
        <div className={s.card}>
          <div className={s.cardHeader}>
            <h2 className={s.cardTitle}><Calendar size={16} /> So'nggi arizalar</h2>
            <a href="/admin/applications" className={s.cardMore}>Barchasi <ArrowUpRight size={13} /></a>
          </div>
          <div className={s.appList}>
            {recentApps.map(app => {
              const jd  = app.job_detail ?? {};
              const cd  = jd.company_detail ?? {};
              const cfg = APP_STATUS_MAP[app.status];
              return (
                <div key={app.id} className={s.appRow}>
                  <div className={s.appLogo} style={{ background: cd.logo_color ?? '#e91e8c' }}>
                    <span style={{ color: cd.text_color ?? '#fff', fontSize: 9, fontWeight: 800 }}>{cd.logo_text}</span>
                  </div>
                  <div className={s.appInfo}>
                    <span className={s.appTitle}>{jd.title ?? `Ariza #${app.id}`}</span>
                    <span className={s.appMeta}>{cd.name ?? '—'} · {formatDate(app.applied_at)}</span>
                  </div>
                  <span className={s.statusBadge} style={{ color: cfg?.color, background: cfg?.bg }}>
                    {cfg?.label}
                  </span>
                </div>
              );
            })}
            {recentApps.length === 0 && <p style={{ color: '#94a3b8', fontSize: 13, padding: '12px 0' }}>Arizalar yo'q</p>}
          </div>
        </div>

        {/* Recent jobs */}
        <div className={s.card}>
          <div className={s.cardHeader}>
            <h2 className={s.cardTitle}><Briefcase size={16} /> So'nggi ishlar</h2>
            <a href="/admin/jobs" className={s.cardMore}>Barchasi <ArrowUpRight size={13} /></a>
          </div>
          <div className={s.appList}>
            {recentJobs.map(job => {
              const c = job.company_detail ?? {};
              return (
                <div key={job.id} className={s.appRow}>
                  <div className={s.appLogo} style={{ background: c.logo_color ?? '#e91e8c' }}>
                    <span style={{ color: c.text_color ?? '#fff', fontSize: 9, fontWeight: 800 }}>{c.logo_text}</span>
                  </div>
                  <div className={s.appInfo}>
                    <span className={s.appTitle}>{job.title}</span>
                    <span className={s.appMeta}>{c.name ?? '—'} · {job.location}</span>
                  </div>
                  {job.is_featured && <span className={s.newBadge}>Yangi</span>}
                </div>
              );
            })}
            {recentJobs.length === 0 && <p style={{ color: '#94a3b8', fontSize: 13, padding: '12px 0' }}>Ishlar yo'q</p>}
          </div>
        </div>

        {/* Top companies */}
        <div className={s.card}>
          <div className={s.cardHeader}>
            <h2 className={s.cardTitle}><Building2 size={16} /> Top kompaniyalar</h2>
            <a href="/admin/companies" className={s.cardMore}>Barchasi <ArrowUpRight size={13} /></a>
          </div>
          <div className={s.appList}>
            {companies.slice(0, 5).map(c => (
              <div key={c.id} className={s.appRow}>
                <div className={s.appLogo} style={{ background: c.logo_color }}>
                  <span style={{ color: c.text_color, fontSize: (c.logo_text?.length ?? 0) > 3 ? 8 : 10, fontWeight: 800 }}>
                    {c.logo_text}
                  </span>
                </div>
                <div className={s.appInfo}>
                  <span className={s.appTitle}>{c.name}</span>
                  <span className={s.appMeta}>{c.industry} · {c.jobs_count ?? 0} ta ish</span>
                </div>
                <div className={s.ratingBadge}>
                  <Star size={11} fill="#f59e0b" color="#f59e0b" />
                  {c.rating}
                </div>
              </div>
            ))}
            {companies.length === 0 && <p style={{ color: '#94a3b8', fontSize: 13, padding: '12px 0' }}>Kompaniyalar yo'q</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
