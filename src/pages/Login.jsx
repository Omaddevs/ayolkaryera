import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff, LogIn, AlertCircle, User } from 'lucide-react';
import { useApp } from '../context/AppContext';
import s from './Login.module.css';

export default function Login() {
  const navigate = useNavigate();
  const { toast } = useApp();

  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email || !password) { setError("Email va parolni kiriting."); return; }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/login/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Email yoki parol noto'g'ri.");

      localStorage.setItem('access_token',  data.access);
      localStorage.setItem('refresh_token', data.refresh);
      localStorage.setItem('user',          JSON.stringify(data.user));

      toast("Tizimga muvaffaqiyatli kirdingiz! ✅", 'success');
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={s.page}>
      <div className={s.card}>
        <div className={s.cardHeader}>
          <div className={s.iconWrap}>
            <User size={24} color="var(--primary)" />
          </div>
          <h1 className={s.title}>Tizimga kirish</h1>
          <p className={s.sub}>AyolKaryera hisobingizga kiring</p>
        </div>

        {error && (
          <div className={s.errorBox}>
            <AlertCircle size={15} />
            <span>{error}</span>
          </div>
        )}

        <form className={s.form} onSubmit={handleSubmit} noValidate>
          <div className={s.field}>
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              className={s.input}
              placeholder="email@example.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              autoComplete="email"
              autoFocus
            />
          </div>

          <div className={s.field}>
            <label htmlFor="password">Parol</label>
            <div className={s.passWrap}>
              <input
                id="password"
                type={showPass ? 'text' : 'password'}
                className={`${s.input} ${s.passInput}`}
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                autoComplete="current-password"
              />
              <button type="button" className={s.eyeBtn} onClick={() => setShowPass(v => !v)} tabIndex={-1}>
                {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button type="submit" className={s.submitBtn} disabled={loading}>
            {loading ? <span className={s.spinner} /> : <LogIn size={17} />}
            {loading ? 'Kirilmoqda...' : 'Kirish'}
          </button>
        </form>

        <div className={s.footer}>
          <span>Hisobingiz yo'qmi?</span>
          <Link to="/register" className={s.link}>Ro'yxatdan o'tish</Link>
        </div>
      </div>
    </div>
  );
}
