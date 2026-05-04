import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import useAuthStore from '../store/authStore';
import '../style.css'

export default function FilmDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [film, setFilm] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await api.get(`/films/${slug}/`);
        setFilm(res.data);
      } catch {}
      setLoading(false);
    })();
  }, [slug]);

  if (loading) return (
    <div className="page-wrapper">
      <div className="container">
        <div style={{ display: 'flex', gap: 40, flexWrap: 'wrap' }}>
          <div style={{ width: 260, borderRadius: 16, overflow: 'hidden', flexShrink: 0 }}>
            <div className="skeleton-poster" style={{ paddingTop: '145%' }} />
          </div>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 16, paddingTop: 12 }}>
            {[200, 300, 180, 240, 100].map((w, i) => (
              <div key={i} className="skeleton-line" style={{ width: w, height: i === 1 ? 40 : 16 }} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  if (!film) return (
    <div className="page-wrapper">
      <div className="container">
        <div className="empty-state">
          <div className="empty-state__icon">🎬</div>
          <h3 className="empty-state__title">Film topilmadi</h3>
          <p className="empty-state__text">Bu film mavjud emas yoki o'chirilgan</p>
        </div>
      </div>
    </div>
  );

  const typeLabel = { movie: '🎬 Film', series: '📺 Serial', cartoon: '🎨 Multfilm' };
  const isAdmin = user?.is_staff;

  const handleAdminEdit = () => {
    // Film slugini state orqali Admin panelga uzatamiz
    navigate('/admin-panel', { state: { editSlug: film.slug } });
  };

  return (
    <div className="page-wrapper">
      <div className="container">
        <div className="film-detail__hero">

          {/* Poster */}
          <div className="film-detail__poster-wrap">
            <img
              src={film.poster ? `http://127.0.0.1:8000${film.poster}` : null}
              alt={film.title}
              className="film-detail__poster"
              onError={e => {
                e.target.style.display = 'none';
                const wrap = e.target.parentElement;
                wrap.style.background = 'var(--bg-subtle)';
                wrap.style.minHeight = '380px';
                wrap.style.display = 'flex';
                wrap.style.alignItems = 'center';
                wrap.style.justifyContent = 'center';
                const icon = document.createElement('div');
                icon.textContent = '🎬';
                icon.style.fontSize = '64px';
                icon.style.opacity = '0.3';
                wrap.appendChild(icon);
              }}
            />
          </div>

          {/* Info */}
          <div className="film-detail__info">
            <div className="film-detail__type-badge">
              {typeLabel[film.film_type]}
            </div>

            <h1 className="film-detail__title">{film.title}</h1>

            <div className="film-detail__meta-row">
              {film.year && <span className="meta-pill">📅 {film.year}</span>}
              {film.country && <span className="meta-pill">🌍 {film.country}</span>}
              {film.duration > 0 && <span className="meta-pill">⏱ {film.duration} daq</span>}
              {film.rating > 0 && <span className="meta-pill">⭐ {film.rating}</span>}
              <span className="meta-pill">{film.quality}</span>
              {film.is_premium && <span className="meta-pill meta-pill--premium">🔒 PRO</span>}
            </div>

            <div className="film-detail__genres">
              {film.genres?.map(g => (
                <span key={g.id} className="genre-tag">{g.name}</span>
              ))}
            </div>

            {film.director && (
              <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 12 }}>
                🎬 Rejissyor: <strong style={{ color: 'var(--text-secondary)' }}>{film.director}</strong>
              </p>
            )}

            <p className="film-detail__desc">{film.description}</p>

            {/* Admin statistikasi */}
            {isAdmin && (
              <div style={{
                background: 'rgba(99,102,241,0.08)',
                border: '1px solid var(--border)',
                borderRadius: 12,
                padding: '16px 20px',
                marginBottom: 20,
                display: 'flex',
                gap: 24,
                flexWrap: 'wrap',
              }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 800, color: 'var(--indigo-400)', lineHeight: 1 }}>
                    {film.views_count}
                  </div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginTop: 4 }}>Ko'rishlar</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 800, color: 'var(--violet-400)', lineHeight: 1 }}>
                    {film.rating}
                  </div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginTop: 4 }}>Reyting</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 800, color: film.is_premium ? 'var(--red-400)' : 'var(--green-500)', lineHeight: 1 }}>
                    {film.is_premium ? 'PRO' : 'FREE'}
                  </div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginTop: 4 }}>Tur</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 800, color: 'var(--amber-400)', lineHeight: 1 }}>
                    {film.episodes?.length || 0}
                  </div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginTop: 4 }}>Epizodlar</div>
                </div>
              </div>
            )}

            <div className="film-detail__actions">
              {isAdmin ? (
                /* Admin: Ko'rish yo'q, faqat tahrirlash va qaytish */
                <>
                  <button
                    className="watch-btn"
                    onClick={handleAdminEdit}
                  >
                    ✏️ Tahrirlash
                  </button>
                  <button
                    className="trailer-btn"
                    onClick={() => navigate('/admin-panel')}
                  >
                    ⚡ Admin panel
                  </button>
                </>
              ) : (
                /* User: Ko'rish tugmasi */
                <button className="watch-btn" onClick={() => navigate(`/watch/${slug}`)}>
                  ▶ Ko'rish
                </button>
              )}

              {film.trailer_url && (
                <a href={film.trailer_url} target="_blank" rel="noreferrer" className="trailer-btn">
                  🎞 Treyler
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Episodes */}
        {film.film_type === 'series' && film.episodes?.length > 0 && (
          <div className="episodes-section">
            <h2 className="episodes-section__title">
              📺 Epizodlar
              <span className="section-heading__count">{film.episodes.length} ta</span>
            </h2>
            {film.episodes.map(ep => (
              <div
                key={ep.id}
                className="episode-item"
                onClick={() => !isAdmin && navigate(`/watch/${slug}?season=${ep.season}&episode=${ep.episode_number}`)}
                style={{ cursor: isAdmin ? 'default' : 'pointer' }}
              >
                <div className="episode-item__number">
                  {ep.season}×{ep.episode_number}
                </div>
                <span className="episode-item__title">{ep.title}</span>
                {ep.duration > 0 && (
                  <span className="episode-item__duration">{ep.duration} daq</span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}