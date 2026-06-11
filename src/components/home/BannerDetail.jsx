import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Crown, GraduationCap, Megaphone, FileText, ChevronLeft,
  Calendar, Check, Sparkles, ArrowRight, Share2, Clock,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import s from './BannerDetail.module.css';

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

function MiniIcon({ icon, color, size = 18 }) {
  return (
    <span className={s.miniIcon} style={{ background: `${color}18`, color }}>
      <BannerIcon icon={icon} size={size} />
    </span>
  );
}

export default function BannerDetail({ banner, banners = [], onClose, onSelect }) {
  const navigate = useNavigate();
  const { toast } = useApp();
  const scrollRef = useRef(null);
  const color = banner?.color ?? '#E91E8C';

  const related = banners.filter(b => b.id !== banner?.id).slice(0, 3);

  useEffect(() => {
    scrollRef.current?.scrollTo(0, 0);
    banner?.title && window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [banner?.id, banner?.title]);

  if (!banner) return null;

  const handleCta = () => {
    onClose();
    navigate(banner.cta_path || '/');
  };

  const handleShare = async () => {
    const text = `${banner.title} — ${banner.subtitle}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: banner.title, text });
      } else {
        await navigator.clipboard.writeText(text);
        toast('Banner ma\'lumoti nusxalandi', 'success');
      }
    } catch {
      /* user cancelled share */
    }
  };

  const detailParagraphs = banner.detail
    ? banner.detail.split('\n').filter(Boolean)
    : [];

  return (
    <section className={s.detailPage} style={{ '--banner-color': color }}>
      <div className={s.detailNav}>
        <button type="button" className={s.backBtn} onClick={onClose}>
          <ChevronLeft size={18} /> Orqaga
        </button>
        <span className={s.navLabel}>Batafsil</span>
        <button type="button" className={s.shareBtn} onClick={handleShare}>
          <Share2 size={15} /> <span className={s.shareLabel}>Ulashish</span>
        </button>
      </div>

      <div className={s.detailScroll} ref={scrollRef}>
        <article className={s.article}>
          <header
            className={s.hero}
            style={{
              background: `linear-gradient(135deg, ${color}20 0%, ${color}08 100%)`,
              borderColor: `${color}35`,
            }}
          >
            {banner.is_featured && (
              <span className={s.featuredBadge} style={{ color, borderColor: `${color}45`, background: `${color}12` }}>
                <Sparkles size={11} /> Tavsiya etilgan
              </span>
            )}

            <div
              className={s.heroIcon}
              style={{ color, borderColor: `${color}40`, background: `${color}18` }}
            >
              <BannerIcon icon={banner.icon} size={32} />
            </div>

            <span className={s.heroTag} style={{ color, background: `${color}12`, borderColor: `${color}35` }}>
              {banner.tag}
            </span>

            <h1 className={s.heroTitle}>{banner.title}</h1>
            <p className={s.heroSub}>{banner.subtitle}</p>

            {banner.valid_until && (
              <span className={s.heroDate}>
                <Calendar size={13} /> Amal qiladi: {banner.valid_until}
              </span>
            )}
          </header>

          <div className={s.body}>
            {banner.desc && <p className={s.lead}>{banner.desc}</p>}

            {detailParagraphs.map((p, i) => (
              <p key={i} className={s.paragraph}>{p}</p>
            ))}

            {banner.features?.length > 0 && (
              <ul className={s.features}>
                {banner.features.map(f => (
                  <li key={f}>
                    <span className={s.featureCheck} style={{ color, background: `${color}18` }}>
                      <Check size={12} strokeWidth={3} />
                    </span>
                    {f}
                  </li>
                ))}
              </ul>
            )}

            <div className={s.highlightBox} style={{ borderColor: `${color}30`, background: `${color}08` }}>
              <div className={s.highlightIcon} style={{ color, background: `${color}15` }}>
                <Clock size={20} />
              </div>
              <div>
                <p className={s.highlightTitle} style={{ color }}>Tezroq harakat qiling</p>
                <p className={s.highlightText}>
                  {banner.valid_until
                    ? `Ushbu taklif ${banner.valid_until} gacha amal qiladi. Imkoniyatni qo'ldan boy bermang!`
                    : 'Cheklangan vaqt ichida foydalaning — imkoniyatni qo\'ldan boy bermang!'}
                </p>
              </div>
            </div>

            {related.length > 0 && (
              <div className={s.relatedSection}>
                <h3 className={s.relatedTitle}>Boshqa takliflar</h3>
                <div className={s.relatedTrack}>
                  {related.map(b => (
                    <button
                      key={b.id}
                      type="button"
                      className={s.relatedCard}
                      style={{
                        '--card-color': b.color,
                        '--card-bg': `${b.color}10`,
                        '--card-border': `${b.color}30`,
                      }}
                      onClick={() => onSelect?.(b)}
                    >
                      <MiniIcon icon={b.icon} color={b.color} />
                      <div className={s.relatedInfo}>
                        <span className={s.relatedTag} style={{ color: b.color }}>{b.tag}</span>
                        <p className={s.relatedName}>{b.title}</p>
                      </div>
                      <ArrowRight size={16} className={s.relatedArrow} />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <footer className={s.footer}>
            {banner.cta_label && (
              <button
                type="button"
                className={s.ctaBtn}
                style={{ background: `linear-gradient(135deg, ${color}, ${color}cc)`, boxShadow: `0 4px 16px ${color}35` }}
                onClick={handleCta}
              >
                {banner.cta_label}
                <ArrowRight size={16} />
              </button>
            )}
            <button type="button" className={s.footerBackBtn} onClick={onClose}>
              <ChevronLeft size={16} /> Barcha takliflar
            </button>
          </footer>
        </article>
      </div>
    </section>
  );
}
