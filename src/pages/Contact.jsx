import { useState } from 'react';
import { Phone, User, MessageSquare, Send, MapPin, CheckCircle, AlertCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import s from './Contact.module.css';

export default function Contact() {
  const { toast } = useApp();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!name.trim() || !phone.trim() || !message.trim()) {
      setError('Barcha maydonlarni to\'ldiring.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/contact/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          message: message.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || data.message || 'Xatolik yuz berdi');

      setSent(true);
      setName('');
      setPhone('');
      setMessage('');
      toast('Xabaringiz yuborildi! Tez orada javob beramiz.', 'success');
    } catch (err) {
      setError(err.message || 'Xabar yuborilmadi. Qayta urinib ko\'ring.');
    } finally {
      setLoading(false);
    }
  };

  if (sent) {
    return (
      <div className={s.page}>
        <div className={s.successCard}>
          <div className={s.successIcon}><CheckCircle size={40} /></div>
          <h1 className={s.successTitle}>Xabaringiz qabul qilindi!</h1>
          <p className={s.successText}>
            Murojaatingiz admin panelga yuborildi. Mutaxassislarimiz tez orada siz bilan bog'lanadi.
          </p>
          <button type="button" className={s.submitBtn} onClick={() => setSent(false)}>
            Yana xabar yuborish
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={s.page}>
      <div className={s.header}>
        <h1 className={s.title}>Biz bilan bog'lanish</h1>
        <p className={s.sub}>Savol, taklif yoki murojaatingizni yozing — admin jamoamiz javob beradi</p>
      </div>

      <div className={s.grid}>
        <form className={s.form} onSubmit={handleSubmit}>
          {error && (
            <div className={s.errorBox}>
              <AlertCircle size={15} />
              <span>{error}</span>
            </div>
          )}

          <label className={s.field}>
            <span className={s.label}>Ismingiz</span>
            <div className={s.inputWrap}>
              <User size={16} className={s.inputIcon} />
              <input
                className={s.input}
                placeholder="To'liq ismingiz"
                value={name}
                onChange={e => setName(e.target.value)}
              />
            </div>
          </label>

          <label className={s.field}>
            <span className={s.label}>Telefon raqam</span>
            <div className={s.inputWrap}>
              <Phone size={16} className={s.inputIcon} />
              <input
                className={s.input}
                type="tel"
                placeholder="+998 90 123 45 67"
                value={phone}
                onChange={e => setPhone(e.target.value)}
              />
            </div>
          </label>

          <label className={s.field}>
            <span className={s.label}>Xabar</span>
            <div className={`${s.inputWrap} ${s.textareaWrap}`}>
              <MessageSquare size={16} className={s.inputIcon} />
              <textarea
                className={s.textarea}
                placeholder="Savolingiz yoki murojaatingizni yozing..."
                rows={5}
                value={message}
                onChange={e => setMessage(e.target.value)}
              />
            </div>
          </label>

          <button type="submit" className={s.submitBtn} disabled={loading}>
            {loading ? 'Yuborilmoqda...' : 'Xabar yuborish'}
            {!loading && <Send size={16} />}
          </button>
        </form>

        <aside className={s.info}>
          <h2 className={s.infoTitle}>Aloqa ma'lumotlari</h2>
          <div className={s.infoItem}>
            <Phone size={18} />
            <div>
              <span className={s.infoLabel}>Telefon</span>
              <span className={s.infoVal}>+998 90 687 75 77</span>
            </div>
          </div>
          <div className={s.infoItem}>
            <MapPin size={18} />
            <div>
              <span className={s.infoLabel}>Manzil</span>
              <span className={s.infoVal}>Toshkent, O'zbekiston</span>
            </div>
          </div>
          <p className={s.infoNote}>
            Ish vaqti: Dushanba — Juma, 09:00 — 18:00. Murojaatlarga 24 soat ichida javob beriladi.
          </p>
        </aside>
      </div>
    </div>
  );
}
