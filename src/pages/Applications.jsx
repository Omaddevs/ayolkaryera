import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Clock, CheckCircle, XCircle, MessageSquare, AlertCircle, Circle,
  ChevronRight, CalendarDays, MapPin, Star, Trash2, AlertTriangle, RefreshCw, Briefcase
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useApi, api } from '../hooks/useApi';
import Modal from '../components/ui/Modal';
import s from './Applications.module.css';

const tabs = [
  { id: 'all',       label: 'Barchasi'         },
  { id: 'pending',   label: 'Yuborildi'         },
  { id: 'review',    label: "Ko'rib chiqilmoqda"},
  { id: 'interview', label: 'Suhbat'            },
  { id: 'accepted',  label: 'Qabul qilindi'     },
  { id: 'rejected',  label: 'Rad etildi'        },
];

const statusConfig = {
  pending:   { icon: Clock,         color: '#6B7280', bg: '#F3F4F6', label: 'Yuborildi'          },
  review:    { icon: AlertCircle,   color: '#3B82F6', bg: '#EFF6FF', label: "Ko'rib chiqilmoqda" },
  interview: { icon: MessageSquare, color: '#8B5CF6', bg: '#F5F3FF', label: 'Suhbat'             },
  accepted:  { icon: CheckCircle,   color: '#10B981', bg: '#ECFDF5', label: 'Qabul qilindi'      },
  rejected:  { icon: XCircle,       color: '#EF4444', bg: '#FEF2F2', label: 'Rad etildi'         },
};

const hasToken = () => !!localStorage.getItem('access_token');

/* Shape an API application into the same format the local state uses */
function fromApi(app) {
  const jd = app.job_detail ?? {};
  const cd = jd.company_detail ?? {};
  return {
    id:          app.id,
    jobId:       app.job,
    title:       jd.title ?? `Ariza #${app.id}`,
    company:     cd.name  ?? '—',
    logo:        cd.logo_text  ?? '',
    logoImage:   cd.logo_image_url || null,
    color:       cd.logo_color  ?? '#e91e8c',
    logoText:    cd.text_color  ?? '#fff',
    appliedDate: app.applied_at ? new Date(app.applied_at).toISOString().slice(0, 10) : '',
    status:      app.status,
    statusLabel: statusConfig[app.status]?.label ?? app.status,
    salary:      jd.salary_min ? String(jd.salary_min) : '',
    location:    jd.location ?? '',
    nextStep:    app.next_step  ?? null,
    notes:       app.cover_letter ?? app.notes ?? null,
    coverLetter: app.cover_letter ?? '',
    conversationId: app.conversation_id ?? null,
    _fromApi:    true,
    _apiId:      app.id,
    _jobId:      app.job,
  };
}

export default function Applications() {
  const navigate = useNavigate();
  const { state, dispatch, toast } = useApp();

  // If user is authenticated, fetch from API; otherwise use local state
  const { data: apiResp, loading, error, reload } = useApi(
    () => hasToken() ? api.get('/api/applications/?page_size=200&scope=mine') : Promise.resolve(null)
  );

  const apiApps = apiResp?.results?.map(fromApi);
  const applications = hasToken() ? (apiApps ?? []) : state.applications;

  const [activeTab,    setActiveTab]    = useState('all');
  const [selected,     setSelected]     = useState(null);
  const [withdrawId,   setWithdrawId]   = useState(null);
  const [ratings,      setRatings]      = useState({});
  const [hoverRating,  setHoverRating]  = useState({});
  const [withdrawing,  setWithdrawing]  = useState(false);

  const filtered = activeTab === 'all'
    ? applications
    : applications.filter(a => a.status === activeTab);

  const handleWithdraw = async (id) => {
    const app = applications.find(a => a.id === id);
    setWithdrawing(true);
    try {
      if (app?._fromApi) {
        await api.delete(`/api/applications/${app._apiId}/`);
        await reload();
      } else {
        dispatch({ type: 'WITHDRAW_APPLICATION', id });
      }
      toast("Ariza bekor qilindi", 'info');
      setWithdrawId(null);
      if (selected?.id === id) setSelected(null);
    } catch (e) {
      toast(e?.detail ?? "Bekor qilishda xatolik", 'error');
    } finally {
      setWithdrawing(false);
    }
  };

  const handleRate = (app, star) => {
    setRatings(prev => ({ ...prev, [app.id]: star }));
    toast(`${app.company} kompaniyasiga ${star} ⭐ baho berildi!`, 'success');
  };

  const handleMessage = async (app) => {
    if (!hasToken()) {
      toast('Xabar yuborish uchun tizimga kiring', 'warning');
      navigate('/login');
      return;
    }
    try {
      if (app.conversationId) {
        navigate(`/messages?conv=${app.conversationId}`);
        return;
      }
      const conv = await api.post('/api/messages/conversations/start/', { job_id: app._jobId || app.jobId });
      navigate(`/messages?conv=${conv.id}`);
    } catch (e) {
      toast(e?.detail || 'Suhbat ochilmadi', 'error');
    }
  };

  return (
    <div className={s.page}>
      <div className={s.header}>
        <div>
          <h1 className={s.title}>Arizalarim</h1>
          <p className={s.sub}>{applications.length} ta ariza topshirilgan</p>
        </div>
        {hasToken() && (
          <button
            className={s.reloadBtn}
            onClick={reload}
            title="Yangilash"
          >
            <RefreshCw size={15} />
          </button>
        )}
      </div>

      {/* Stats */}
      <div className={s.statsRow}>
        {Object.entries(statusConfig).map(([key, cfg]) => {
          const Icon = cfg.icon;
          const count = applications.filter(a => a.status === key).length;
          return (
            <button
              key={key}
              className={`${s.statCard} ${activeTab === key ? s.statActive : ''}`}
              onClick={() => setActiveTab(key)}
              style={{ '--stat-color': cfg.color, '--stat-bg': cfg.bg }}
            >
              <Icon size={18} />
              <span className={s.statNum}>{count}</span>
              <span className={s.statLabel}>{cfg.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tabs */}
      <div className={s.tabs}>
        {tabs.map(t => (
          <button
            key={t.id}
            className={`${s.tab} ${activeTab === t.id ? s.tabActive : ''}`}
            onClick={() => setActiveTab(t.id)}
          >
            {t.label}
            <span className={s.tabCount}>
              {t.id === 'all' ? applications.length : applications.filter(a => a.status === t.id).length}
            </span>
          </button>
        ))}
      </div>

      {/* List */}
      <div className={s.list}>
        {filtered.map(app => {
          const cfg  = statusConfig[app.status];
          const Icon = cfg.icon;
          const open = selected?.id === app.id;
          const myRating = ratings[app.id] || 0;

          return (
            <div
              key={app.id}
              className={`${s.card} ${open ? s.cardOpen : ''}`}
              onClick={() => setSelected(open ? null : app)}
            >
              <div className={s.cardLeft}>
                <div className={s.logo} style={{ background: app.logoImage ? '#f8fafc' : app.color }}>
                  {app.logoImage ? (
                    <img src={app.logoImage} alt={app.company} style={{ width: '100%', height: '100%', objectFit: 'contain', padding: 3, borderRadius: 6 }} />
                  ) : (
                    <span style={{ color: app.logoText, fontSize: (app.logo?.length ?? 0) > 3 ? 8 : 10, fontWeight: 800 }}>
                      {app.logo}
                    </span>
                  )}
                </div>
                <div className={s.info}>
                  <h3 className={s.jobTitle}>{app.title}</h3>
                  <p className={s.company}>{app.company}</p>
                  <div className={s.meta}>
                    {app.location && <span className={s.metaTag}><MapPin size={10} />{app.location}</span>}
                    <span className={s.metaTag}><CalendarDays size={10} />{app.appliedDate}</span>
                  </div>
                </div>
              </div>
              <div className={s.cardRight}>
                <span className={s.statusBadge} style={{ background: cfg.bg, color: cfg.color }}>
                  <Icon size={12} /> {cfg.label}
                </span>
                {app.salary && <span className={s.salary}>{app.salary} so'm</span>}
                <ChevronRight size={15} className={`${s.chevron} ${open ? s.chevOpen : ''}`} />
              </div>

              {open && (
                <div className={s.detail} onClick={e => e.stopPropagation()}>
                  <Timeline status={app.status} />

                  {app.nextStep && (
                    <div className={s.nextStep}>
                      <CalendarDays size={14} color="var(--purple)" />
                      <span>Keyingi qadam: <strong>{app.nextStep}</strong></span>
                    </div>
                  )}

                  {app.notes && (
                    <div className={s.notes}>
                      <p>{app.notes}</p>
                    </div>
                  )}

                  {(app.status === 'accepted' || app.status === 'rejected') && (
                    <div className={s.rateBox}>
                      <span className={s.rateLabel}>Kompaniyani baholang:</span>
                      <div className={s.stars}>
                        {[1, 2, 3, 4, 5].map(star => (
                          <button
                            key={star}
                            className={s.starBtn}
                            onMouseEnter={() => setHoverRating(prev => ({ ...prev, [app.id]: star }))}
                            onMouseLeave={() => setHoverRating(prev => ({ ...prev, [app.id]: 0 }))}
                            onClick={() => handleRate(app, star)}
                          >
                            <Star
                              size={20}
                              fill={(hoverRating[app.id] || myRating) >= star ? 'var(--warning)' : 'none'}
                              color={(hoverRating[app.id] || myRating) >= star ? 'var(--warning)' : 'var(--border)'}
                            />
                          </button>
                        ))}
                        {myRating > 0 && <span className={s.ratedText}>{myRating}/5 ⭐</span>}
                      </div>
                    </div>
                  )}

                  <div className={s.detailActions}>
                    <button className={s.msgBtn} onClick={() => handleMessage(app)}>
                      <MessageSquare size={14} /> Xabar yuborish
                    </button>
                    {app.status === 'interview' && (
                      <button className={s.confBtn}>Suhbatga tayyorlanish</button>
                    )}
                    {(app.status === 'pending' || app.status === 'review') && (
                      <button
                        className={s.withdrawBtn}
                        onClick={e => { e.stopPropagation(); setWithdrawId(app.id); }}
                      >
                        <Trash2 size={14} /> Bekor qilish
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className={s.empty}>
          <Circle size={40} />
          <p>{loading ? 'Arizalar yuklanmoqda...' : error ? 'Arizalarni yuklab bo\'lmadi' : 'Bu kategoriyada ariza topilmadi'}</p>
          {!loading && !error && hasToken() && (
            <button type="button" className={s.emptyBtn} onClick={() => navigate('/jobs')}>
              <Briefcase size={15} /> Ish topish
            </button>
          )}
          {error && (
            <button type="button" className={s.emptyBtn} onClick={reload}>
              <RefreshCw size={15} /> Qayta urinish
            </button>
          )}
        </div>
      )}

      {/* Withdraw confirm modal */}
      <Modal
        open={!!withdrawId}
        onClose={() => setWithdrawId(null)}
        title="Arizani bekor qilish"
        width={400}
      >
        <div className={s.confirmBody}>
          <div className={s.confirmIcon}>
            <AlertTriangle size={32} color="var(--warning)" />
          </div>
          <p className={s.confirmText}>
            Bu arizani bekor qilmoqchimisiz? Bu amalni qaytarib bo'lmaydi.
          </p>
          <div className={s.confirmActions}>
            <button className={s.cancelBtn} onClick={() => setWithdrawId(null)} disabled={withdrawing}>
              Yo'q, qoldirish
            </button>
            <button
              className={s.confirmWithdrawBtn}
              onClick={() => handleWithdraw(withdrawId)}
              disabled={withdrawing}
            >
              {withdrawing ? 'Bekor qilinmoqda...' : 'Ha, bekor qilish'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

const timelineSteps = ['pending', 'review', 'interview', 'accepted'];

function Timeline({ status }) {
  const isRejected = status === 'rejected';
  const activeIdx  = timelineSteps.indexOf(isRejected ? 'review' : status);
  return (
    <div className={s.timeline}>
      {timelineSteps.map((step, i) => {
        const done    = i <= activeIdx && !isRejected;
        const current = i === activeIdx && !isRejected;
        return (
          <div key={step} className={s.timelineStep}>
            <div className={`${s.timelineDot} ${done ? s.dotDone : ''} ${current ? s.dotCurrent : ''}`}>
              {done ? <CheckCircle size={14} /> : <Circle size={14} />}
            </div>
            <span className={s.timelineLabel}>{statusConfig[step].label}</span>
            {i < timelineSteps.length - 1 && (
              <div className={`${s.timelineLine} ${i < activeIdx && !isRejected ? s.lineDone : ''}`} />
            )}
          </div>
        );
      })}
      {isRejected && (
        <div className={s.timelineStep}>
          <div className={s.dotRejected}><XCircle size={14} /></div>
          <span className={s.timelineLabel}>Rad etildi</span>
        </div>
      )}
    </div>
  );
}
