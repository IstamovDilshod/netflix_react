import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import '../style.css'

export default function Watch() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await api.get(`/films/${slug}/watch/`);
        setData(res.data);
      } catch (err) {
        if (err.response?.status === 402) setError('subscription');
        else if (err.response?.status === 401) navigate('/login');
        else setError('notfound');
      }
      setLoading(false);
    })();
  }, [slug]);

  if (loading) return (
    <div className="watch-page" style={{ alignItems: 'center', justifyContent: 'center' }}>
      <span className="spinner" style={{ width: 40, height: 40, borderWidth: 3 }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );

  if (error === 'subscription') return (
    <div className="watch-page">
      <style>{`@keyframes float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-8px)} }`}</style>
      <div className="watch-page__paywall">
        <div className="watch-page__paywall-icon">🔒</div>
        <h2 className="watch-page__paywall-title">PRO Obuna kerak</h2>
        <p className="watch-page__paywall-text">
          Bu filmni ko'rish uchun faol obuna kerak. Hoziroq obuna oling!
        </p>
        <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
          <button className="btn-primary" style={{ padding: '12px 28px', fontSize: 15 }}
            onClick={() => navigate('/subscription')}>
            ⭐ Obuna olish
          </button>
          <button className="btn-ghost" style={{ padding: '12px 20px' }}
            onClick={() => navigate(-1)}>
            ← Orqaga
          </button>
        </div>
      </div>
    </div>
  );

  const isYoutube = data?.video_url?.includes('youtube') || data?.video_url?.includes('youtu.be');
  const embedUrl = isYoutube
    ? data.video_url.replace('watch?v=', 'embed/').replace('youtu.be/', 'youtube.com/embed/')
    : data?.video_url;

  return (
    <div className="watch-page">
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>

      <div className="watch-page__header">
        <button className="watch-page__back" onClick={() => navigate(-1)}>
          ← Orqaga
        </button>
        <h1 className="watch-page__title">{data?.title}</h1>
      </div>

      <div className="watch-page__player">
        <div className="watch-page__player-inner">
          {isYoutube ? (
            <iframe src={embedUrl} allowFullScreen title={data?.title}
              style={{ border: 'none', width: '100%', height: '100%' }} />
          ) : (
            <video controls autoPlay style={{ width: '100%', height: '100%', background: '#000' }}>
              <source src={data?.video_url} />
            </video>
          )}
        </div>
      </div>
    </div>
  );
}