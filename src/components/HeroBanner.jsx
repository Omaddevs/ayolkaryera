import { Search, FileText, Users, Shield, Star } from 'lucide-react';
import styles from './HeroBanner.module.css';

const PRIMARY = '#E91E8C';

export default function HeroBanner() {
  return (
    <div className={styles.banner}>
      <div className={styles.left}>
        <h1 className={styles.title}>
          Xavfsiz ish toping,<br />
          kelajagingizni yarating!
        </h1>
        <p className={styles.subtitle}>
          Ayollar uchun ishonchli ish e'lonlari platformasi.
        </p>
        <div className={styles.actions}>
          <button className={styles.btnPrimary}>
            <Search size={15} />
            Ish qidirish
          </button>
          <button className={styles.btnOutline}>
            <FileText size={15} />
            CV yaratish
          </button>
        </div>
      </div>

      <div className={styles.center}>
        <img
          alt="Professional ayol — karyera platformasi"
          className={styles.heroImage}
          width="420"
          height="520"
          loading="eager"
          decoding="async"
          src="/images/hero-images.png?v=9"
        />
      </div>

      <div className={styles.chips}>
        <div className={styles.chip}>
          <span className={styles.chipIcon} style={{ background: '#4CAF50' }}>
            <Shield size={13} color="white" />
          </span>
          <span>Xavfsiz platforma</span>
        </div>
        <div className={styles.chip}>
          <span className={styles.chipIcon} style={{ background: PRIMARY }}>
            <Users size={13} color="white" />
          </span>
          <span>Ayollar uchun</span>
        </div>
        <div className={styles.chip}>
          <span className={styles.chipIcon} style={{ background: '#FF9800' }}>
            <Star size={13} color="white" />
          </span>
          <span>Ishonchli kompaniyalar</span>
        </div>
      </div>
    </div>
  );
}
