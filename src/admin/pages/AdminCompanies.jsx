import { useState } from 'react';
import {
  Plus, Search, Edit2, Trash2, X, Check, Shield, Star,
  RefreshCw, AlertCircle
} from 'lucide-react';
import { useApi, api } from '../../hooks/useApi';
import s from './AdminCompanies.module.css';

const INDUSTRIES = ['E-commerce', 'Telekommunikatsiya', 'FMCG', 'Elektronika', 'Bank', 'Texnologiya', 'Transport', 'Savdo', "Ta'lim", "Sog'liqni saqlash"];
const SIZES = ['1–50', '50–200', '200–500', '500–1000', '1000–3000', '3000+', '5000+'];
const LOCATIONS = ['Toshkent', 'Samarqand', 'Buxoro', 'Namangan', 'Andijon', "Farg'ona"];

const emptyForm = {
  name: '', logo_text: '', logo_color: '#e91e8c', text_color: '#ffffff',
  industry: 'Texnologiya', size: '200–500', location: 'Toshkent',
  rating: 4.5, is_verified: false, description: '', website: '',
};

export default function AdminCompanies() {
  const { data: resp, loading, error, reload } = useApi(() => api.get('/api/companies/?page_size=100'));

  const companies = resp?.results ?? [];

  const [search,      setSearch]     = useState('');
  const [modal,       setModal]      = useState(null);
  const [form,        setForm]       = useState(emptyForm);
  const [logoFile,    setLogoFile]   = useState(null);
  const [logoPreview, setLogoPreview] = useState(null);
  const [deleteId,    setDeleteId]   = useState(null);
  const [saving,      setSaving]     = useState(false);
  const [saveErr,     setSaveErr]    = useState('');

  const filtered = companies.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    (c.industry ?? '').toLowerCase().includes(search.toLowerCase())
  );

  const openAdd = () => {
    setForm(emptyForm); setLogoFile(null); setLogoPreview(null);
    setSaveErr(''); setModal('add');
  };

  const openEdit = (c) => {
    setForm({
      id:          c.id,
      name:        c.name,
      logo_text:   c.logo_text ?? '',
      logo_color:  c.logo_color ?? '#e91e8c',
      text_color:  c.text_color ?? '#ffffff',
      industry:    c.industry ?? 'Texnologiya',
      size:        c.size ?? '200–500',
      location:    c.location ?? 'Toshkent',
      rating:      parseFloat(c.rating) || 4.5,
      is_verified: c.is_verified ?? false,
      description: c.description ?? '',
      website:     c.website ?? '',
    });
    setLogoFile(null);
    setLogoPreview(c.logo_image_url || null);
    setSaveErr(''); setModal('edit');
  };

  const handleLogoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLogoFile(file);
    setLogoPreview(URL.createObjectURL(file));
  };

  const handleSave = async () => {
    if (!form.name.trim()) { setSaveErr('Kompaniya nomi kiritilishi shart!'); return; }
    setSaving(true); setSaveErr('');
    try {
      const fd = new FormData();
      fd.append('name',        form.name.trim());
      fd.append('logo_text',   form.logo_text || form.name.slice(0, 3).toUpperCase());
      fd.append('logo_color',  form.logo_color);
      fd.append('text_color',  form.text_color);
      fd.append('industry',    form.industry);
      fd.append('size',        form.size);
      fd.append('location',    form.location);
      fd.append('rating',      form.rating);
      fd.append('is_verified', form.is_verified);
      fd.append('description', form.description);
      fd.append('website',     form.website);
      if (logoFile) fd.append('logo_image', logoFile);

      if (modal === 'add') {
        await api.post('/api/companies/', fd);
      } else {
        await api.patch(`/api/companies/${form.id}/`, fd);
      }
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
      await api.delete(`/api/companies/${deleteId}/`);
      await reload();
      setDeleteId(null);
    } catch (e) {
      alert("O'chirishda xatolik: " + JSON.stringify(e));
    }
  };

  if (loading) return <LoadingState />;
  if (error)   return <ErrorState msg={error} onRetry={reload} />;

  return (
    <div className={s.page}>
      <div className={s.header}>
        <div>
          <h1 className={s.title}>Kompaniyalar</h1>
          <p className={s.sub}>{companies.length} ta kompaniya · backend bilan sinxronlashtirilgan</p>
        </div>
        <div className={s.headerActions}>
          <button className={s.reloadBtn} onClick={reload} title="Yangilash">
            <RefreshCw size={15} />
          </button>
          <button className={s.addBtn} onClick={openAdd}>
            <Plus size={16} /> Yangi kompaniya
          </button>
        </div>
      </div>

      <div className={s.toolbar}>
        <div className={s.searchBox}>
          <Search size={14} />
          <input className={s.searchIn} placeholder="Kompaniya yoki soha..."
            value={search} onChange={e => setSearch(e.target.value)} />
          {search && <button onClick={() => setSearch('')}><X size={13} /></button>}
        </div>
        <span className={s.count}>{filtered.length} ta natija</span>
      </div>

      <div className={s.grid}>
        {filtered.map(c => (
          <div key={c.id} className={s.card}>
            <div className={s.cardTop}>
              <div className={s.logo} style={{ background: c.logo_image_url ? '#f8fafc' : c.logo_color }}>
                {c.logo_image_url ? (
                  <img src={c.logo_image_url} alt={c.name} style={{ width: '100%', height: '100%', objectFit: 'contain', borderRadius: 10, padding: 4 }} />
                ) : (
                  <span style={{ color: c.text_color, fontSize: (c.logo_text?.length ?? 0) > 3 ? 9 : 12, fontWeight: 800 }}>
                    {c.logo_text}
                  </span>
                )}
              </div>
              <div className={s.cardActions}>
                <button className={s.editBtn} onClick={() => openEdit(c)} title="Tahrirlash">
                  <Edit2 size={14} />
                </button>
                <button className={s.delBtn} onClick={() => setDeleteId(c.id)} title="O'chirish">
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
            <div className={s.cardBody}>
              <div className={s.nameRow}>
                <span className={s.compName}>{c.name}</span>
                {c.is_verified && <Shield size={14} color="#10b981" fill="#10b981" />}
              </div>
              <span className={s.industry}>{c.industry}</span>
              <p className={s.desc}>{c.description}</p>
              <div className={s.metaRow}>
                <span className={s.meta}>{c.size} xodim</span>
                <span className={s.meta}>{c.location}</span>
                <span className={s.meta}>{c.jobs_count ?? 0} ish</span>
                <span className={s.rating}>
                  <Star size={11} fill="#f59e0b" color="#f59e0b" />
                  {c.rating}
                </span>
              </div>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <div className={s.empty}><Search size={32} /><p>Hech narsa topilmadi</p></div>
        )}
      </div>

      {modal && (
        <div className={s.modalBackdrop} onClick={() => !saving && setModal(null)}>
          <div className={s.modal} onClick={e => e.stopPropagation()}>
            <div className={s.modalHeader}>
              <h2>{modal === 'add' ? 'Yangi kompaniya' : 'Kompaniyani tahrirlash'}</h2>
              <button className={s.modalClose} onClick={() => !saving && setModal(null)}><X size={18} /></button>
            </div>
            <div className={s.modalBody}>
              {saveErr && (
                <div className={s.saveErr}><AlertCircle size={14} /> {saveErr}</div>
              )}
              <div className={s.formGrid}>
                <div className={s.field}>
                  <label>Kompaniya nomi *</label>
                  <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                    placeholder="Masalan: Uzum Market" />
                </div>
                <div className={s.field}>
                  <label>Logo matni (qisqa)</label>
                  <input value={form.logo_text}
                    onChange={e => setForm(f => ({ ...f, logo_text: e.target.value }))}
                    placeholder="UZUM" maxLength={5} />
                </div>
                <div className={`${s.field} ${s.fieldFull}`}>
                  <label>Logo rasmi (ixtiyoriy)</label>
                  <div className={s.uploadRow}>
                    {logoPreview && (
                      <div className={s.logoPreview}>
                        <img src={logoPreview} alt="logo preview" />
                        <button type="button" className={s.removeImg}
                          onClick={() => { setLogoFile(null); setLogoPreview(null); }}>
                          <X size={12} />
                        </button>
                      </div>
                    )}
                    <label className={s.uploadBtn}>
                      <input type="file" accept="image/*" style={{ display: 'none' }}
                        onChange={handleLogoChange} />
                      {logoPreview ? 'Rasmni almashtirish' : '+ Rasm yuklash'}
                    </label>
                    <span className={s.uploadHint}>PNG, JPG, SVG · max 2MB · rasm bo'lmasa matn ishlatiladi</span>
                  </div>
                </div>
                <div className={s.field}>
                  <label>Soha</label>
                  <select value={form.industry}
                    onChange={e => setForm(f => ({ ...f, industry: e.target.value }))}>
                    {INDUSTRIES.map(i => <option key={i} value={i}>{i}</option>)}
                  </select>
                </div>
                <div className={s.field}>
                  <label>Xodimlar soni</label>
                  <select value={form.size}
                    onChange={e => setForm(f => ({ ...f, size: e.target.value }))}>
                    {SIZES.map(sz => <option key={sz} value={sz}>{sz}</option>)}
                  </select>
                </div>
                <div className={s.field}>
                  <label>Joylashuv</label>
                  <select value={form.location}
                    onChange={e => setForm(f => ({ ...f, location: e.target.value }))}>
                    {LOCATIONS.map(l => <option key={l} value={l}>{l}</option>)}
                  </select>
                </div>
                <div className={s.field}>
                  <label>Reyting (1–5)</label>
                  <input type="number" min={1} max={5} step={0.1} value={form.rating}
                    onChange={e => setForm(f => ({ ...f, rating: parseFloat(e.target.value) || 4 }))} />
                </div>
                <div className={s.field}>
                  <label>Logo fon rangi</label>
                  <div className={s.colorRow}>
                    <input type="color" value={form.logo_color}
                      onChange={e => setForm(f => ({ ...f, logo_color: e.target.value }))}
                      className={s.colorPicker} />
                    <input value={form.logo_color}
                      onChange={e => setForm(f => ({ ...f, logo_color: e.target.value }))}
                      className={s.colorText} />
                  </div>
                </div>
                <div className={s.field}>
                  <label>Veb-sayt</label>
                  <input value={form.website}
                    onChange={e => setForm(f => ({ ...f, website: e.target.value }))}
                    placeholder="https://example.com" />
                </div>
                <div className={s.field}>
                  <label>
                    <input type="checkbox" checked={form.is_verified}
                      onChange={e => setForm(f => ({ ...f, is_verified: e.target.checked }))}
                      style={{ marginRight: 8 }} />
                    Tasdiqlangan kompaniya
                  </label>
                </div>
                <div className={`${s.field} ${s.fieldFull}`}>
                  <label>Tavsif</label>
                  <textarea rows={3} value={form.description}
                    onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                    placeholder="Kompaniya haqida..." />
                </div>
              </div>
            </div>
            <div className={s.modalFooter}>
              <button className={s.cancelBtn} onClick={() => !saving && setModal(null)}>Bekor qilish</button>
              <button className={s.saveBtn} onClick={handleSave} disabled={saving}>
                {saving ? <span className={s.spin} /> : <Check size={15} />}
                {saving ? 'Saqlanmoqda...' : 'Saqlash'}
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteId && (
        <div className={s.modalBackdrop} onClick={() => setDeleteId(null)}>
          <div className={s.confirmModal} onClick={e => e.stopPropagation()}>
            <Trash2 size={32} color="#ef4444" />
            <h3>Kompaniyani o'chirish?</h3>
            <p>Ushbu amal qaytarib bo'lmaydi.</p>
            <div className={s.confirmBtns}>
              <button className={s.cancelBtn} onClick={() => setDeleteId(null)}>Bekor qilish</button>
              <button className={s.deleteConfirmBtn} onClick={handleDelete}>Ha, o'chirish</button>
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
      {[...Array(6)].map((_, i) => (
        <div key={i} style={{ height: 180, background: '#f1f5f9', borderRadius: 12, animation: 'pulse 1.5s ease-in-out infinite' }} />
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
