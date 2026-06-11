import { useState } from 'react';
import {
  Plus, Search, Edit2, Trash2, X, Check, Star,
  RefreshCw, AlertCircle
} from 'lucide-react';
import { useApi, api } from '../../hooks/useApi';
import s from './AdminArticles.module.css';

const CATEGORIES = ['CV maslahat', 'Suhbat tayyorligi', 'Ish madaniyati', 'Karyera', 'Muzokaralar', 'Shaxsiy brend', 'Texnologiya'];
const COLORS = ['#E91E8C', '#8B5CF6', '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#06B6D4'];

const emptyForm = {
  title: '', category: 'Karyera', read_time: '5 daqiqa',
  description: '', content: '', color: '#E91E8C', icon: 'briefcase',
  is_featured: false,
};

export default function AdminArticles() {
  const { data: resp, loading, error, reload } = useApi(() => api.get('/api/articles/?page_size=100'));

  const articles = resp?.results ?? [];

  const [search,   setSearch]  = useState('');
  const [modal,    setModal]   = useState(null);
  const [form,     setForm]    = useState(emptyForm);
  const [deleteId, setDeleteId] = useState(null);
  const [saving,   setSaving]  = useState(false);
  const [saveErr,  setSaveErr] = useState('');

  const filtered = articles.filter(a =>
    a.title.toLowerCase().includes(search.toLowerCase()) ||
    (a.category ?? '').toLowerCase().includes(search.toLowerCase())
  );

  const openAdd  = () => { setForm(emptyForm); setSaveErr(''); setModal('add'); };

  const openEdit = (a) => {
    setForm({
      id:          a.id,
      title:       a.title,
      category:    a.category ?? 'Karyera',
      read_time:   a.read_time ?? '5 daqiqa',
      description: a.description ?? '',
      content:     a.content ?? '',
      color:       a.color ?? '#E91E8C',
      icon:        a.icon ?? 'briefcase',
      is_featured: a.is_featured ?? false,
    });
    setSaveErr(''); setModal('edit');
  };

  const handleSave = async () => {
    if (!form.title.trim()) { setSaveErr('Sarlavha kiritilishi shart!'); return; }
    setSaving(true); setSaveErr('');
    try {
      const payload = {
        title:       form.title.trim(),
        category:    form.category,
        read_time:   form.read_time,
        description: form.description,
        content:     form.content,
        color:       form.color,
        icon:        form.icon,
        is_featured: form.is_featured,
      };
      if (modal === 'add') {
        await api.post('/api/articles/', payload);
      } else {
        await api.put(`/api/articles/${form.id}/`, payload);
      }
      await reload();
      setModal(null);
    } catch (e) {
      setSaveErr(JSON.stringify(e));
    } finally {
      setSaving(false);
    }
  };

  const toggleFeatured = async (a) => {
    await api.patch(`/api/articles/${a.id}/`, { is_featured: !a.is_featured });
    reload();
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/api/articles/${deleteId}/`);
      await reload();
      setDeleteId(null);
    } catch (e) {
      alert("O'chirishda xatolik: " + JSON.stringify(e));
    }
  };

  const formatDate = (dt) => dt ? new Date(dt).toLocaleDateString('uz-UZ') : '';

  if (loading) return <LoadingState />;
  if (error)   return <ErrorState msg={error} onRetry={reload} />;

  return (
    <div className={s.page}>
      <div className={s.header}>
        <div>
          <h1 className={s.title}>Maqolalar</h1>
          <p className={s.sub}>{articles.length} ta maqola · backend bilan sinxronlashtirilgan</p>
        </div>
        <div className={s.headerActions}>
          <button className={s.reloadBtn} onClick={reload} title="Yangilash">
            <RefreshCw size={15} />
          </button>
          <button className={s.addBtn} onClick={openAdd}>
            <Plus size={16} /> Yangi maqola
          </button>
        </div>
      </div>

      <div className={s.toolbar}>
        <div className={s.searchBox}>
          <Search size={14} />
          <input className={s.searchIn} placeholder="Maqola nomi yoki kategoriya..."
            value={search} onChange={e => setSearch(e.target.value)} />
          {search && <button onClick={() => setSearch('')}><X size={13} /></button>}
        </div>
        <span className={s.count}>{filtered.length} ta natija</span>
      </div>

      <div className={s.grid}>
        {filtered.map(a => (
          <div key={a.id} className={`${s.card} ${a.is_featured ? s.cardFeatured : ''}`}>
            <div className={s.cardAccent} style={{ background: a.color }} />
            <div className={s.cardBody}>
              <div className={s.cardTop}>
                <span className={s.category} style={{ color: a.color, background: `${a.color}18` }}>
                  {a.category}
                </span>
                <div className={s.cardActions}>
                  <button
                    className={`${s.starBtn} ${a.is_featured ? s.starred : ''}`}
                    onClick={() => toggleFeatured(a)}
                    title={a.is_featured ? 'Tanlangan' : 'Tanlash'}
                  >
                    <Star size={14} fill={a.is_featured ? '#f59e0b' : 'none'} color={a.is_featured ? '#f59e0b' : '#94a3b8'} />
                  </button>
                  <button className={s.editBtn} onClick={() => openEdit(a)}>
                    <Edit2 size={13} />
                  </button>
                  <button className={s.delBtn} onClick={() => setDeleteId(a.id)}>
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
              <h3 className={s.cardTitle}>{a.title}</h3>
              <p className={s.cardDesc}>{a.description}</p>
              <div className={s.cardMeta}>
                <span>{formatDate(a.created_at)}</span>
                <span>{a.read_time}</span>
                {a.is_featured && <span className={s.featuredTag}>Tanlangan</span>}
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
              <h2>{modal === 'add' ? 'Yangi maqola' : 'Maqolani tahrirlash'}</h2>
              <button className={s.modalClose} onClick={() => !saving && setModal(null)}><X size={18} /></button>
            </div>
            <div className={s.modalBody}>
              {saveErr && (
                <div className={s.saveErr}><AlertCircle size={14} /> {saveErr}</div>
              )}
              <div className={s.formGrid}>
                <div className={`${s.field} ${s.fieldFull}`}>
                  <label>Sarlavha *</label>
                  <input value={form.title}
                    onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                    placeholder="Maqola sarlavhasi..." />
                </div>
                <div className={s.field}>
                  <label>Kategoriya</label>
                  <select value={form.category}
                    onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div className={s.field}>
                  <label>O'qish vaqti</label>
                  <input value={form.read_time}
                    onChange={e => setForm(f => ({ ...f, read_time: e.target.value }))}
                    placeholder="5 daqiqa" />
                </div>
                <div className={s.field}>
                  <label>Rang</label>
                  <div className={s.colorRow}>
                    <input type="color" value={form.color}
                      onChange={e => setForm(f => ({ ...f, color: e.target.value }))}
                      className={s.colorPicker} />
                    <div className={s.colorSwatches}>
                      {COLORS.map(c => (
                        <button key={c}
                          className={`${s.swatch} ${form.color === c ? s.swatchActive : ''}`}
                          style={{ background: c }}
                          onClick={() => setForm(f => ({ ...f, color: c }))}
                        />
                      ))}
                    </div>
                  </div>
                </div>
                <div className={s.field}>
                  <label>
                    <input type="checkbox" checked={form.is_featured}
                      onChange={e => setForm(f => ({ ...f, is_featured: e.target.checked }))}
                      style={{ marginRight: 8 }} />
                    Tanlangan maqola
                  </label>
                </div>
                <div className={`${s.field} ${s.fieldFull}`}>
                  <label>Qisqa tavsif</label>
                  <textarea rows={2} value={form.description}
                    onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                    placeholder="Maqola haqida qisqacha..." />
                </div>
                <div className={`${s.field} ${s.fieldFull}`}>
                  <label>Mazmun</label>
                  <textarea rows={6} value={form.content}
                    onChange={e => setForm(f => ({ ...f, content: e.target.value }))}
                    placeholder="Maqola matni..." />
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
            <h3>Maqolani o'chirish?</h3>
            <p>Bu amal qaytarib bo'lmaydi.</p>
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
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(280px,1fr))', gap: 16 }}>
      {[...Array(6)].map((_, i) => (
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
