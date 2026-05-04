import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import useAuthStore from '../store/authStore';
import '../style.css'

export default function Login() {
  const [form, setForm] = useState({ username: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const { login, loading, error, clearError } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    clearError();
    const res = await login(form);
    if (res.ok) navigate(res.isAdmin ? '/admin-panel' : '/');
  };

  const errMsg = error?.non_field_errors?.[0] || error?.detail || '';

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
          <h1 className="auth-card__title">Xush kelibsiz 👋</h1>
          <p className="auth-card__subtitle">Hisobingizga kiring</p>
        </div>

        {errMsg && (
          <div className="error-box">⚠️ {errMsg}</div>
        )}

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="form-field">
            <label className="form-label">Username</label>
            <div className="form-input-wrap">
              <span className="form-input-icon">👤</span>
              <input
                className="form-input"
                placeholder="username"
                value={form.username}
                onChange={e => setForm({ ...form, username: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="form-field">
            <label className="form-label">Parol</label>
            <div className="form-input-wrap">
              <span className="form-input-icon">🔒</span>
              <input
                className="form-input"
                type={showPass ? 'text' : 'password'}
                placeholder="••••••••"
                value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
                required
              />
              <button type="button" className="form-eye-btn" onClick={() => setShowPass(!showPass)}>
                {showPass ? '🙈' : '👁️'}
              </button>
            </div>
          </div>

          <button type="submit" className="submit-btn" disabled={loading}>
            {loading ? <span className="spinner" /> : 'Kirish →'}
          </button>
        </form>

        <div className="info-box" style={{marginTop: 16}}>
          <span className="info-box__icon">💡</span>
          <p className="info-box__text">Admin hisobi bo'lsa, avtomatik Admin panelga yo'naltirilasiz.</p>
        </div>

        <p className="auth-switch">
          Hisob yo'qmi? <Link to="/register">Ro'yxatdan o'ting</Link>
        </p>
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}