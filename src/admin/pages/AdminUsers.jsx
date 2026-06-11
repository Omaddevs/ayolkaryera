import { useState } from 'react';
import { Search, X, Edit2, Trash2, Check, Shield, User, Ban, RefreshCw, AlertCircle } from 'lucide-react';
import { useApi, api } from '../../hooks/useApi';
import s from './AdminUsers.module.css';

const ROLE_CFG = {
  user:     { label: 'Foydalanuvchi', color: '#3b82f6', bg: '#eff6ff' },
  employer: { label: 'Ish beruvchi',  color: '#8b5cf6', bg: '#f5f3ff' },
  admin:    { label: 'Admin',         color: '#e91e8c', bg: '#fdf2f8' },
};

const STATUS_CFG = {
  active:   { label: 'Aktiv',     color: '#10b981', bg: '#ecfdf5' },
  inactive: { label: 'Nofaol',    color: '#f59e0b', bg: '#fffbeb' },
};

export default function AdminUsers() {
  const { data: resp, loading, error, reload } = useApi(() => api.get('/api/auth/users/?page_size=200'));

  const users = resp?.results ?? [];

  const [search,     setSearch]     = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [modal,      setModal]      = useState(null);
  const [form,       setForm]       = useState(null);
  const [deleteId,   setDeleteId]   = useState(null);
  const [saving,     setSaving]     = useState(false);
  const [saveErr,    setSaveErr]    = useState('');

  const filtered = users.filter(u => {
    const name = `${u.first_name} ${u.last_name}`.trim() || u.username || '';
    const q = search.toLowerCase();
    const matchQ = name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
    const matchRole = roleFilter === 'all' || u.role === roleFilter;
    return matchQ && matchRole;
  });

  const displayName = (u) =>
    `${u.first_name} ${u.last_name}`.trim() || u.username || u.email;

  const openEdit = (u) => {
    setForm({
      id:         u.id,
      first_name: u.first_name ?? '',
      last_name:  u.last_name  ?? '',
      email:      u.email,
      phone:      u.phone      ?? '',
      location:   u.location   ?? '',
      role:       u.role       ?? 'user',
      is_active:  u.is_active,
    });
    setSaveErr(''); setModal('edit');
  };

  const handleSave = async () => {
    setSaving(true); setSaveErr('');
    try {
      await api.patch(`/api/auth/users/${form.id}/`, {
        first_name: form.first_name,
        last_name:  form.last_name,
        phone:      form.phone,
        location:   form.location,
        role:       form.role,
        is_active:  form.is_active,
      });
      await reload();
      setModal(null);
    } catch (e) {
      setSaveErr(JSON.stringify(e));
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (u) => {
    await api.patch(`/api/auth/users/${u.id}/`, { is_active: !u.is_active });
    reload();
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/api/auth/users/${deleteId}/`);
      await reload();
      setDeleteId(null);
    } catch (e) {
      alert("O'chirishda xatolik: " + JSON.stringify(e));
    }
  };

  const getInitials = (u) => {
    const name = displayName(u);
    return name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
  };
  const avatarColors = ['#e91e8c', '#8b5cf6', '#3b82f6', '#10b981', '#f59e0b', '#ef4444'];
  const colorFor = (id) => avatarColors[id % avatarColors.length];

  if (loading) return <LoadingState />;
  if (error)   return <ErrorState msg={error} onRetry={reload} />;

  return (
    <div className={s.page}>
      <div className={s.header}>
        <div>
          <h1 className={s.title}>Foydalanuvchilar</h1>
          <p className={s.sub}>{users.length} ta ro'yxatdan o'tgan · backend bilan sinxronlashtirilgan</p>
        </div>
        <button className={s.reloadBtn} onClick={reload} title="Yangilash">
          <RefreshCw size={15} />
        </button>
      </div>

      <div className={s.toolbar}>
        <div className={s.searchBox}>
          <Search size={14} />
          <input className={s.searchIn} placeholder="Ism yoki email bo'yicha qidirish..."
            value={search} onChange={e => setSearch(e.target.value)} />
          {search && <button onClick={() => setSearch('')}><X size={13} /></button>}
        </div>
        <div className={s.roleTabs}>
          {['all', 'user', 'employer', 'admin'].map(r => (
            <button
              key={r}
              className={`${s.roleTab} ${roleFilter === r ? s.roleActive : ''}`}
              onClick={() => setRoleFilter(r)}
            >
              {r === 'all' ? 'Barchasi' : ROLE_CFG[r]?.label}
            </button>
          ))}
        </div>
      </div>

      <div className={s.tableWrap}>
        <table className={s.table}>
          <thead>
            <tr>
              <th>Foydalanuvchi</th>
              <th>Email</th>
              <th>Joylashuv</th>
              <th>Rol</th>
              <th>Holat</th>
              <th>Amallar</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(u => {
              const rc = ROLE_CFG[u.role] ?? ROLE_CFG.user;
              const sc = u.is_active ? STATUS_CFG.active : STATUS_CFG.inactive;
              return (
                <tr key={u.id}>
                  <td>
                    <div className={s.userCell}>
                      <div className={s.avatar} style={{ background: colorFor(u.id) }}>
                        {getInitials(u)}
                      </div>
                      <div>
                        <span className={s.userName}>{displayName(u)}</span>
                        <span className={s.userDate}>{u.created_at ? new Date(u.created_at).toLocaleDateString('uz-UZ') : ''}</span>
                      </div>
                    </div>
                  </td>
                  <td className={s.muted}>{u.email}</td>
                  <td className={s.muted}>{u.location || '—'}</td>
                  <td>
                    <span className={s.badge} style={{ color: rc.color, background: rc.bg }}>
                      {rc.label}
                    </span>
                  </td>
                  <td>
                    <span className={s.badge} style={{ color: sc.color, background: sc.bg }}>
                      {sc.label}
                    </span>
                  </td>
                  <td>
                    <div className={s.actions}>
                      <button className={s.editBtn} onClick={() => openEdit(u)} title="Tahrirlash">
                        <Edit2 size={14} />
                      </button>
                      <button
                        className={`${s.blockBtn} ${!u.is_active ? s.unblockBtn : ''}`}
                        onClick={() => toggleActive(u)}
                        title={u.is_active ? "Bloklash" : "Blokdan chiqarish"}
                      >
                        {u.is_active ? <Ban size={14} /> : <Shield size={14} />}
                      </button>
                      <button className={s.delBtn} onClick={() => setDeleteId(u.id)} title="O'chirish">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className={s.empty}><User size={32} /><p>Foydalanuvchi topilmadi</p></div>
        )}
      </div>

      {modal === 'edit' && form && (
        <div className={s.modalBackdrop} onClick={() => !saving && setModal(null)}>
          <div className={s.modal} onClick={e => e.stopPropagation()}>
            <div className={s.modalHeader}>
              <h2>Foydalanuvchini tahrirlash</h2>
              <button className={s.modalClose} onClick={() => !saving && setModal(null)}><X size={18} /></button>
            </div>
            <div className={s.modalBody}>
              {saveErr && (
                <div className={s.saveErr}><AlertCircle size={14} /> {saveErr}</div>
              )}
              <div className={s.formGrid}>
                <div className={s.field}>
                  <label>Ism</label>
                  <input value={form.first_name}
                    onChange={e => setForm(f => ({ ...f, first_name: e.target.value }))} />
                </div>
                <div className={s.field}>
                  <label>Familiya</label>
                  <input value={form.last_name}
                    onChange={e => setForm(f => ({ ...f, last_name: e.target.value }))} />
                </div>
                <div className={s.field}>
                  <label>Email</label>
                  <input type="email" value={form.email} disabled style={{ background: '#f8fafc', color: '#94a3b8' }} />
                </div>
                <div className={s.field}>
                  <label>Telefon</label>
                  <input value={form.phone}
                    onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} />
                </div>
                <div className={s.field}>
                  <label>Joylashuv</label>
                  <input value={form.location}
                    onChange={e => setForm(f => ({ ...f, location: e.target.value }))} />
                </div>
                <div className={s.field}>
                  <label>Rol</label>
                  <select value={form.role}
                    onChange={e => setForm(f => ({ ...f, role: e.target.value }))}>
                    <option value="user">Foydalanuvchi</option>
                    <option value="employer">Ish beruvchi</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
                <div className={s.field}>
                  <label>
                    <input type="checkbox" checked={form.is_active}
                      onChange={e => setForm(f => ({ ...f, is_active: e.target.checked }))}
                      style={{ marginRight: 8 }} />
                    Aktiv foydalanuvchi
                  </label>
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
            <h3>Foydalanuvchini o'chirish?</h3>
            <p>Barcha ma'lumotlar o'chiriladi.</p>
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
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {[...Array(5)].map((_, i) => (
        <div key={i} style={{ height: 52, background: '#f1f5f9', borderRadius: 8, animation: 'pulse 1.5s ease-in-out infinite' }} />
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
