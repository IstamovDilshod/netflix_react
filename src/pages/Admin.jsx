import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import api from '../api/axios';
import '../style.css'

export default function Admin() {
  const location = useLocation();
  const [stats, setStats] = useState(null);
  const [films, setFilms] = useState([]);
  const [plans, setPlans] = useState([]);
  const [tab, setTab] = useState('stats');

  // Film states
  const [editSlug, setEditSlug] = useState(null);
  const [form, setForm] = useState({
    title: '', description: '', year: '', video_url: '',
    trailer_url: '', quality: 'HD', film_type: 'movie',
    is_premium: false, is_featured: false,
  });
  const [poster, setPoster] = useState(null);
  const [message, setMessage] = useState({ text: '', type: '' });

  // Plan states
  const [editPlanId, setEditPlanId] = useState(null);
  const [planForm, setPlanForm] = useState({
    name: '', period: 'monthly', price: '', description: '', features: '', is_active: true
  });
  const [planMessage, setPlanMessage] = useState({ text: '', type: '' });

  useEffect(() => {
    fetchStats();
    fetchFilms().then((filmList) => {
      // FilmDetail dan tahrirlash uchun kelgan bo'lsa
      if (location.state?.editSlug && filmList) {
        const found = filmList.find(f => f.slug === location.state.editSlug);
        if (found) handleEditFilm(found);
      }
    });
    fetchPlans();
  }, []);

  const fetchStats = async () => {
    try { const r = await api.get('/admin/stats/'); setStats(r.data); } catch {}
  };

  const fetchFilms = async () => {
    try {
      const r = await api.get('/films/');
      const list = r.data.results || r.data;
      setFilms(list);
      return list;
    } catch { return []; }
  };

  const fetchPlans = async () => {
    try {
      const r = await api.get('subscriptions/plans/');
      setPlans(r.data.results || r.data);
    } catch {}
  };

  // ── Film CRUD ──
  const resetForm = () => {
    setForm({ title: '', description: '', year: '', video_url: '', trailer_url: '', quality: 'HD', film_type: 'movie', is_premium: false, is_featured: false });
    setPoster(null);
    setEditSlug(null);
    setMessage({ text: '', type: '' });
  };

  const handleEditFilm = (film) => {
    setForm({
      title: film.title || '',
      description: film.description || '',
      year: film.year || '',
      video_url: film.video_url || '',
      trailer_url: film.trailer_url || '',
      quality: film.quality || 'HD',
      film_type: film.film_type || 'movie',
      is_premium: film.is_premium ?? false,
      is_featured: film.is_featured ?? false,
    });
    setEditSlug(film.slug);
    setMessage({ text: '', type: '' });
    setTab('add');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = new FormData();
      Object.entries(form).forEach(([k, v]) => data.append(k, v));
      if (poster) data.append('poster', poster);
      if (editSlug) {
        await api.patch(`/films/${editSlug}/`, data, { headers: { 'Content-Type': 'multipart/form-data' } });
        setMessage({ text: 'Film muvaffaqiyatli tahrirlandi! ✅', type: 'success' });
      } else {
        await api.post('/films/', data, { headers: { 'Content-Type': 'multipart/form-data' } });
        setMessage({ text: "Film muvaffaqiyatli qo'shildi! ✅", type: 'success' });
      }
      fetchFilms();
      resetForm();
    } catch { setMessage({ text: 'Xato yuz berdi ⚠️', type: 'error' }); }
  };

  const handleDelete = async (slug) => {
    if (!confirm("O'chirishni tasdiqlaysizmi?")) return;
    try { await api.delete(`/films/${slug}/`); fetchFilms(); } catch {}
  };

  // ── Plan CRUD ──
  const resetPlanForm = () => {
    setPlanForm({ name: '', period: 'monthly', price: '', description: '', features: '', is_active: true });
    setEditPlanId(null);
    setPlanMessage({ text: '', type: '' });
  };

  const handlePlanEdit = (plan) => {
    setPlanForm({
      name: plan.name || '',
      period: plan.period || 'monthly',
      price: plan.price || '',
      description: plan.description || '',
      features: Array.isArray(plan.features) ? plan.features.join('\n') : '',
      is_active: plan.is_active ?? true,
    });
    setEditPlanId(plan.id);
    setPlanMessage({ text: '', type: '' });
  };

  const handlePlanSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = {
        ...planForm,
        price: Number(planForm.price),
        features: planForm.features.split('\n').filter(f => f.trim()),
      };
      if (editPlanId) {
        await api.patch(`subscriptions/plans/${editPlanId}/`, data);
        setPlanMessage({ text: 'Obuna tahrirlandi ✅', type: 'success' });
      } else {
        await api.post('subscriptions/plans/', data);
        setPlanMessage({ text: "Obuna qo'shildi ✅", type: 'success' });
      }
      fetchPlans();
      resetPlanForm();
    } catch { setPlanMessage({ text: 'Xato ⚠️', type: 'error' }); }
  };

  const handlePlanDelete = async (id) => {
    if (!confirm("O'chirishni tasdiqlaysizmi?")) return;
    try { await api.delete(`subscriptions/plans/${id}/`); fetchPlans(); } catch {}
  };

  const tabs = [
    { id: 'stats', label: '📊 Statistika' },
    { id: 'films', label: '🎬 Filmlar' },
    { id: 'add', label: editSlug ? '✏️ Tahrirlash' : '➕ Film qo\'shish' },
    { id: 'subscriptions', label: '⭐ Obunalar' },
  ];

  const statCards = stats ? [
    { icon: '👥', label: 'Foydalanuvchilar', value: stats.users, color: 'indigo' },
    { icon: '🎬', label: 'Jami filmlar', value: stats.films, color: 'violet' },
    { icon: '⭐', label: 'Faol obunalar', value: stats.active_subscriptions, color: 'green' },
    { icon: '🔒', label: 'PRO filmlar', value: stats.premium_films, color: 'red' },
  ] : [];

  return (
    <div className="page-wrapper">
      <div className="container">

        <div className="admin-page__header">
          <h1 className="page-title">
            <span className="page-title__icon">⚡</span>
            Admin Panel
          </h1>
        </div>

        {/* Tabs */}
        <div className="admin-tabs">
          {tabs.map(t => (
            <button
              key={t.id}
              className={`admin-tab ${tab === t.id ? 'admin-tab--active' : ''}`}
              onClick={() => {
                if (t.id !== 'add') resetForm();
                if (t.id !== 'subscriptions') resetPlanForm();
                setTab(t.id);
              }}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* ── STATS ── */}
        {tab === 'stats' && (
          <div className="stats-grid">
            {statCards.map(s => (
              <div key={s.label} className="stat-card">
                <div className="stat-card__icon">{s.icon}</div>
                <div className={`stat-card__value stat-card__value--${s.color}`}>{s.value}</div>
                <div className="stat-card__label">{s.label}</div>
              </div>
            ))}
          </div>
        )}

        {/* ── FILMS ── */}
        {tab === 'films' && (
          <div className="admin-table-wrap">
            <div className="admin-table-header">
              <span className="admin-table-header__title">Barcha filmlar</span>
              <span className="section-heading__count">{films.length} ta</span>
            </div>
            {films.length === 0 ? (
              <div style={{ padding: 32, textAlign: 'center', color: 'var(--text-muted)' }}>
                Hali film qo'shilmagan
              </div>
            ) : films.map((film, i) => (
              <div key={film.id} className="admin-film-row">
                <span className="admin-film-row__num">{i + 1}</span>
                <span className="admin-film-row__title">{film.title}</span>
                <span className="admin-film-row__year">{film.year}</span>
                <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                  {film.is_premium && <span className="badge badge--pro">PRO</span>}
                  {film.is_featured && (
                    <span style={{ fontSize: 10, padding: '3px 8px', borderRadius: 6, background: 'rgba(251,191,36,0.15)', color: '#fbbf24', fontWeight: 700 }}>⭐</span>
                  )}
                </div>
                <div className="admin-film-row__actions">
                  <button className="btn-icon" title="Tahrirlash" onClick={() => handleEditFilm(film)}>✏️</button>
                  <button className="btn-icon btn-icon--delete" title="O'chirish" onClick={() => handleDelete(film.slug)}>🗑</button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ── ADD / EDIT FILM ── */}
        {tab === 'add' && (
          <div className="admin-form-wrap">
            <h2 className="admin-form-title">
              {editSlug ? '✏️ Filmni tahrirlash' : '➕ Yangi film qo\'shish'}
            </h2>
            {message.text && (
              <div className={message.type === 'success' ? 'success-box' : 'error-box'} style={{ marginBottom: 20 }}>
                {message.text}
              </div>
            )}
            {editSlug && (
              <button type="button" className="btn-danger"
                style={{ width: '100%', padding: 12, marginBottom: 16, borderRadius: 10 }}
                onClick={resetForm}>
                ✕ Bekor qilish
              </button>
            )}
            <form onSubmit={handleSubmit}>
              <div className="form-grid-2">
                <div className="form-group">
                  <label>Film nomi *</label>
                  <input className="form-control" placeholder="Film nomi" value={form.title}
                    onChange={e => setForm({ ...form, title: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>Yil *</label>
                  <input className="form-control" type="number" placeholder="2024" value={form.year}
                    onChange={e => setForm({ ...form, year: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>Video URL</label>
                  <input className="form-control" placeholder="https://..." value={form.video_url}
                    onChange={e => setForm({ ...form, video_url: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Treyler URL</label>
                  <input className="form-control" placeholder="https://youtube.com/..." value={form.trailer_url}
                    onChange={e => setForm({ ...form, trailer_url: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Sifat</label>
                  <select className="form-control" value={form.quality}
                    onChange={e => setForm({ ...form, quality: e.target.value })}>
                    <option value="HD">HD</option>
                    <option value="FHD">Full HD</option>
                    <option value="4K">4K</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Turi</label>
                  <select className="form-control" value={form.film_type}
                    onChange={e => setForm({ ...form, film_type: e.target.value })}>
                    <option value="movie">🎬 Film</option>
                    <option value="series">📺 Serial</option>
                    <option value="cartoon">🎨 Multfilm</option>
                  </select>
                </div>
                <div className="form-group form-group--full">
                  <label>Tavsif</label>
                  <textarea className="form-control" placeholder="Film haqida..." value={form.description}
                    onChange={e => setForm({ ...form, description: e.target.value })} />
                </div>
                <div className="form-group form-group--full">
                  <label>Poster {editSlug && '— o\'zgartirmasangiz bo\'sh qoldiring'}</label>
                  <input className="form-control" type="file" accept="image/*"
                    onChange={e => setPoster(e.target.files[0])} />
                </div>
                <div className="form-group form-group--full">
                  <div className="checkbox-row">
                    <label className="checkbox-item">
                      <input type="checkbox" checked={form.is_premium}
                        onChange={e => setForm({ ...form, is_premium: e.target.checked })} />
                      <span>🔒 PRO (obuna kerak)</span>
                    </label>
                    <label className="checkbox-item">
                      <input type="checkbox" checked={form.is_featured}
                        onChange={e => setForm({ ...form, is_featured: e.target.checked })} />
                      <span>⭐ Featured</span>
                    </label>
                  </div>
                </div>
              </div>
              <button type="submit" className="submit-btn" style={{ marginTop: 8 }}>
                {editSlug ? '💾 Saqlash' : '➕ Film qo\'shish'}
              </button>
            </form>
          </div>
        )}

        {/* ── SUBSCRIPTIONS ── */}
        {tab === 'subscriptions' && (
          <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap', alignItems: 'flex-start' }}>

            {/* Ro'yxat */}
            <div className="admin-table-wrap" style={{ flex: 1, minWidth: 300 }}>
              <div className="admin-table-header">
                <span className="admin-table-header__title">Obuna rejalari</span>
                <span className="section-heading__count">{plans.length} ta</span>
              </div>
              {plans.length === 0 ? (
                <div style={{ padding: 24, textAlign: 'center', color: 'var(--text-muted)' }}>
                  Hali obuna qo'shilmagan
                </div>
              ) : plans.map((plan, i) => (
                <div key={plan.id} className="admin-film-row">
                  <span className="admin-film-row__num">{i + 1}</span>
                  <span className="admin-film-row__title">{plan.name}</span>
                  <span style={{ fontSize: 12, color: 'var(--indigo-400)', fontWeight: 600 }}>
                    {Number(plan.price).toLocaleString()} so'm
                  </span>
                  <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                    {plan.period === 'monthly' ? '/ oy' : plan.period === 'quarterly' ? '/ 3 oy' : '/ yil'}
                  </span>
                  <div>
                    {plan.is_active
                      ? <span style={{ fontSize: 10, padding: '2px 8px', borderRadius: 6, background: 'rgba(16,185,129,0.12)', color: '#10b981', fontWeight: 700 }}>Faol</span>
                      : <span style={{ fontSize: 10, padding: '2px 8px', borderRadius: 6, background: 'rgba(244,63,94,0.12)', color: '#f43f5e', fontWeight: 700 }}>Nofaol</span>
                    }
                  </div>
                  <div className="admin-film-row__actions">
                    <button className="btn-icon" onClick={() => handlePlanEdit(plan)}>✏️</button>
                    <button className="btn-icon btn-icon--delete" onClick={() => handlePlanDelete(plan.id)}>🗑</button>
                  </div>
                </div>
              ))}
            </div>

            {/* Plan Form */}
            <div className="admin-form-wrap" style={{ flex: 1, minWidth: 300 }}>
              <h2 className="admin-form-title">
                {editPlanId ? '✏️ Obunani tahrirlash' : '➕ Yangi obuna rejasi'}
              </h2>
              {planMessage.text && (
                <div className={planMessage.type === 'success' ? 'success-box' : 'error-box'} style={{ marginBottom: 16 }}>
                  {planMessage.text}
                </div>
              )}
              {editPlanId && (
                <button type="button" className="btn-danger"
                  style={{ width: '100%', padding: 10, marginBottom: 14, borderRadius: 10 }}
                  onClick={resetPlanForm}>
                  ✕ Bekor qilish
                </button>
              )}
              <form onSubmit={handlePlanSubmit}>
                <div className="form-group">
                  <label>Nomi *</label>
                  <input className="form-control" placeholder="Odd Star" value={planForm.name}
                    onChange={e => setPlanForm({ ...planForm, name: e.target.value })} required />
                </div>
                <div className="form-grid-2">
                  <div className="form-group">
                    <label>Muddat</label>
                    <select className="form-control" value={planForm.period}
                      onChange={e => setPlanForm({ ...planForm, period: e.target.value })}>
                      <option value="monthly">Oylik</option>
                      <option value="quarterly">3 oylik</option>
                      <option value="yearly">Yillik</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Narx (so'm) *</label>
                    <input className="form-control" type="number" placeholder="30000" value={planForm.price}
                      onChange={e => setPlanForm({ ...planForm, price: e.target.value })} required />
                  </div>
                </div>
                <div className="form-group">
                  <label>Tavsif</label>
                  <input className="form-control" placeholder="Tavsif..." value={planForm.description}
                    onChange={e => setPlanForm({ ...planForm, description: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Xususiyatlar — har biri yangi qatorda</label>
                  <textarea className="form-control" rows={5}
                    placeholder={"4K sifat\nReklama yo'q\nCheksiz filmlar\nMobil ilova"}
                    value={planForm.features}
                    onChange={e => setPlanForm({ ...planForm, features: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="checkbox-item">
                    <input type="checkbox" checked={planForm.is_active}
                      onChange={e => setPlanForm({ ...planForm, is_active: e.target.checked })} />
                    <span>Faol (foydalanuvchilarga ko'rinsin)</span>
                  </label>
                </div>
                <button type="submit" className="submit-btn" style={{ marginTop: 8 }}>
                  {editPlanId ? '💾 Saqlash' : '➕ Qo\'shish'}
                </button>
              </form>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}