import { Link } from 'react-router-dom';
import '../style.css'

export default function FilmCard({ film }) {
  const typeLabel = { movie: 'Film', series: 'Serial', cartoon: 'Multfilm' };

  return (
    <Link to={`/film/${film.slug}`} className="film-card">
      <div className="film-card__poster-wrap">
        <img
          src={film.poster ? `http://127.0.0.1:8000${film.poster}` : '/no-image.jpg'}
          alt={film.title}
          className="film-card__poster"
          loading="lazy"
          onError={(e) => {
            e.target.style.display = 'none';
            e.target.parentElement.style.background = 'var(--bg-subtle)';
          }}
        />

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