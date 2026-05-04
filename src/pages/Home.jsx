import { useState, useEffect } from 'react';
import api from '../api/axios';
import FilmCard from '../components/FilmCard';
import '../style.css'

export default function Home() {
  const [films, setFilms] = useState([]);
  const [genres, setGenres] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('');
  const [selectedType, setSelectedType] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchGenres(); }, []);
  useEffect(() => { fetchFilms(); }, [search, selectedGenre, selectedType]);

  const fetchGenres = async () => {
    try {
      const res = await api.get('/genres/');
      setGenres(res.data.results || res.data);
    } catch {}
  };

  const fetchFilms = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (selectedGenre) params.genre = selectedGenre;
      if (selectedType) params.type = selectedType;
      const res = await api.get('/films/', { params });
      setFilms(res.data.results || res.data);
    } catch {}
    setLoading(false);
  };

  const types = [
    { value: '', label: 'Barchasi' },
    { value: 'movie', label: '🎬 Film' },
    { value: 'series', label: '📺 Serial' },
    { value: 'cartoon', label: '🎨 Multfilm' },
  ];

  return (
    <div className="page-wrapper">
      <div className="container">

        {/* Hero */}
        <div className="home-hero">
          <div className="home-hero__tag">🔥 O'zbekistondagi eng yaxshi platforma</div>
          <h1 className="home-hero__title">
            Filmlar va <span>seriallar</span><br />bir joyda
          </h1>
          <p className="home-hero__subtitle">
            Minglab HD va 4K filmlar, seriallar va multfilmlar. Istalgan qurilmada, istalgan vaqtda.
          </p>

          {/* Search */}
          <div className="search-bar">
            <span className="search-bar__icon">🔍</span>
            <input
              className="search-bar__input"
              placeholder="Film, serial yoki rejissyor qidiring..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            {search && (
              <button className="search-bar__btn" onClick={() => setSearch('')}>✕</button>
            )}
          </div>
        </div>

        {/* Filters */}
        <div className="filters-row">
          <span className="filters-row__label">Tur:</span>
          {types.map(t => (
            <button
              key={t.value}
              className={`filter-chip ${selectedType === t.value ? 'filter-chip--active' : ''}`}
              onClick={() => setSelectedType(t.value)}
            >
              {t.label}
            </button>
          ))}

          <select
            className="filter-select"
            value={selectedGenre}
            onChange={e => setSelectedGenre(e.target.value)}
          >
            <option value="">Barcha janrlar</option>
            {genres.map(g => (
              <option key={g.id} value={g.slug}>{g.name}</option>
            ))}
          </select>
        </div>

        {/* Section heading */}
        <div className="section-heading">
          <h2 className="section-heading__title">
            {search ? `"${search}" natijalari` : selectedType ? types.find(t=>t.value===selectedType)?.label : '✨ Barcha filmlar'}
            {!loading && <span className="section-heading__count">{films.length} ta</span>}
          </h2>
        </div>

        {/* Films */}
        {loading ? (
          <div className="skeleton-grid">
            {Array(12).fill(0).map((_, i) => (
              <div key={i} className="skeleton-card">
                <div className="skeleton-poster" />
                <div className="skeleton-info">
                  <div className="skeleton-line" />
                  <div className="skeleton-line skeleton-line--short" />
                </div>
              </div>
            ))}
          </div>
        ) : films.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state__icon">🎬</div>
            <h3 className="empty-state__title">Film topilmadi</h3>
            <p className="empty-state__text">Qidiruv so'zini o'zgartirib ko'ring</p>
          </div>
        ) : (
          <div className="films-grid">
            {films.map((film, i) => (
              <div key={film.id} style={{ animationDelay: `${i * 0.04}s` }}>
                <FilmCard film={film} />
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}