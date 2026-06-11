import { useState } from 'react';
import { Search, X, Eye, RefreshCw, AlertCircle, Mail, Phone, User } from 'lucide-react';
import { useApi, api } from '../../hooks/useApi';
import s from './AdminContacts.module.css';

export default function AdminContacts() {
  const { data: resp, loading, error, reload } = useApi(() => api.get('/api/contact/?page_size=200'));
  const items = resp?.results ?? (Array.isArray(resp) ? resp : []);

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [selected, setSelected] = useState(null);

  const filtered = items.filter(item => {
    const q = search.toLowerCase();
    const matchQ = item.name.toLowerCase().includes(q) ||
      item.phone.includes(q) ||
      item.message.toLowerCase().includes(q);
    const matchF = filter === 'all' ||
      (filter === 'unread' && !item.is_read) ||
      (filter === 'read' && item.is_read);
    return matchQ && matchF;
  });

  const markRead = async (id, isRead = true) => {
    try {
      await api.patch(`/api/contact/${id}/mark_read/`, { is_read: isRead });
      reload();
      if (selected?.id === id) setSelected(prev => ({ ...prev, is_read: isRead }));
    } catch (e) {
      alert('Xatolik: ' + JSON.stringify(e));
    }
  };

  const formatDate = (dt) => dt ? new Date(dt).toLocaleString('uz-UZ') : '';

  if (loading) return <div className={s.center}><RefreshCw size={24} className={s.spin} /></div>;
  if (error) return (
    <div className={s.center}>
      <AlertCircle size={24} />
      <p>{error}</p>
      <button type="button" onClick={reload}>Qayta urinish</button>
    </div>
  );

  return (
    <div className={s.page}>
      <div className={s.header}>
        <div>
          <h1 className={s.title}>Aloqa murojaatlari</h1>
          <p className={s.sub}>
            {items.length} ta murojaat · {items.filter(i => !i.is_read).length} ta o'qilmagan
          </p>
        </div>
        <button type="button" className={s.reloadBtn} onClick={reload} title="Yangilash">
          <RefreshCw size={15} />
        </button>
      </div>

      <div className={s.toolbar}>
        <div className={s.searchBox}>
          <Search size={14} />
          <input
            className={s.searchIn}
            placeholder="Ism, telefon yoki xabar..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          {search && <button type="button" onClick={() => setSearch('')}><X size={13} /></button>}
        </div>
        <div className={s.tabs}>
          {[
            { id: 'all', label: 'Barchasi' },
            { id: 'unread', label: "O'qilmagan" },
            { id: 'read', label: "O'qilgan" },
          ].map(t => (
            <button
              key={t.id}
              type="button"
              className={`${s.tab} ${filter === t.id ? s.tabActive : ''}`}
              onClick={() => setFilter(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className={s.body}>
        <div className={s.tableWrap}>
          <table className={s.table}>
            <thead>
              <tr>
                <th>Ism</th>
                <th>Telefon</th>
                <th>Xabar</th>
                <th>Sana</th>
                <th>Holat</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className={s.empty}>Murojaat topilmadi</td>
                </tr>
              ) : filtered.map(item => (
                <tr key={item.id} className={selected?.id === item.id ? s.rowActive : ''}>
                  <td className={s.name}>{item.name}</td>
                  <td className={s.muted}>{item.phone}</td>
                  <td className={s.msgPreview}>{item.message.slice(0, 60)}{item.message.length > 60 ? '…' : ''}</td>
                  <td className={s.muted}>{formatDate(item.created_at)}</td>
                  <td>
                    <span className={`${s.badge} ${item.is_read ? s.badgeRead : s.badgeUnread}`}>
                      {item.is_read ? "O'qilgan" : "Yangi"}
                    </span>
                  </td>
                  <td>
                    <button type="button" className={s.viewBtn} onClick={() => setSelected(item)}>
                      <Eye size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {selected && (
          <div className={s.detail}>
            <div className={s.detailHeader}>
              <h3 className={s.detailTitle}>{selected.name}</h3>
              <button type="button" className={s.detailClose} onClick={() => setSelected(null)}>
                <X size={16} />
              </button>
            </div>
            <div className={s.detailBody}>
              <div className={s.detailRow}>
                <User size={14} />
                <span>{selected.name}</span>
              </div>
              <div className={s.detailRow}>
                <Phone size={14} />
                <a href={`tel:${selected.phone}`}>{selected.phone}</a>
              </div>
              <div className={s.detailRow}>
                <Mail size={14} />
                <span>{formatDate(selected.created_at)}</span>
              </div>
              <div className={s.messageBox}>
                <p>{selected.message}</p>
              </div>
              {!selected.is_read && (
                <button type="button" className={s.markBtn} onClick={() => markRead(selected.id, true)}>
                  O'qildi deb belgilash
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
