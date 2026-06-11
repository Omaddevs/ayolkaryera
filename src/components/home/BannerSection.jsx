import { useState } from 'react';
import {
  Crown, GraduationCap, Megaphone, FileText, ChevronRight, Sparkles,
} from 'lucide-react';
import { useApi, api } from '../../hooks/useApi';
import BannerDetail from './BannerDetail';
import s from './BannerSection.module.css';

const bannerIcons = {
  crown: Crown,
  'graduation-cap': GraduationCap,
  megaphone: Megaphone,
  'file-text': FileText,
};

function BannerIcon({ icon, size = 22 }) {
  const Icon = bannerIcons[icon] || Sparkles;
  return <Icon size={size} strokeWidth={2} aria-hidden />;
}

export default function BannerSection() {
  const [detail, setDetail] = useState(null);
  const { data: resp } = useApi(() => api.get('/api/banners/?page_size=20'));
  const banners = resp?.results ?? [];

  if (banners.length === 0) return null;

  if (detail) {
    return (
      <BannerDetail
        banner={detail}
        banners={banners}
        onClose={() => setDetail(null)}
        onSelect={setDetail}
      />
    );
  }

  return (
    <section className={s.section}>
      <div className={s.sectionHeader}>
        <div>
          <h2 className={s.sectionTitle}>Bannerlar va aksiyalar</h2>
          <p className={s.sectionSub}>Maxsus takliflar, kurslar va tadbirlar</p>
        </div>
      </div>

      <div className={s.bannerTrack}>
        {banners.map(b => (
          <button
            key={b.id}
            type="button"
            className={`${s.bannerCard} ${b.is_featured ? s.bannerFeatured : ''}`}
            onClick={() => setDetail(b)}
            style={{
              '--banner-color': b.color,
              '--banner-bg': `${b.color}14`,
              '--banner-border': `${b.color}30`,
            }}
          >
            {b.is_featured && <span className={s.featuredLabel}><Sparkles size={10} /> Tavsiya</span>}
            <div className={s.bannerIconWrap}>
              <BannerIcon icon={b.icon} size={24} />
            </div>
            <span className={s.bannerTag}>{b.tag}</span>
            <h3 className={s.bannerTitle}>{b.title}</h3>
            <p className={s.bannerSub}>{b.subtitle}</p>
            <span className={s.bannerMore}>
              Batafsil <ChevronRight size={14} />
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
