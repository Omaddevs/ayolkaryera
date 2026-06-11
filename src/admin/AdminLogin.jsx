import { useState, useEffect } from 'react';
import { Shield, Eye, EyeOff, LogIn, AlertCircle } from 'lucide-react';
import s from './AdminLogin.module.css';

const DEMO_CREDENTIALS = {
  email: 'admin@ayolkaryera.uz',
  password: 'admin1234',
};

function isAdminUser(user) {
  return user?.role === 'admin' || user?.is_staff || user?.is_superuser;
}

function parseLoginError(data) {
  if (typeof data?.detail === 'string') return data.detail;
  if (Array.isArray(data?.non_field_errors) && data.non_field_errors[0]) {
    return data.non_field_errors[0];
  }
  const firstField = data?.email?.[0] || data?.password?.[0];
  if (firstField) return firstField;
  return "Email yoki parol noto'g'ri.";
}

function hasAdminSession() {
  try {
    const u = JSON.parse(localStorage.getItem('admin_user') || 'null');
    return !!localStorage.getItem('access_token') && isAdminUser(u);
  } catch {
    return false;
  }
}

export default function AdminLogin() {
  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState('');

  useEffect(() => {
    if (hasAdminSession()) window.location.replace('/admin');
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email || !password) {
      setError('Email va parolni kiriting.');
      return;
    }

    setLoading(true);
    try {
      let res;
      try {
        res = await fetch('/api/auth/login/', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        });
      } catch {
        throw new Error('Server bilan bog\'lanib bo\'lmadi. Backend ishlayotganini tekshiring (port 8000).');
      }

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(parseLoginError(data));
      }

      if (!data.access || !data.refresh) {
        throw new Error('Server javobi noto\'g\'ri. Qayta urinib ko\'ring.');
      }

      if (!isAdminUser(data.user)) {
        throw new Error('Sizda admin huquqi yo\'q. Admin email va parolidan foydalaning.');
      }

      localStorage.setItem('access_token',  data.access);
      localStorage.setItem('refresh_token', data.refresh);
      localStorage.setItem('admin_user',    JSON.stringify(data.user));
      localStorage.removeItem('user');

      // Full reload — avoids race with in-flight API calls clearing fresh tokens
      window.location.replace('/admin');
    } catch (err) {
      setError(err.message || 'Kirishda xatolik yuz berdi.');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = () => {
    setEmail(DEMO_CREDENTIALS.email);
    setPassword(DEMO_CREDENTIALS.password);
    setError('');
  };

  return (
    <div className={s.page}>
      <div className={s.left}>
        <div className={s.leftInner}>
          <div className={s.brandMark}>
            <Shield size={28} color="#fff" />
          </div>
          <h1 className={s.brandName}>AyolKaryera</h1>
          <p className={s.brandTagline}>Admin boshqaruv paneli</p>

          <div className={s.features}>
            {[
              { icon: '📊', text: 'Statistika va tahlil' },
              { icon: '💼', text: "Ish e'lonlarini boshqarish" },
              { icon: '🏢', text: 'Kompaniyalar katalogi' },
              { icon: '👥', text: 'Foydalanuvchilar nazorati' },
            ].map((f) => (
              <div key={f.text} className={s.featureItem}>
                <span className={s.featureIcon}>{f.icon}</span>
                <span>{f.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className={s.right}>
        <div className={s.card}>
          <div className={s.cardHeader}>
            <div className={s.cardIcon}>
              <Shield size={22} color="#e91e8c" />
            </div>
            <h2 className={s.cardTitle}>Admin kirish</h2>
            <p className={s.cardSub}>Boshqaruv paneliga kirish uchun ma'lumotlaringizni kiriting</p>
          </div>

          {error && (
            <div className={s.errorBox}>
              <AlertCircle size={15} />
              <span>{error}</span>
            </div>
          )}

          <form className={s.form} onSubmit={handleSubmit} noValidate>
            <div className={s.field}>
              <label htmlFor="email">Email manzil</label>
              <input
                id="email"
                type="email"
                className={s.input}
                placeholder="admin@ayolkaryera.uz"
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
                <button
                  type="button"
                  className={s.eyeBtn}
                  onClick={() => setShowPass(v => !v)}
                  tabIndex={-1}
                >
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className={s.submitBtn}
              disabled={loading}
            >
              {loading ? (
                <span className={s.spinner} />
              ) : (
                <>
                  <LogIn size={17} />
                  Kirish
                </>
              )}
            </button>
          </form>

          <div className={s.divider}>
            <span>yoki</span>
          </div>

          <button className={s.demoBtn} onClick={fillDemo} type="button">
            Demo ma'lumotlarni to'ldirish
          </button>

          <div className={s.hint}>
            <p><strong>Email:</strong> admin@ayolkaryera.uz</p>
            <p><strong>Parol:</strong> admin1234</p>
          </div>
        </div>
      </div>
    </div>
  );
}
