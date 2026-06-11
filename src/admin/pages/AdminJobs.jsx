import { useState } from 'react';
import {
  Plus, Search, Edit2, Trash2, X, Check, MapPin,
  ToggleLeft, ToggleRight, RefreshCw, AlertCircle
} from 'lucide-react';
import { useApi, api } from '../../hooks/useApi';
import s from './AdminJobs.module.css';

const JOB_TYPES = [
  { key: 'full',      label: "To'liq stavka" },
  { key: 'part',      label: "Yarim stavka" },
  { key: 'remote',    label: "Masofaviy" },
  { key: 'freelance', label: "Freelance" },
  { key: 'shift',     label: "Smenali ish" },
];
const LOCATIONS = ['Toshkent', 'Samarqand', 'Buxoro', 'Namangan', 'Andijon', "Farg'ona"];

const emptyForm = {
  title: '', company: '', job_type: 'full', location: 'Toshkent',
  salary_min: '', salary_max: '', description: '',
  requirements: [], benefits: [], tags: [], is_active: true, is_featured: false,
};

export default function AdminJobs() {
  const { data: resp, loading, error, reload } = useApi(() => api.get('/api/jobs/?page_size=100'));
  const { data: companiesResp } = useApi(() => api.get('/api/companies/?page_size=100'));

  const jobs      = resp?.results ?? [];
  const companies = companiesResp?.results ?? [];

  const [search,   setSearch]  = useState('');
  const [modal,    setModal]   = useState(null);
  const [form,     setForm]    = useState(emptyForm);
  const [tagInput, setTagInput] = useState('');
  const [reqInput, setReqInput] = useState('');
  const [benInput, setBenInput] = useState('');
  const [deleteId, setDeleteId] = useState(null);
  const [saving,   setSaving]  = useState(false);
  const [saveErr,  setSaveErr] = useState('');

  const filtered = jobs.filter(j =>
    j.title.toLowerCase().includes(search.toLowerCase()) ||
    (j.company_detail?.name ?? '').toLowerCase().includes(search.toLowerCase())
  );

  const openAdd = () => {
    setForm(emptyForm); setTagInput(''); setReqInput(''); setBenInput('');
    setSaveErr(''); setModal('add');
  };

  const openEdit = (job) => {
    setForm({
      id:          job.id,
      title:       job.title,
      company:     job.company ?? job.company_detail?.id ?? '',
      job_type:    job.job_type,
      location:    job.location,
      salary_min:  job.salary_min ?? '',
      salary_max:  job.salary_max ?? '',
      description: job.description ?? '',
      requirements:Array.isArray(job.requirements) ? [...job.requirements] : [],
      benefits:    Array.isArray(job.benefits) ? [...job.benefits] : [],
      tags:        (job.tags_detail ?? job.tags ?? []).map(t => typeof t === 'string' ? t : t.name),
      is_active:   job.is_active,
      is_featured: job.is_featured,
    });
    setTagInput(''); setReqInput(''); setBenInput('');
    setSaveErr(''); setModal('edit');
  };

  const handleSave = async () => {
    if (!form.title.trim()) {
      setSaveErr('Sarlavha kiritilishi shart!'); return;
    }
    setSaving(true); setSaveErr('');
    try {
      const payload = {
        title:        form.title.trim(),
        job_type:     form.job_type,
        location:     form.location,
        salary_min:   form.salary_min ? Number(String(form.salary_min).replace(/\s/g,'')) : null,
        salary_max:   form.salary_max ? Number(String(form.salary_max).replace(/\s/g,'')) : null,
        description:  form.description,
        requirements: form.requirements,
        benefits:     form.benefits,
        tag_names:    form.tags,
        is_active:    form.is_active,
        is_featured:  form.is_featured,
      };
      if (form.company) payload.company = form.company;
      if (modal === 'add') {
        await api.post('/api/jobs/', payload);
      } else {
        await api.put(`/api/jobs/${form.id}/`, payload);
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
      await api.delete(`/api/jobs/${deleteId}/`);
      await reload();
      setDeleteId(null);
    } catch (e) {
      alert('O\'chirishda xatolik: ' + JSON.stringify(e));
    }
  };

  const toggleActive = async (job) => {
    await api.patch(`/api/jobs/${job.id}/`, { is_active: !job.is_active });
    reload();
  };

  const addItem = (field, input, setInput) => {
    const val = input.trim();
    if (!val || form[field].includes(val)) { setInput(''); return; }
    setForm(f => ({ ...f, [field]: [...f[field], val] }));
    setInput('');
  };
  const removeItem = (field, idx) =>
    setForm(f => ({ ...f, [field]: f[field].filter((_, i) => i !== idx) }));

  if (loading) return <LoadingState />;
  if (error)   return <ErrorState msg={error} onRetry={reload} />;

  return (
    <div className={s.page}>
      <div className={s.header}>
        <div>
          <h1 className={s.title}>Ish e'lonlari</h1>
          <p className={s.sub}>{jobs.length} ta e'lon · backend bilan sinxronlashtirilgan</p>
        </div>
        <div className={s.headerActions}>
          <button className={s.reloadBtn} onClick={reload} title="Yangilash">
            <RefreshCw size={15} />
          </button>
          <button className={s.addBtn} onClick={openAdd}>
            <Plus size={16} /> Yangi qo'shish
          </button>
        </div>
      </div>

      <div className={s.toolbar}>
        <div className={s.searchBox}>
          <Search size={14} />
          <input className={s.searchIn} placeholder="Ish nomi yoki kompaniya..."
            value={search} onChange={e => setSearch(e.target.value)} />
          {search && <button onClick={() => setSearch('')}><X size={13} /></button>}
        </div>
        <span className={s.count}>{filtered.length} ta natija</span>
      </div>

      <div className={s.tableWrap}>
        <table className={s.table}>
          <thead>
            <tr>
              <th>Ish nomi</th>
              <th>Kompaniya</th>
              <th>Ish turi</th>
              <th>Joylashuv</th>
              <th>Maosh</th>
              <th>Holat</th>
              <th>Amallar</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(job => {
              const c = job.company_detail ?? {};
              return (
                <tr key={job.id}>
                  <td>
                    <div className={s.jobCell}>
                      <div className={s.jobLogo} style={{ background: c.logo_color ?? '#e91e8c' }}>
                        <span style={{ color: c.text_color ?? '#fff', fontSize: (c.logo_text?.length ?? 0) > 3 ? 7 : 9, fontWeight: 800 }}>
                          {c.logo_text}
                        </span>
                      </div>
                      <span className={s.jobTitle}>{job.title}</span>
                    </div>
                  </td>
                  <td className={s.muted}>{c.name}</td>
                  <td><span className={s.typeBadge}>{job.type_display}</span></td>
                  <td className={s.muted}><span className={s.locCell}><MapPin size={11}/>{job.location}</span></td>
                  <td className={s.salary}>{job.salary_display}</td>
                  <td>
                    <button
                      className={`${s.statusToggle} ${job.is_active ? s.active : s.inactive}`}
                      onClick={() => toggleActive(job)}
                    >
                      {job.is_active ? <ToggleRight size={18}/> : <ToggleLeft size={18}/>}
                      {job.is_active ? 'Aktiv' : 'Nofaol'}
                    </button>
                  </td>
                  <td>
                    <div className={s.actions}>
                      <button className={s.editBtn} onClick={() => openEdit(job)}><Edit2 size={14}/></button>
                      <button className={s.delBtn} onClick={() => setDeleteId(job.id)}><Trash2 size={14}/></button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className={s.empty}><Search size={32}/><p>Hech narsa topilmadi</p></div>
        )}
      </div>

      {/* Add/Edit Modal */}
      {modal && (
        <div className={s.modalBackdrop} onClick={() => !saving && setModal(null)}>
          <div className={s.modal} onClick={e => e.stopPropagation()}>
            <div className={s.modalHeader}>
              <h2>{modal === 'add' ? "Yangi ish e'loni" : "E'lonni tahrirlash"}</h2>
              <button className={s.modalClose} onClick={() => !saving && setModal(null)}><X size={18}/></button>
            </div>
            <div className={s.modalBody}>
              {saveErr && (
                <div className={s.saveErr}><AlertCircle size={14}/> {saveErr}</div>
              )}
              <div className={s.formGrid}>
                <div className={s.field}>
                  <label>Ish nomi *</label>
                  <input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                    placeholder="Masalan: Marketing menejeri" />
                </div>
                <div className={s.field}>
                  <label>Kompaniya (ixtiyoriy)</label>
                  <select value={form.company}
                    onChange={e => setForm(f => ({ ...f, company: Number(e.target.value) }))}>
                    <option value="">Tanlang...</option>
                    {companies.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div className={s.field}>
                  <label>Ish turi</label>
                  <select value={form.job_type}
                    onChange={e => setForm(f => ({ ...f, job_type: e.target.value }))}>
                    {JOB_TYPES.map(t => <option key={t.key} value={t.key}>{t.label}</option>)}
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
                  <label>Minimal maosh (so'm)</label>
                  <input value={form.salary_min}
                    onChange={e => setForm(f => ({ ...f, salary_min: e.target.value }))}
                    placeholder="5000000" type="number" />
                </div>
                <div className={s.field}>
                  <label>Maksimal maosh (so'm)</label>
                  <input value={form.salary_max}
                    onChange={e => setForm(f => ({ ...f, salary_max: e.target.value }))}
                    placeholder="8000000" type="number" />
                </div>
                <div className={s.field}>
                  <label>
                    <input type="checkbox" checked={form.is_featured}
                      onChange={e => setForm(f => ({ ...f, is_featured: e.target.checked }))}
                      style={{ marginRight: 6 }} />
                    Tanlangan (featured)
                  </label>
                </div>
                <div className={s.field}>
                  <label>
                    <input type="checkbox" checked={form.is_active}
                      onChange={e => setForm(f => ({ ...f, is_active: e.target.checked }))}
                      style={{ marginRight: 6 }} />
                    Aktiv
                  </label>
                </div>
                <div className={`${s.field} ${s.fieldFull}`}>
                  <label>Tavsif</label>
                  <textarea rows={3} value={form.description}
                    onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                    placeholder="Ish haqida..." />
                </div>
                <TagInput label="Talablar" items={form.requirements} input={reqInput}
                  setInput={setReqInput} placeholder="3+ yil tajriba..."
                  onAdd={() => addItem('requirements', reqInput, setReqInput)}
                  onRemove={i => removeItem('requirements', i)} />
                <TagInput label="Afzalliklar" items={form.benefits} input={benInput}
                  setInput={setBenInput} placeholder="Tibbiy sug'urta..."
                  onAdd={() => addItem('benefits', benInput, setBenInput)}
                  onRemove={i => removeItem('benefits', i)} />
                <TagInput label="Teglar (ko'nikmalar)" items={form.tags} input={tagInput}
                  setInput={setTagInput} placeholder="Excel, Python, Muloqot..."
                  onAdd={() => addItem('tags', tagInput, setTagInput)}
                  onRemove={i => removeItem('tags', i)} />
              </div>
            </div>
            <div className={s.modalFooter}>
              <button className={s.cancelBtn} onClick={() => !saving && setModal(null)}>Bekor qilish</button>
              <button className={s.saveBtn} onClick={handleSave} disabled={saving}>
                {saving ? <span className={s.spin}/> : <Check size={15}/>}
                {saving ? 'Saqlanmoqda...' : 'Saqlash'}
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteId && (
        <div className={s.modalBackdrop} onClick={() => setDeleteId(null)}>
          <div className={s.confirmModal} onClick={e => e.stopPropagation()}>
            <Trash2 size={32} color="#ef4444"/>
            <h3>O'chirishni tasdiqlang</h3>
            <p>Bu ish e'loni doimiy o'chiriladi.</p>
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

function TagInput({ label, items, input, setInput, onAdd, onRemove, placeholder }) {
  return (
    <div className={`${s.field} ${s.fieldFull}`}>
      <label>{label}</label>
      <div className={s.tagWrap}>
        {items.map((item, i) => (
          <span key={i} className={s.tag}>{item}
            <button onClick={() => onRemove(i)}><X size={11}/></button>
          </span>
        ))}
        <input className={s.tagInput} value={input}
          onChange={e => setInput(e.target.value)} placeholder={placeholder}
          onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); onAdd(); }}} />
        <button className={s.tagAddBtn} onClick={onAdd}>+</button>
      </div>
    </div>
  );
}

function LoadingState() {
  return (
    <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
      {[...Array(5)].map((_, i) => (
        <div key={i} style={{ height:52, background:'#f1f5f9', borderRadius:8, animation:'pulse 1.5s ease-in-out infinite' }}/>
      ))}
    </div>
  );
}

function ErrorState({ msg, onRetry }) {
  return (
    <div style={{ textAlign:'center', padding:'48px 20px', color:'#ef4444' }}>
      <AlertCircle size={36}/><p>{msg}</p>
      <button onClick={onRetry} style={{ marginTop:12, padding:'8px 18px', background:'#ef4444', color:'#fff', border:'none', borderRadius:8, cursor:'pointer' }}>
        Qayta urinish
      </button>
    </div>
  );
}
