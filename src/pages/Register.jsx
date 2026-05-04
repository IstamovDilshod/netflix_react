import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import useAuthStore from '../store/authStore';
import '../style.css'

export default function Register() {
  const [form, setForm] = useState({ username: '', email: '', password: '', password2: '' });
  const [showPass, setShowPass] = useState(false);
  const [showPass2, setShowPass2] = useState(false);
  const [localError, setLocalError] = useState('');
  const { register, loading, error, clearError } = useAuthStore();
  const navigate = useNavigate();

  const getStrength = (p) => {
    if (!p) return 0;
    let s = 0;
    if (p.length >= 4) s++;
    if (p.length >= 7) s++;
    if (p.length >= 10) s++;
    if (/[^a-zA-Z0-9]/.test(p)) s++;
    return s;
  };

  const strengthLabel = ['', 'Juda zaif', 'Zaif', "O'rtacha", 'Kuchli'];
  const strength = getStrength(form.password);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError('');
    clearError();
    if (form.password !== form.password2) { setLocalError('Parollar mos kelmadi'); return; }
    if (form.password.length < 8) { setLocalError("Parol kamida 8 ta belgidan iborat bo'lsin"); return; }
    const res = await register(form);
    if (res.ok) navigate('/');
  };

  const errMsg = localError || error?.non_field_errors?.[0] || error?.email?.[0] || error?.username?.[0] || error?.password?.[0] || error?.detail || '';

  return (
    <div className="auth-page">
      <div className="auth-page__bg-glow auth-page__bg-glow--1" />
      <div className="auth-page__bg-glow auth-page__bg-glow--2" />

      <div className="auth-card">
        <div className="auth-card__logo">
          <div className="auth-card__logo-icon">▶</div>
          <span className="auth-card__logo-text">StreamUZ</span>
        </div>

        <div className="auth-card__header">
          <h1 className="auth-card__title">Hisob yaratish 🚀</h1>
          <p className="auth-card__subtitle">Bepul ro'yxatdan o'ting</p>
        </div>

        {errMsg && <div className="error-box">⚠️ {errMsg}</div>}

        <form className="auth-form" onSubmit={handleSubmit}>

          {/* Username */}
          <div className="form-field">
            <label className="form-label">Username</label>
            <div className={`form-input-wrap ${error?.username ? 'form-input-wrap--error' : ''}`}>
              <span className="form-input-icon">👤</span>
              <input className="form-input" placeholder="username" value={form.username}
                onChange={e => setForm({ ...form, username: e.target.value })} required />
            </div>
            {error?.username && <span className="form-field-error">⚠ {error.username[0]}</span>}
          </div>

          {/* Email */}
          <div className="form-field">
            <label className="form-label">Email</label>
            <div className={`form-input-wrap ${error?.email ? 'form-input-wrap--error' : ''}`}>
              <span className="form-input-icon">✉️</span>
              <input className="form-input" type="email" placeholder="email@example.com" value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })} required />
            </div>
            {error?.email && <span className="form-field-error">⚠ {error.email[0]}</span>}
          </div>

          {/* Password */}
          <div className="form-field">
            <label className="form-label">Parol</label>
            <div className="form-input-wrap">
              <span className="form-input-icon">🔒</span>
              <input className="form-input" type={showPass ? 'text' : 'password'}
                placeholder="Kamida 8 ta belgi" value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })} required />
              <button type="button" className="form-eye-btn" onClick={() => setShowPass(!showPass)}>
                {showPass ? '🙈' : '👁️'}
              </button>
            </div>
            {form.password && (
              <div className="strength-wrap">
                {[1,2,3,4].map(i => (
                  <div key={i} className={`strength-bar ${strength >= i ? `strength-bar--${i}` : ''}`} />
                ))}
                <span className="strength-text">{strengthLabel[strength]}</span>
              </div>
            )}
          </div>

          {/* Password2 */}
          <div className="form-field">
            <label className="form-label">Parolni tasdiqlang</label>
            <div className={`form-input-wrap ${form.password2 && form.password !== form.password2 ? 'form-input-wrap--error' : ''}`}>
              <span className="form-input-icon">🔒</span>
              <input className="form-input" type={showPass2 ? 'text' : 'password'}
                placeholder="Parolni qaytaring" value={form.password2}
                onChange={e => setForm({ ...form, password2: e.target.value })} required />
              <button type="button" className="form-eye-btn" onClick={() => setShowPass2(!showPass2)}>
                {showPass2 ? '🙈' : '👁️'}
              </button>
            </div>
            {form.password2 && form.password !== form.password2 && (
              <span className="form-field-error">⚠ Parollar mos kelmadi</span>
            )}
          </div>

          <button type="submit" className="submit-btn" disabled={loading}>
            {loading ? <span className="spinner" /> : "Ro'yxatdan o'tish →"}
          </button>
        </form>

        <div className="info-box">
          <span className="info-box__icon">ℹ️</span>
          <p className="info-box__text">
            Ro'yxatdan o'tgach oddiy foydalanuvchi sifatida kirasiz.
            Admin huquqi faqat adminlar tomonidan beriladi.
          </p>
        </div>

        <p className="auth-switch">
          Hisob bormi? <Link to="/login">Kirish</Link>
        </p>
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}