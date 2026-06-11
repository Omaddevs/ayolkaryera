import { useState, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Search, MapPin, Users, Briefcase, Star, Shield,
  Globe, Phone, Mail, Heart, ChevronRight, Building2, Calendar,
  ChevronLeft, DollarSign, Clock
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useApi, api } from '../hooks/useApi';
import { transformCompany, transformJob } from '../utils/transform';
import Modal from '../components/ui/Modal';
import ApplyModal from '../components/ui/ApplyModal';
import s from './Companies.module.css';

const industries = [
  'Barchasi', 'E-commerce', 'Telekommunikatsiya', 'Bank', 'Texnologiya', 'FMCG',
  'Elektronika', 'Transport', 'Fintech', 'Savdo', 'Chakana savdo', 'Qurilish', 'Ishlab chiqarish',
];

function CompanyJobDetail({ job, onBack, onApply }) {
  return (
    <div className={s.jobDetail}>
      <button type="button" className={s.jobDetailBack} onClick={onBack}>
        <ChevronLeft size={18} />
        Kompaniyaga qaytish
      </button>

      <div className={s.jobDetailHeader}>
        <div className={s.jobDetailLogo} style={{ background: job.color }}>
          <span style={{ color: job.logoText, fontSize: 11, fontWeight: 800 }}>{job.logo}</span>
        </div>
        <div>
          <h2 className={s.jobDetailTitle}>{job.title}</h2>
          <p className={s.jobDetailCompany}>{job.company}</p>
        </div>
      </div>

      <div className={s.jobDetailMeta}>
        <div className={s.jobDetailMetaItem}>
          <DollarSign size={15} color="var(--primary)" />
          <div>
            <span className={s.jobDetailMetaLabel}>Maosh</span>
            <span className={s.jobDetailMetaVal}>{job.salary} – {job.salaryMax} so&apos;m</span>
          </div>
        </div>
        <div className={s.jobDetailMetaItem}>
          <Briefcase size={15} color="var(--primary)" />
          <div>
            <span className={s.jobDetailMetaLabel}>Ish turi</span>
            <span className={s.jobDetailMetaVal}>{job.type}</span>
          </div>
        </div>
        <div className={s.jobDetailMetaItem}>
          <MapPin size={15} color="var(--primary)" />
          <div>
            <span className={s.jobDetailMetaLabel}>Joylashuv</span>
            <span className={s.jobDetailMetaVal}>{job.location}</span>
          </div>
        </div>
        {job.isNew && (
          <div className={s.jobDetailMetaItem}>
            <Clock size={15} color="var(--primary)" />
            <div>
              <span className={s.jobDetailMetaLabel}>Holat</span>
              <span className={s.jobDetailMetaVal}>Yangi e&apos;lon</span>
            </div>
          </div>
        )}
      </div>

      {job.tags?.length > 0 && (
        <div className={s.jobDetailTags}>
          {job.tags.map(t => <span key={t} className={s.jobDetailTag}>{t}</span>)}
        </div>
      )}

      <section className={s.jobDetailSection}>
        <h3>Ish haqida</h3>
        <p>{job.desc || "Tavsif mavjud emas."}</p>
      </section>

      {job.requirements?.length > 0 && (
        <section className={s.jobDetailSection}>
          <h3>Talablar</h3>
          <ul>
            {job.requirements.map((r, i) => (
              <li key={i}><Star size={11} color="var(--primary)" />{r}</li>
            ))}
          </ul>
        </section>
      )}

      {job.benefits?.length > 0 && (
        <section className={s.jobDetailSection}>
          <h3>Afzalliklar</h3>
          <ul>
            {job.benefits.map((b, i) => (
              <li key={i}><Shield size={11} color="var(--success)" />{b}</li>
            ))}
          </ul>
        </section>
      )}

      <button type="button" className={s.jobDetailApply} onClick={onApply}>
        Hozir ariza topshirish <ChevronRight size={16} />
      </button>
    </div>
  );
}

export default function Companies() {
  const [urlParams] = useSearchParams();
  const navigate = useNavigate();
  const { data: compResp, loading: compLoading } = useApi(() => api.get('/api/companies/?page_size=100'));

  const companies = (compResp?.results ?? []).map(transformCompany);

  const companyId = urlParams.get('company');
  const detail = useMemo(() => {
    if (!companyId || companies.length === 0) return null;
    return companies.find(c => String(c.id) === companyId) ?? null;
  }, [companyId, companies]);

  const [query, setQuery] = useState('');
  const [industry, setIndustry] = useState('Barchasi');
  const [viewJob, setViewJob] = useState(null);
  const [applyJob, setApplyJob] = useState(null);
  const [followed, setFollowed] = useState(new Set());
  const { toast } = useApp();

  const { data: companyJobsResp, loading: jobsLoading } = useApi(
    () => detail ? api.get(`/api/jobs/?company=${detail.id}&page_size=50&is_active=true`) : Promise.resolve(null),
    [detail?.id]
  );
  const companyJobs = (companyJobsResp?.results ?? []).map(transformJob);

  const filtered = companies.filter(c => {
    if (query && !c.name.toLowerCase().includes(query.toLowerCase()) &&
        !c.industry.toLowerCase().includes(query.toLowerCase())) return false;
    if (industry !== 'Barchasi' && c.industry !== industry) return false;
    return true;
  });

  const openDetail = (company) => {
    setViewJob(null);
    navigate(`/companies?company=${company.id}`);
  };

  const closeDetail = () => {
    setViewJob(null);
    navigate('/companies', { replace: true });
  };

  const toggleFollow = (id) => {
    setFollowed(prev => {
      const next = new Set(prev);
      if (next.has(id)) { next.delete(id); toast("Kuzatuvdan olib tashlandi", 'info'); }
      else { next.add(id); toast("Kompaniya kuzatilmoqda ✅", 'success'); }
      return next;
    });
  };

  if (compLoading && companies.length === 0) {
    return (
      <div style={{ padding: '20px', display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(220px,1fr))', gap: 16 }}>
        {[...Array(8)].map((_, i) => (
          <div key={i} style={{ height: 160, background: 'var(--surface)', borderRadius: 12, border: '1px solid var(--border)', animation: 'pulse 1.5s ease-in-out infinite' }} />
        ))}
      </div>
    );
  }

  return (
    <div className={s.page}>
      <div className={s.header}>
        <h1 className={s.title}>Kompaniyalar</h1>
        <p className={s.sub}>{companies.length} ta kompaniya</p>
      </div>

      <div className={s.toolbar}>
        <div className={s.searchBox}>
          <Search size={15} className={s.searchIco} />
          <input
            className={s.searchIn}
            placeholder="Kompaniya nomi yoki soha..."
            value={query}
            onChange={e => setQuery(e.target.value)}
          />
        </div>
        <div className={s.filterRow}>
          {industries.map(ind => (
            <button
              key={ind}
              type="button"
              className={`${s.indBtn} ${industry === ind ? s.indActive : ''}`}
              onClick={() => setIndustry(ind)}
            >
              {ind}
            </button>
          ))}
        </div>
      </div>

      <div className={s.grid}>
        {filtered.map(c => (
          <div key={c.id} className={s.card} onClick={() => openDetail(c)}>
            <div className={s.cardTop}>
              <div className={s.logo} style={{ background: c.logoImage ? '#f8fafc' : c.color }}>
                {c.logoImage ? (
                  <img src={c.logoImage} alt={c.name} style={{ width: '100%', height: '100%', objectFit: 'contain', padding: 6 }} />
                ) : (
                  <span style={{ color: c.textColor, fontSize: (c.logo?.length ?? 0) > 3 ? 10 : 13, fontWeight: 800 }}>{c.logo}</span>
                )}
              </div>
              {c.verified && (
                <div className={s.verBadge}>
                  <Shield size={11} color="var(--success)" />
                  <span>Tasdiqlangan</span>
                </div>
              )}
            </div>
            <h3 className={s.compName}>{c.name}</h3>
            <p className={s.compIndustry}>{c.industry}</p>
            <div className={s.meta}>
              <span className={s.metaItem}><MapPin size={11} />{c.location}</span>
              <span className={s.metaItem}><Users size={11} />{c.size} xodim</span>
            </div>
            <div className={s.bottom}>
              <div className={s.rating}>
                <Star size={12} fill="var(--warning)" color="var(--warning)" />
                <span>{c.rating}</span>
              </div>
              <div className={s.jobCount}>
                <Briefcase size={11} />
                <span>{c.jobs} ish</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className={s.empty}>
          <span style={{ fontSize: 40 }}>🏢</span>
          <p>Kompaniya topilmadi</p>
        </div>
      )}

      <Modal
        open={!!detail}
        onClose={closeDetail}
        width={680}
        title={viewJob ? viewJob.title : detail?.name}
        noPad={!viewJob}
      >
        {viewJob ? (
          <CompanyJobDetail
            job={viewJob}
            onBack={() => setViewJob(null)}
            onApply={() => setApplyJob(viewJob)}
          />
        ) : detail && (
          <div className={s.modalBody}>
            <div
              className={s.heroBanner}
              style={detail.logoImage
                ? { background: 'linear-gradient(160deg, #f8fafc 0%, #e9efff 100%)' }
                : { background: `linear-gradient(160deg, ${detail.color}cc 0%, ${detail.color} 100%)` }
              }
            >
              <div className={detail.logoImage ? s.heroLogoImg : s.heroLogo}>
                {detail.logoImage ? (
                  <img src={detail.logoImage} alt={detail.name} className={s.heroBigImg} />
                ) : (
                  <span style={{ color: detail.textColor, fontSize: (detail.logo?.length ?? 0) > 3 ? 22 : 28, fontWeight: 800 }}>
                    {detail.logo}
                  </span>
                )}
              </div>
            </div>

            <div className={s.modalContent}>
              <div className={s.compHead}>
                <div>
                  <div className={s.compHeadRow}>
                    <h2 className={s.modalCompName}>{detail.name}</h2>
                    {detail.verified && (
                      <div className={s.verBadgeLg}>
                        <Shield size={13} color="var(--success)" />
                        <span>Tasdiqlangan</span>
                      </div>
                    )}
                  </div>
                  <p className={s.modalIndustry}>{detail.industry}</p>
                </div>
                <div className={s.headActions}>
                  <button
                    type="button"
                    className={`${s.followBtn} ${followed.has(detail.id) ? s.followedBtn : ''}`}
                    onClick={() => toggleFollow(detail.id)}
                  >
                    <Heart size={14} fill={followed.has(detail.id) ? 'currentColor' : 'none'} />
                    {followed.has(detail.id) ? 'Kuzatilmoqda' : 'Kuzatish'}
                  </button>
                </div>
              </div>

              <div className={s.statsRow}>
                <div className={s.statBox}>
                  <Star size={16} fill="var(--warning)" color="var(--warning)" />
                  <span className={s.statVal}>{detail.rating}</span>
                  <span className={s.statLabel}>Reyting</span>
                </div>
                <div className={s.statBox}>
                  <Users size={16} color="var(--primary)" />
                  <span className={s.statVal}>{detail.size}</span>
                  <span className={s.statLabel}>Xodim</span>
                </div>
                <div className={s.statBox}>
                  <Briefcase size={16} color="var(--primary)" />
                  <span className={s.statVal}>{detail.jobs}</span>
                  <span className={s.statLabel}>Ochiq ish</span>
                </div>
                <div className={s.statBox}>
                  <Calendar size={16} color="var(--primary)" />
                  <span className={s.statVal}>{detail.founded ?? '—'}</span>
                  <span className={s.statLabel}>Tashkil etilgan</span>
                </div>
              </div>

              <div className={s.contactRow}>
                <span className={s.contactItem}><MapPin size={13} />{detail.location}</span>
                {detail.website && <span className={s.contactItem}><Globe size={13} />{detail.website}</span>}
                {detail.phone && <span className={s.contactItem}><Phone size={13} />{detail.phone}</span>}
                {detail.email && <span className={s.contactItem}><Mail size={13} />{detail.email}</span>}
              </div>

              <section className={s.section}>
                <h3 className={s.sectionTitle}><Building2 size={15} /> Kompaniya haqida</h3>
                <p className={s.descText}>{detail.desc}</p>
              </section>

              {jobsLoading && companyJobs.length === 0 ? (
                <p className={s.descText}>Ish e&apos;lonlari yuklanmoqda...</p>
              ) : companyJobs.length > 0 ? (
                <section className={s.section}>
                  <h3 className={s.sectionTitle}>
                    <Briefcase size={15} /> Ochiq lavozimlar
                    <span className={s.jobCountBadge}>{companyJobs.length}</span>
                  </h3>
                  <div className={s.jobsList}>
                    {companyJobs.map(j => (
                      <div
                        key={j.id}
                        className={s.jobItem}
                        onClick={() => setViewJob(j)}
                        onKeyDown={e => e.key === 'Enter' && setViewJob(j)}
                        role="button"
                        tabIndex={0}
                      >
                        <div className={s.jobItemInfo}>
                          <span className={s.jobItemTitle}>{j.title}</span>
                          <div className={s.jobItemMeta}>
                            <span><MapPin size={10} />{j.location}</span>
                            <span><Briefcase size={10} />{j.type}</span>
                            <span className={s.jobItemSalary}>{j.salary} so&apos;m</span>
                          </div>
                        </div>
                        <div className={s.jobItemActions}>
                          <button
                            type="button"
                            className={s.viewJobBtn}
                            onClick={(e) => { e.stopPropagation(); setViewJob(j); }}
                          >
                            Batafsil
                          </button>
                          <button
                            type="button"
                            className={s.applySmBtn}
                            onClick={(e) => { e.stopPropagation(); setApplyJob(j); }}
                          >
                            Ariza <ChevronRight size={13} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              ) : (
                <p className={s.descText}>Hozircha ochiq lavozimlar yo&apos;q.</p>
              )}

              <button
                type="button"
                className={s.seeAllBtn}
                onClick={() => { closeDetail(); navigate(`/jobs?company=${detail.id}`); }}
              >
                <Briefcase size={14} /> Barcha ishlarni ko&apos;rish
              </button>
            </div>
          </div>
        )}
      </Modal>

      <ApplyModal job={applyJob} open={!!applyJob} onClose={() => setApplyJob(null)} />
    </div>
  );
}
