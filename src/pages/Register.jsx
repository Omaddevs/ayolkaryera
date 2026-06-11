import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff, UserPlus, AlertCircle, Check } from 'lucide-react';
import { useApp } from '../context/AppContext';
import s from './Login.module.css';

export default function Register() {
  const navigate = useNavigate();
  const { toast } = useApp();

  const [form,     setForm]     = useState({ email: '', username: '', first_name: '', last_name: '', password: '', password2: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState('');
  const [success,  setSuccess]  = useState(false);

  const p = (k, v) => setForm(prev => ({ ...prev, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.email || !form.password || !form.password2) {
      setError("Barcha majburiy maydonlarni to'ldiring."); return;
    }
    if (form.password !== form.password2) {
      setError("Parollar mos kelmadi."); return;
    }
    if (form.password.length < 8) {
      setError("Parol kamida 8 ta belgi bo'lishi kerak."); return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/register/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email:      form.email,
          username:   form.username || form.email.split('@')[0],
          first_name: form.first_name,
          last_name:  form.last_name,
          password:   form.password,
          password2:  form.password2,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        const msg = data.email?.[0] || data.username?.[0] || data.password?.[0] || data.detail || "Ro'yxatdan o'tishda xatolik.";
        throw new Error(msg);
      }
      setSuccess(true);
      toast("Ro'yxatdan muvaffaqiyatli o'tdingiz! ✅", 'success');
      setTimeout(() => navigate('/login'), 2000);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className={s.page}>
        <div className={s.card}>
          <div className={s.cardHeader}>
            <div className={s.iconWrap} style={{ background: '#ecfdf5' }}>
              <Check size={28} color="#10b981" />
            </div>
            <h1 className={s.title}>Muvaffaqiyatli!</h1>
            <p className={s.sub}>Ro'yxatdan o'tish yakunlandi. Kirish sahifasiga yo'naltirilmoqdasiz...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={s.page}>
      <div className={s.card}>
        <div className={s.cardHeader}>
          <div className={s.iconWrap}>
            <UserPlus size={24} color="var(--primary)" />
          </div>
          <h1 className={s.title}>Ro'yxatdan o'tish</h1>
          <p className={s.sub}>AyolKaryera hisobini yarating</p>
        </div>

        {error && (
          <div className={s.errorBox}>
            <AlertCircle size={15} />
            <span>{error}</span>
          </div>
        )}

        <form className={s.form} onSubmit={handleSubmit} noValidate>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className={s.field}>
              <label>Ism</label>
              <input className={s.input} value={form.first_name} onChange={e => p('first_name', e.target.value)} placeholder="Malika" />
            </div>
            <div className={s.field}>
              <label>Familiya</label>
              <input className={s.input} value={form.last_name} onChange={e => p('last_name', e.target.value)} placeholder="Nosirova" />
            </div>
          </div>

          <div className={s.field}>
            <label>Email *</label>
            <input
              type="email"
              className={s.input}
              value={form.email}
              onChange={e => p('email', e.target.value)}
              placeholder="email@example.com"
              autoComplete="email"
            />
          </div>

          <div className={s.field}>
            <label>Parol * <span style={{ fontWeight: 400, color: 'var(--text-3)' }}>(kamida 8 belgi)</span></label>
            <div className={s.passWrap}>
              <input
                type={showPass ? 'text' : 'password'}
                className={`${s.input} ${s.passInput}`}
                value={form.password}
                onChange={e => p('password', e.target.value)}
                placeholder="••••••••"
                autoComplete="new-password"
              />
              <button type="button" className={s.eyeBtn} onClick={() => setShowPass(v => !v)} tabIndex={-1}>
                {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <div className={s.field}>
            <label>Parolni tasdiqlash *</label>
            <input
              type={showPass ? 'text' : 'password'}
              className={s.input}
              value={form.password2}
              onChange={e => p('password2', e.target.value)}
              placeholder="••••••••"
              autoComplete="new-password"
            />
          </div>

          <button type="submit" className={s.submitBtn} disabled={loading}>
            {loading ? <span className={s.spinner} /> : <UserPlus size={17} />}
            {loading ? "Ro'yxatdan o'tilmoqda..." : "Ro'yxatdan o'tish"}
          </button>
        </form>

        <div className={s.footer}>
          <span>Hisobingiz bormi?</span>
          <Link to="/login" className={s.link}>Kirish</Link>
        </div>
      </div>
    </div>
  );
}
