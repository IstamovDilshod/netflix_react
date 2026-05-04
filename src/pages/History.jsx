import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import '../style.css'

function History() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await api.get('/history/');
        setHistory(res.data.results || res.data);
      } catch {}
      setLoading(false);
    };
    fetch();
  }, []);

  const clearHistory = async () => {
    if (!confirm('Tarixni tozalaysizmi?')) return;
    try {
      await api.delete('/history/progress/');
      setHistory([]);
    } catch {}
  };

  if (loading) return <p style={styles.loading}>Yuklanmoqda...</p>;

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h2 style={styles.title}>Ko'rish tarixi</h2>
        {history.length > 0 && (
          <button onClick={clearHistory} style={styles.clearBtn}>Tozalash</button>
        )}
      </div>

      {history.length === 0 ? (
        <p style={styles.empty}>Hali hech narsa ko'rilmagan</p>
      ) : (
        <div style={styles.list}>
          {history.map(item => (
            <Link to={`/film/${item.film.slug}`} key={item.id} style={styles.item}>
              <img
                src={`http://127.0.0.1:8000${item.film.poster}`}
                alt={item.film.title}
                style={styles.poster}
              />
              <div style={styles.info}>
                <p style={styles.filmTitle}>{item.film.title}</p>
                <p style={styles.meta}>{item.film.year} • {item.film.quality}</p>
                {item.completed && <span style={styles.done}>✓ Ko'rildi</span>}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

const styles = {
  container: { background: '#141414', minHeight: '100vh', padding: '32px' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' },
  title: { color: '#fff', margin: 0 },
  clearBtn: {
    background: '#333', color: '#aaa', border: 'none',
    padding: '8px 16px', borderRadius: '4px', cursor: 'pointer',
  },
  list: { display: 'flex', flexDirection: 'column', gap: '12px' },
  item: {
    display: 'flex', gap: '16px', background: '#1f1f1f',
    borderRadius: '8px', overflow: 'hidden', textDecoration: 'none',
  },
  poster: { width: '100px', height: '70px', objectFit: 'cover' },
  info: { padding: '12px', flex: 1 },
  filmTitle: { color: '#fff', margin: '0 0 4px', fontWeight: 'bold' },
  meta: { color: '#aaa', margin: 0, fontSize: '13px' },
  done: { color: '#4caf50', fontSize: '12px' },
  loading: { color: '#aaa', textAlign: 'center', marginTop: '60px' },
  empty: { color: '#aaa', textAlign: 'center', marginTop: '60px' },
};

export default History;