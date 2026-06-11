import { useNavigate } from 'react-router-dom';
import { MapPin, Shield, ChevronRight, User, Briefcase, GraduationCap } from 'lucide-react';
import { useApi, api } from '../../hooks/useApi';
import { transformCompany } from '../../utils/transform';
import { careerTools } from '../../data/mockData';
import s from './RightPanel.module.css';

const toolIcons = { user: User, briefcase: Briefcase, 'graduation-cap': GraduationCap };

function getStoredUser() {
  try { return JSON.parse(localStorage.getItem('user') || 'null'); } catch { return null; }
}

function calcCompletion(u) {
  if (!u) return 0;
  const fields = [u.first_name, u.last_name, u.email, u.phone, u.location, u.title, u.bio];
  const filled = fields.filter(Boolean).length;
  return Math.round((filled / fields.length) * 100);
}

export default function RightPanel() {
  const navigate = useNavigate();
  const { data: compsResp } = useApi(() => api.get('/api/companies/?page_size=4'));

  const storedUser  = getStoredUser();
  const isLoggedIn  = !!localStorage.getItem('access_token');
  const displayName = storedUser
    ? (`${storedUser.first_name || ''} ${storedUser.last_name || ''}`.trim() || storedUser.email || 'Mening profilim')
    : 'Mehmon';
  const location   = storedUser?.location || '';
  const title      = storedUser?.title    || '';
  const completion = isLoggedIn ? calcCompletion(storedUser) : 0;

  const topCompanies = compsResp?.results
    ? compsResp.results.slice(0, 4).map(transformCompany)
    : [];

  return (
    <aside className={s.panel}>
      {/* Profile */}
      <div className={s.card}>
        <div className={s.profileTop}>
          <div className={s.avatar}>
            <svg viewBox="0 0 64 64" fill="none" width="52" height="52">
              <circle cx="32" cy="32" r="32" fill="var(--primary-light)" />
              <circle cx="32" cy="26" r="11" fill="var(--primary)" opacity="0.65"/>
              <path d="M8 58 C8 42 56 42 56 58" fill="var(--primary)" opacity="0.5"/>
            </svg>
          </div>
          <div>
            <div className={s.profileName}>{displayName}</div>
            {location && (
              <div className={s.profileLocation}>
                <MapPin size={11} /> {location}
              </div>
            )}
            {title && <div className={s.profileTitle}>{title}</div>}
          </div>
        </div>

        {isLoggedIn && (
          <>
            <div className={s.progressRow}>
              <span className={s.progressLabel}>Profil to'ldirilganlik darajasi</span>
              <span className={s.progressPct}>{completion}%</span>
            </div>
            <div className={s.bar}><div className={s.fill} style={{ width: `${completion}%` }} /></div>
          </>
        )}

        <button className={s.fillBtn} onClick={() => navigate(isLoggedIn ? '/settings' : '/login')}>
          {isLoggedIn ? "Profilni to'ldirish" : 'Kirish yoki Ro\'yxatdan o\'tish'}
        </button>
      </div>

      {/* Trusted companies */}
      <div className={s.card}>
        <div className={s.cardHeader}>
          <h3 className={s.cardTitle}>Ishonchli kompaniyalar</h3>
          <button className={s.seeAll} onClick={() => navigate('/companies')}>
            Barchasini ko'rish →
          </button>
        </div>
        <div className={s.logos}>
          {topCompanies.map(c => (
            <button
              key={c.id}
              className={s.logo}
              style={{ background: c.logoImage ? '#f8fafc' : c.color }}
              onClick={() => navigate('/companies')}
              title={c.name}
            >
              {c.logoImage ? (
                <img src={c.logoImage} alt={c.name} style={{ width: '100%', height: '100%', objectFit: 'contain', padding: 4 }} />
              ) : (
                <span style={{ color: c.textColor, fontSize: 10, fontWeight: 800 }}>{c.logo}</span>
              )}
            </button>
          ))}
        </div>
        <div className={s.verified}>
          <Shield size={13} color="var(--success)" />
          <span>Barcha kompaniyalar tekshirilgan va tasdiqlangan</span>
        </div>
      </div>

      {/* Career tools */}
      <div className={s.card}>
        <h3 className={s.cardTitle} style={{ marginBottom: 12 }}>Karyera uchun foydali</h3>
        <div className={s.tools}>
          {careerTools.map(tool => {
            const Icon = toolIcons[tool.icon] || User;
            return (
              <button key={tool.id} className={s.tool} onClick={() => navigate(tool.path)}>
                <div className={s.toolIcon} style={{ background: tool.color + '18' }}>
                  <Icon size={17} color={tool.color} />
                </div>
                <div className={s.toolBody}>
                  <span className={s.toolTitle}>{tool.title}</span>
                  <span className={s.toolDesc}>{tool.desc}</span>
                </div>
                <ChevronRight size={15} color="var(--text-muted)" />
              </button>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
