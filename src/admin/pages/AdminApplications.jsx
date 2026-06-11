import { useState } from 'react';
import { Search, X, Eye, Check, ChevronDown, RefreshCw, AlertCircle } from 'lucide-react';
import { useApi, api } from '../../hooks/useApi';
import s from './AdminApplications.module.css';

const STATUS_MAP = {
  pending:   { label: 'Yuborildi',          color: '#64748b', bg: '#f1f5f9' },
  review:    { label: "Ko'rib chiqilmoqda", color: '#f59e0b', bg: '#fffbeb' },
  interview: { label: 'Suhbat',             color: '#3b82f6', bg: '#eff6ff' },
  accepted:  { label: 'Qabul qilindi',      color: '#10b981', bg: '#ecfdf5' },
  rejected:  { label: 'Rad etildi',         color: '#ef4444', bg: '#fef2f2' },
};

export default function AdminApplications() {
  const { data: resp, loading, error, reload } = useApi(() => api.get('/api/applications/?page_size=200&scope=all'));

  const apps = resp?.results ?? [];
  const totalCount = resp?.count ?? apps.length;

  const [search,       setSearch]       = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selected,     setSelected]     = useState(null);

  const filtered = apps.filter(a => {
    const jobTitle   = a.job_detail?.title ?? '';
    const companyName = a.job_detail?.company_detail?.name ?? '';
    const userName   = a.user_name ?? a.user_email ?? '';
    const q = search.toLowerCase();
    const matchQ = jobTitle.toLowerCase().includes(q) ||
                   companyName.toLowerCase().includes(q) ||
                   userName.toLowerCase().includes(q);
    const matchS = statusFilter === 'all' || a.status === statusFilter;
    return matchQ && matchS;
  });

  const changeStatus = async (id, newStatus) => {
    try {
      await api.patch(`/api/applications/${id}/update_status/`, { status: newStatus });
      reload();
      if (selected?.id === id) {
        setSelected(prev => ({ ...prev, status: newStatus }));
      }
    } catch (e) {
      alert('Holat yangilashda xatolik: ' + JSON.stringify(e));
    }
  };

  const formatDate = (dt) => dt ? new Date(dt).toLocaleDateString('uz-UZ') : '';

  if (loading) return <LoadingState />;
  if (error)   return <ErrorState msg={error} onRetry={reload} />;

  return (
    <div className={s.page}>
      <div className={s.header}>
        <div>
          <h1 className={s.title}>Arizalar</h1>
          <p className={s.sub}>{totalCount} ta ariza · backend bilan sinxronlashtirilgan</p>
        </div>
        <button className={s.reloadBtn} onClick={reload} title="Yangilash">
          <RefreshCw size={15} />
        </button>
      </div>

      <div className={s.toolbar}>
        <div className={s.searchBox}>
          <Search size={14} />
          <input className={s.searchIn} placeholder="Ish nomi, kompaniya yoki ariza beruvchi..."
            value={search} onChange={e => setSearch(e.target.value)} />
          {search && <button onClick={() => setSearch('')}><X size={13} /></button>}
        </div>
        <div className={s.statusTabs}>
          {['all', ...Object.keys(STATUS_MAP)].map(key => (
            <button
              key={key}
              className={`${s.statusTab} ${statusFilter === key ? s.statusActive : ''}`}
              onClick={() => setStatusFilter(key)}
              style={statusFilter === key && key !== 'all'
                ? { background: STATUS_MAP[key]?.color, color: '#fff', borderColor: STATUS_MAP[key]?.color }
                : {}}
            >
              {key === 'all' ? 'Barchasi' : STATUS_MAP[key]?.label}
            </button>
          ))}
        </div>
      </div>

      <div className={s.body}>
        <div className={s.tableWrap}>
          <table className={s.table}>
            <thead>
              <tr>
                <th>Ish e'loni</th>
                <th>Kompaniya</th>
                <th>Ariza beruvchi</th>
                <th>Sana</th>
                <th>Holat</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(app => {
                const jd  = app.job_detail ?? {};
                const cd  = jd.company_detail ?? {};
                const cfg = STATUS_MAP[app.status];
                return (
                  <tr key={app.id} className={selected?.id === app.id ? s.rowActive : ''}>
                    <td>
                      <div className={s.appCell}>
                        <div className={s.appLogo} style={{ background: cd.logo_color ?? '#e91e8c' }}>
                          <span style={{ color: cd.text_color ?? '#fff', fontSize: 9, fontWeight: 800 }}>
                            {cd.logo_text}
                          </span>
                        </div>
                        <span className={s.appTitle}>{jd.title ?? `Ariza #${app.id}`}</span>
                      </div>
                    </td>
                    <td className={s.muted}>{cd.name ?? '—'}</td>
                    <td className={s.muted}>{app.user_name || app.user_email || '—'}</td>
                    <td className={s.muted}>{formatDate(app.applied_at)}</td>
                    <td>
                      <StatusSelect
                        value={app.status}
                        onChange={v => changeStatus(app.id, v)}
                        cfg={cfg}
                      />
                    </td>
                    <td>
                      <button
                        className={s.viewBtn}
                        onClick={() => setSelected(selected?.id === app.id ? null : app)}
                        title="Ko'rish"
                      >
                        <Eye size={14} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className={s.empty}><Search size={32} /><p>Hech narsa topilmadi</p></div>
          )}
        </div>

        {selected && (
          <div className={s.detail}>
            <div className={s.detailHeader}>
              <div className={s.detailLogo} style={{ background: selected.job_detail?.company_detail?.logo_color ?? '#e91e8c' }}>
                <span style={{ color: selected.job_detail?.company_detail?.text_color ?? '#fff', fontSize: 12, fontWeight: 800 }}>
                  {selected.job_detail?.company_detail?.logo_text}
                </span>
              </div>
              <div>
                <h3 className={s.detailTitle}>{selected.job_detail?.title ?? `Ariza #${selected.id}`}</h3>
                <p className={s.detailCompany}>{selected.job_detail?.company_detail?.name ?? '—'}</p>
              </div>
              <button className={s.detailClose} onClick={() => setSelected(null)}><X size={16} /></button>
            </div>
            <div className={s.detailBody}>
              <div className={s.detailRow}>
                <span className={s.detailLabel}>Ariza beruvchi</span>
                <span>{selected.user_name || selected.user_email || '—'}</span>
              </div>
              <div className={s.detailRow}>
                <span className={s.detailLabel}>Joylashuv</span>
                <span>{selected.job_detail?.location ?? '—'}</span>
              </div>
              <div className={s.detailRow}>
                <span className={s.detailLabel}>Ariza sanasi</span>
                <span>{formatDate(selected.applied_at)}</span>
              </div>
              {selected.next_step && (
                <div className={s.detailRow}>
                  <span className={s.detailLabel}>Keyingi qadam</span>
                  <span className={s.nextStep}>{selected.next_step}</span>
                </div>
              )}
              <div className={s.detailRow}>
                <span className={s.detailLabel}>Holat</span>
                <StatusSelect
                  value={selected.status}
                  onChange={v => changeStatus(selected.id, v)}
                  cfg={STATUS_MAP[selected.status]}
                />
              </div>
              {selected.cover_letter && (
                <div className={s.detailNotes}>
                  <span className={s.detailLabel}>Motivatsiya xati</span>
                  <p>{selected.cover_letter}</p>
                </div>
              )}
              {selected.notes && (
                <div className={s.detailNotes}>
                  <span className={s.detailLabel}>Izohlar</span>
                  <p>{selected.notes}</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function StatusSelect({ value, onChange, cfg }) {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ position: 'relative', display: 'inline-block' }}>
      <button
        style={{
          display: 'flex', alignItems: 'center', gap: 5,
          padding: '4px 10px', border: 'none', borderRadius: 99,
          fontSize: 11, fontWeight: 600, cursor: 'pointer',
          color: cfg?.color, background: cfg?.bg,
        }}
        onClick={() => setOpen(v => !v)}
      >
        {cfg?.label}
        <ChevronDown size={11} />
      </button>
      {open && (
        <>
          <div style={{ position: 'fixed', inset: 0, zIndex: 49 }} onClick={() => setOpen(false)} />
          <div style={{
            position: 'absolute', top: 'calc(100% + 4px)', left: 0,
            background: '#fff', border: '1.5px solid #e2e8f0', borderRadius: 10,
            boxShadow: '0 8px 24px rgba(0,0,0,0.12)', zIndex: 50, overflow: 'hidden', minWidth: 160,
          }}>
            {Object.entries(STATUS_MAP).map(([key, c]) => (
              <button
                key={key}
                style={{
                  display: 'flex', alignItems: 'center', gap: 8,
                  width: '100%', padding: '8px 12px', border: 'none',
                  background: key === value ? c.bg : 'transparent',
                  cursor: 'pointer', fontSize: 12, fontWeight: 600,
                  color: key === value ? c.color : '#475569',
                  textAlign: 'left',
                }}
                onClick={() => { onChange(key); setOpen(false); }}
              >
                {key === value && <Check size={12} />}
                {c.label}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function LoadingState() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {[...Array(5)].map((_, i) => (
        <div key={i} style={{ height: 52, background: '#f1f5f9', borderRadius: 8, animation: 'pulse 1.5s ease-in-out infinite' }} />
      ))}
    </div>
  );
}

function ErrorState({ msg, onRetry }) {
  return (
    <div style={{ textAlign: 'center', padding: '48px 20px', color: '#ef4444' }}>
      <AlertCircle size={36} /><p>{msg}</p>
      <button onClick={onRetry} style={{ marginTop: 12, padding: '8px 18px', background: '#ef4444', color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer' }}>
        Qayta urinish
      </button>
    </div>
  );
}
