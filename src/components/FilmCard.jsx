import { Link } from 'react-router-dom';

const BASE_URL = 'http://127.0.0.1:8000';

export default function FilmCard({ film }) {
  const typeLabel = { movie: 'Film', series: 'Serial', cartoon: 'Multfilm' };

  const posterUrl = film.poster
    ? film.poster.startsWith('http')
      ? film.poster
      : `${BASE_URL}${film.poster}`
    : null;

  return (
    <Link to={`/film/${film.slug}`} className="film-card">
      <div className="film-card__poster-wrap">
        {posterUrl ? (
          <img
            src={posterUrl}
            alt={film.title}
            className="film-card__poster"
            loading="lazy"
            onError={(e) => {
              e.target.style.display = 'none';
              const wrap = e.target.parentElement;
              wrap.style.background = 'var(--bg-subtle)';
              wrap.style.display = 'flex';
              wrap.style.alignItems = 'center';
              wrap.style.justifyContent = 'center';
              const icon = document.createElement('span');
              icon.textContent = '🎬';
              icon.style.fontSize = '40px';
              icon.style.opacity = '0.3';
              wrap.appendChild(icon);
            }}
          />
        ) : (
          <div style={{
            position: 'absolute', inset: 0,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: 'var(--bg-subtle)', fontSize: 40, opacity: 0.3
          }}>
            🎬
          </div>
        )}

        <div className="film-card__overlay">
          <div className="film-card__play-btn">▶</div>
          <div className="film-card__genres">
            {film.genres?.slice(0, 2).map(g => (
              <span key={g.id} className="film-card__genre-tag">{g.name}</span>
            ))}
          </div>
        </div>

        <div className="film-card__badges">
          {film.is_premium && <span className="badge badge--pro">PRO</span>}
          <span className="badge badge--quality">{film.quality}</span>
        </div>

        {film.rating > 0 && (
          <div className="film-card__rating">⭐ {film.rating}</div>
        )}
      </div>

      <div className="film-card__info">
        <p className="film-card__title">{film.title}</p>
        <div className="film-card__meta">
          <span>{film.year}</span>
          <span className="film-card__meta-dot" />
          <span>{typeLabel[film.film_type] || film.film_type}</span>
        </div>
      </div>
    </Link>
  );
}