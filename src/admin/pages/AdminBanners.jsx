import { useState } from 'react';
import {
  Plus, Search, Edit2, Trash2, X, Check, Star,
  RefreshCw, AlertCircle, Crown, GraduationCap, Megaphone, FileText, Sparkles,
} from 'lucide-react';
import { useApi, api } from '../../hooks/useApi';
import s from './AdminBanners.module.css';

const ICONS = [
  { key: 'crown',           label: 'Toj (Crown)',           Icon: Crown },
  { key: 'graduation-cap',  label: 'Diplom',                Icon: GraduationCap },
  { key: 'megaphone',       label: 'Megafon',               Icon: Megaphone },
  { key: 'file-text',       label: 'Fayl',                  Icon: FileText },
  { key: 'sparkles',        label: 'Yulduzcha',             Icon: Sparkles },
];

const COLORS = ['#E91E8C','#8B5CF6','#3B82F6','#10B981','#F59E0B','#EF4444','#06B6D4','#F97316'];

const CTA_PATHS = ['/jobs','/companies','/advice','/cv','/settings','/applications'];

const empty = {
  tag: '', title: '', subtitle: '', desc: '', detail: '',
  features: [], color: '#E91E8C', icon: 'megaphone',
  valid_until: '', cta_label: '', cta_path: '/jobs',
  is_featured: false, is_active: true, order: 0,
};

const iconMap = Object.fromEntries(ICONS.map(({ key, Icon }) => [key, Icon]));

function BannerIcon({ icon, size = 18 }) {
  const Icon = iconMap[icon] || Sparkles;
  return <Icon size={size} />;
}

export default function AdminBanners() {
  const { data: resp, loading, error, reload } = useApi(() => api.get('/api/banners/?page_size=100'));
  const banners = resp?.results ?? [];

  const [search,   setSearch]  = useState('');
  const [modal,    setModal]   = useState(null);
  const [form,     setForm]    = useState(empty);
  const [featIn,   setFeatIn]  = useState('');
  const [deleteId, setDeleteId]= useState(null);
  const [saving,   setSaving]  = useState(false);
  const [saveErr,  setSaveErr] = useState('');

  const filtered = banners.filter(b =>
    b.title.toLowerCase().includes(search.toLowerCase()) ||
    b.tag.toLowerCase().includes(search.toLowerCase())
  );

  const openAdd = () => {
    setForm(empty); setFeatIn(''); setSaveErr(''); setModal('add');
  };

  const openEdit = (b) => {
    setForm({
      id: b.id, tag: b.tag, title: b.title, subtitle: b.subtitle ?? '',
      desc: b.desc ?? '', detail: b.detail ?? '',
      features: Array.isArray(b.features) ? [...b.features] : [],
      color: b.color, icon: b.icon, valid_until: b.valid_until ?? '',
      cta_label: b.cta_label ?? '', cta_path: b.cta_path ?? '/jobs',
      is_featured: b.is_featured, is_active: b.is_active, order: b.order ?? 0,
    });
    setFeatIn(''); setSaveErr(''); setModal('edit');
  };

  const addFeature = () => {
    const v = featIn.trim();
    if (!v) return;
    setForm(f => ({ ...f, features: [...f.features, v] }));
    setFeatIn('');
  };

  const removeFeature = (i) =>
    setForm(f => ({ ...f, features: f.features.filter((_, idx) => idx !== i) }));

  const handleSave = async () => {
    if (!form.title.trim()) { setSaveErr('Sarlavha kiritilishi shart!'); return; }
    setSaving(true); setSaveErr('');
    try {
      const payload = {
        tag: form.tag.trim(), title: form.title.trim(), subtitle: form.subtitle,
        desc: form.desc, detail: form.detail, features: form.features,
        color: form.color, icon: form.icon, valid_until: form.valid_until,
        cta_label: form.cta_label, cta_path: form.cta_path,
        is_featured: form.is_featured, is_active: form.is_active,
        order: Number(form.order) || 0,
      };
      if (modal === 'add') await api.post('/api/banners/', payload);
      else await api.patch(`/api/banners/${form.id}/`, payload);
      await reload();
      setModal(null);
    } catch (e) {
      setSaveErr(JSON.stringify(e));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/api/banners/${deleteId}/`);
      await reload();
      setDeleteId(null);
    } catch (e) {
      alert("O'chirishda xatolik: " + JSON.stringify(e));
    }
  };

  const toggleActive = async (b) => {
    await api.patch(`/api/banners/${b.id}/`, { is_active: !b.is_active });
    reload();
  };

  if (loading) return <LoadingState />;
  if (error)   return <ErrorState msg={error} onRetry={reload} />;

  return (
    <div className={s.page}>
      <div className={s.header}>
        <div>
          <h1 className={s.title}>Bannerlar</h1>
          <p className={s.sub}>{banners.length} ta banner</p>
        </div>
        <div className={s.headerActions}>
          <button className={s.reloadBtn} onClick={reload} title="Yangilash"><RefreshCw size={15} /></button>
          <button className={s.addBtn} onClick={openAdd}><Plus size={16} /> Yangi banner</button>
        </div>
      </div>

      <div className={s.toolbar}>
        <div className={s.searchBox}>
          <Search size={14} />
          <input className={s.searchIn} placeholder="Sarlavha yoki teg bo'yicha..."
            value={search} onChange={e => setSearch(e.target.value)} />
          {search && <button onClick={() => setSearch('')}><X size={13} /></button>}
        </div>
        <span className={s.count}>{filtered.length} ta natija</span>
      </div>

      <div className={s.grid}>
        {filtered.map(b => (
          <div key={b.id} className={`${s.card} ${!b.is_active ? s.cardInactive : ''}`}
            style={{ '--c': b.color }}>
            <div className={s.cardTop}>
              <div className={s.iconWrap} style={{ background: `${b.color}20`, color: b.color }}>
                <BannerIcon icon={b.icon} size={20} />
              </div>
              <div className={s.cardActions}>
                {b.is_featured && <Star size={13} fill="#f59e0b" color="#f59e0b" />}
                <button className={s.editBtn} onClick={() => openEdit(b)} title="Tahrirlash"><Edit2 size={14} /></button>
                <button className={s.delBtn} onClick={() => setDeleteId(b.id)} title="O'chirish"><Trash2 size={14} /></button>
              </div>
            </div>
            <div className={s.cardBody}>
              <span className={s.cardTag} style={{ color: b.color, borderColor: `${b.color}40`, background: `${b.color}12` }}>
                {b.tag}
              </span>
              <h3 className={s.cardTitle}>{b.title}</h3>
              <p className={s.cardSub}>{b.subtitle}</p>
              {b.valid_until && <span className={s.validUntil}>📅 {b.valid_until}</span>}
            </div>
            <div className={s.cardFooter}>
              <button
                className={`${s.toggleBtn} ${b.is_active ? s.activeBtn : s.inactiveBtn}`}
                onClick={() => toggleActive(b)}
              >
                {b.is_active ? 'Aktiv' : 'Nofaol'}
              </button>
              <span className={s.orderBadge}>#{b.order}</span>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <div className={s.empty}><Search size={32} /><p>Banner topilmadi</p></div>
        )}
      </div>

      {/* ── Add / Edit Modal ── */}
      {modal && (
        <div className={s.backdrop} onClick={() => !saving && setModal(null)}>
          <div className={s.modal} onClick={e => e.stopPropagation()}>
            <div className={s.modalHeader}>
              <h2>{modal === 'add' ? 'Yangi banner' : 'Bannerni tahrirlash'}</h2>
              <button className={s.modalClose} onClick={() => !saving && setModal(null)}><X size={18} /></button>
            </div>

            <div className={s.modalBody}>
              {saveErr && <div className={s.saveErr}><AlertCircle size={14} /> {saveErr}</div>}

              {/* Preview strip */}
              <div className={s.preview} style={{ background: `${form.color}14`, borderColor: `${form.color}30` }}>
                <div className={s.previewIcon} style={{ background: `${form.color}22`, color: form.color }}>
                  <BannerIcon icon={form.icon} size={22} />
                </div>
                <div>
                  <span className={s.previewTag} style={{ color: form.color }}>{form.tag || 'Teg'}</span>
                  <p className={s.previewTitle}>{form.title || 'Banner sarlavhasi'}</p>
                </div>
              </div>

              <div className={s.formGrid}>
                <div className={s.field}>
                  <label>Teg *</label>
                  <input value={form.tag} onChange={e => setForm(f => ({ ...f, tag: e.target.value }))} placeholder="Premium, Kurs, Tadbir…" />
                </div>
                <div className={s.field}>
                  <label>Tartib raqami</label>
                  <input type="number" min={0} value={form.order}
                    onChange={e => setForm(f => ({ ...f, order: e.target.value }))} />
                </div>
                <div className={`${s.field} ${s.full}`}>
                  <label>Sarlavha *</label>
                  <input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="Banner nomi" />
                </div>
                <div className={`${s.field} ${s.full}`}>
                  <label>Kichik sarlavha</label>
                  <input value={form.subtitle} onChange={e => setForm(f => ({ ...f, subtitle: e.target.value }))} placeholder="Qisqa tagline" />
                </div>
                <div className={`${s.field} ${s.full}`}>
                  <label>Qisqa tavsif</label>
                  <textarea rows={2} value={form.desc} onChange={e => setForm(f => ({ ...f, desc: e.target.value }))} placeholder="Kartochkada ko'rinadigan matn" />
                </div>
                <div className={`${s.field} ${s.full}`}>
                  <label>Batafsil matn (modal ichida)</label>
                  <textarea rows={3} value={form.detail} onChange={e => setForm(f => ({ ...f, detail: e.target.value }))} placeholder="Foydalanuvchi batafsil ochsa ko'rinadigan matn" />
                </div>

                {/* Icon picker */}
                <div className={`${s.field} ${s.full}`}>
                  <label>Ikonka</label>
                  <div className={s.iconPicker}>
                    {ICONS.map(({ key, label, Icon }) => (
                      <button key={key} type="button"
                        className={`${s.iconOpt} ${form.icon === key ? s.iconOptActive : ''}`}
                        style={form.icon === key ? { borderColor: form.color, background: `${form.color}15` } : {}}
                        onClick={() => setForm(f => ({ ...f, icon: key }))}>
                        <Icon size={18} />
                        <span>{label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Color picker */}
                <div className={`${s.field} ${s.full}`}>
                  <label>Rang</label>
                  <div className={s.colorPicker}>
                    {COLORS.map(c => (
                      <button key={c} type="button"
                        className={`${s.colorDot} ${form.color === c ? s.colorDotActive : ''}`}
                        style={{ background: c }}
                        onClick={() => setForm(f => ({ ...f, color: c }))}
                      />
                    ))}
                    <input type="color" value={form.color}
                      onChange={e => setForm(f => ({ ...f, color: e.target.value }))}
                      className={s.colorInput} title="Boshqa rang" />
                  </div>
                </div>

                <div className={s.field}>
                  <label>Amal qilish muddati</label>
                  <input value={form.valid_until} onChange={e => setForm(f => ({ ...f, valid_until: e.target.value }))} placeholder="30 Iyun 2026" />
                </div>
                <div className={s.field}>
                  <label>CTA tugma matni</label>
                  <input value={form.cta_label} onChange={e => setForm(f => ({ ...f, cta_label: e.target.value }))} placeholder="Batafsil ko'rish" />
                </div>
                <div className={`${s.field} ${s.full}`}>
                  <label>CTA yo'l (link)</label>
                  <select value={form.cta_path} onChange={e => setForm(f => ({ ...f, cta_path: e.target.value }))}>
                    {CTA_PATHS.map(p => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>

                {/* Features */}
                <div className={`${s.field} ${s.full}`}>
                  <label>Xususiyatlar ro'yxati</label>
                  <div className={s.featureInput}>
                    <input value={featIn} onChange={e => setFeatIn(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addFeature())}
                      placeholder="Xususiyat qo'shing, Enter bosing" />
                    <button type="button" className={s.addFeatBtn} onClick={addFeature}>+</button>
                  </div>
                  <div className={s.featureList}>
                    {form.features.map((f, i) => (
                      <span key={i} className={s.featTag}>
                        {f}
                        <button type="button" onClick={() => removeFeature(i)}><X size={11} /></button>
                      </span>
                    ))}
                  </div>
                </div>

                {/* Flags */}
                <div className={s.field}>
                  <label className={s.checkLabel}>
                    <input type="checkbox" checked={form.is_featured}
                      onChange={e => setForm(f => ({ ...f, is_featured: e.target.checked }))} />
                    Tanlangan (featured)
                  </label>
                </div>
                <div className={s.field}>
                  <label className={s.checkLabel}>
                    <input type="checkbox" checked={form.is_active}
                      onChange={e => setForm(f => ({ ...f, is_active: e.target.checked }))} />
                    Aktiv (ko'rinadi)
                  </label>
                </div>
              </div>
            </div>

            <div className={s.modalFooter}>
              <button className={s.cancelBtn} onClick={() => !saving && setModal(null)}>Bekor qilish</button>
              <button className={s.saveBtn} onClick={handleSave} disabled={saving}>
                {saving ? <span className={s.spin} /> : <Check size={15} />}
                {saving ? 'Saqlanmoqda…' : 'Saqlash'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Delete confirm ── */}
      {deleteId && (
        <div className={s.backdrop} onClick={() => setDeleteId(null)}>
          <div className={s.confirmModal} onClick={e => e.stopPropagation()}>
            <Trash2 size={32} color="#ef4444" />
            <h3>Bannerni o'chirish?</h3>
            <p>Bu amal qaytarib bo'lmaydi.</p>
            <div className={s.confirmBtns}>
              <button className={s.cancelBtn} onClick={() => setDeleteId(null)}>Bekor qilish</button>
              <button className={s.deleteBtn} onClick={handleDelete}>Ha, o'chirish</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function LoadingState() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(260px,1fr))', gap: 16 }}>
      {[...Array(4)].map((_, i) => (
        <div key={i} style={{ height: 160, background: '#f1f5f9', borderRadius: 12, animation: 'pulse 1.5s ease-in-out infinite' }} />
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
