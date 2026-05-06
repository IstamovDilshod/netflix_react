import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import useAuthStore from '../store/authStore';
import '../style.css'

export default function Watch() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();
  const [data, setData] = useState(null);
  const [filmId, setFilmId] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const videoRef = useRef(null);
  const containerRef = useRef(null);
  const controlsTimer = useRef(null);
  const progressSaved = useRef(false);

  useEffect(() => {
    (async () => {
      try {
        const filmRes = await api.get(`/films/${slug}/`);
        setFilmId(filmRes.data.id);
        const res = await api.get(`/films/${slug}/watch/`);
        setData(res.data);
        if (isAuthenticated && filmRes.data.id) {
          await api.post('/history/progress/', {
            film_id: filmRes.data.id, progress: 0, completed: false
          }).catch(() => {});
        }
      } catch (err) {
        if (err.response?.status === 402) setError('subscription');
        else if (err.response?.status === 401) navigate('/login');
        else setError('notfound');
      }
      setLoading(false);
    })();
  }, [slug]);

  const getEmbedUrl = (url) => {
    if (!url) return '';
    if (url.includes('youtu.be/')) {
      const id = url.split('youtu.be/')[1]?.split('?')[0];
      return `https://www.youtube.com/embed/${id}?autoplay=1&rel=0`;
    }
    if (url.includes('watch?v=')) {
      const id = url.split('watch?v=')[1]?.split('&')[0];
      return `https://www.youtube.com/embed/${id}?autoplay=1&rel=0`;
    }
    if (url.includes('/embed/')) return url + '?autoplay=1&rel=0';
    return url;
  };

  const isYoutube = (url) => url?.includes('youtube') || url?.includes('youtu.be');

  const resetControlsTimer = () => {
    setShowControls(true);
    clearTimeout(controlsTimer.current);
    controlsTimer.current = setTimeout(() => {
      if (videoRef.current && !videoRef.current.paused) setShowControls(false);
    }, 3000);
  };

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) { v.play(); }
    else { v.pause(); setShowControls(true); }
  };

  const handleTimeUpdate = () => {
    const v = videoRef.current;
    if (!v) return;
    setCurrentTime(v.currentTime);
    setDuration(v.duration || 0);
  };

  const handleSeek = (e) => {
    const v = videoRef.current;
    if (!v || !duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const pct = (e.clientX - rect.left) / rect.width;
    v.currentTime = pct * duration;
  };

  const handleVolume = (e) => {
    const v = videoRef.current;
    const val = parseFloat(e.target.value);
    setVolume(val);
    setIsMuted(val === 0);
    if (v) { v.volume = val; v.muted = val === 0; }
  };

  const toggleMute = () => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = !v.muted;
    setIsMuted(v.muted);
    if (!v.muted && v.volume === 0) { v.volume = 0.5; setVolume(0.5); }
  };

  const toggleFullscreen = () => {
    const el = containerRef.current;
    if (!document.fullscreenElement) {
      el?.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  const handleEnded = async () => {
    setIsPlaying(false);
    setShowControls(true);
    if (isAuthenticated && filmId && !progressSaved.current) {
      progressSaved.current = true;
      await api.post('/history/progress/', {
        film_id: filmId, progress: 100, completed: true
      }).catch(() => {});
    }
  };

  const formatTime = (sec) => {
    if (!sec || isNaN(sec)) return '0:00';
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = Math.floor(sec % 60).toString().padStart(2, '0');
    return h > 0 ? `${h}:${m.toString().padStart(2,'0')}:${s}` : `${m}:${s}`;
  };

  const progress = duration ? (currentTime / duration) * 100 : 0;

  if (loading) return (
    <div style={{ minHeight: '100vh', background: '#000', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ width: 44, height: 44, border: '3px solid rgba(255,255,255,0.15)', borderTopColor: '#6366f1', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );

  if (error === 'subscription') return (
    <div style={{ minHeight: '100vh', background: '#000', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16 }}>
      <div style={{ fontSize: 56 }}>🔒</div>
      <h2 style={{ color: '#fff', fontSize: 24, fontWeight: 800 }}>PRO Obuna kerak</h2>
      <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 15 }}>Bu filmni ko'rish uchun faol obuna kerak</p>
      <div style={{ display: 'flex', gap: 12 }}>
        <button onClick={() => navigate('/subscription')}
          style={{ padding: '11px 24px', borderRadius: 10, background: '#6366f1', color: '#fff', border: 'none', fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>
          ⭐ Obuna olish
        </button>
        <button onClick={() => navigate(-1)}
          style={{ padding: '11px 20px', borderRadius: 10, background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)', color: '#fff', fontSize: 14, cursor: 'pointer' }}>
          ← Orqaga
        </button>
      </div>
    </div>
  );

  const videoUrl = data?.video_url;
  const youtube = isYoutube(videoUrl);

  return (
    <div style={{ minHeight: '100vh', background: '#000', display: 'flex', flexDirection: 'column' }}>
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        .w-ctrl { background: none; border: none; color: #fff; cursor: pointer; padding: 6px 8px; border-radius: 6px; display:flex; align-items:center; justify-content:center; }
        .w-ctrl:hover { background: rgba(255,255,255,0.12); }
        .w-prog { width:100%; height:4px; background:rgba(255,255,255,0.2); border-radius:2px; cursor:pointer; position:relative; }
        .w-prog:hover { height: 6px; }
        .w-vol { -webkit-appearance:none; height:3px; border-radius:2px; background:rgba(255,255,255,0.3); outline:none; cursor:pointer; width:70px; }
        .w-vol::-webkit-slider-thumb { -webkit-appearance:none; width:12px; height:12px; border-radius:50%; background:#fff; }
      `}</style>

      {/* Top bar */}
      <div style={{ padding: '14px 24px', display: 'flex', alignItems: 'center', gap: 16, background: 'linear-gradient(to bottom, rgba(0,0,0,0.9), transparent)', position: 'absolute', top: 0, left: 0, right: 0, zIndex: 20 }}>
        <button onClick={() => navigate(-1)}
          style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: 8, color: '#fff', padding: '7px 14px', fontSize: 13, cursor: 'pointer' }}>
          ← Orqaga
        </button>
        <h1 style={{ color: '#fff', fontSize: 17, fontWeight: 700, margin: 0 }}>{data?.title}</h1>
      </div>

      {/* Player */}
      <div
        ref={containerRef}
        style={{ flex: 1, position: 'relative', minHeight: '100vh', cursor: showControls ? 'default' : 'none' }}
        onMouseMove={resetControlsTimer}
        onMouseLeave={() => !videoRef.current?.paused && setShowControls(false)}
      >
        {youtube ? (
          /* YouTube iframe */
          <iframe
            src={getEmbedUrl(videoUrl)}
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 'none' }}
            allowFullScreen
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            title={data?.title}
          />
        ) : (
          /* Custom player */
          <>
            <video
              ref={videoRef}
              src={videoUrl}
              style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain', background: '#000' }}
              onTimeUpdate={handleTimeUpdate}
              onPlay={() => setIsPlaying(true)}
              onPause={() => { setIsPlaying(false); setShowControls(true); }}
              onEnded={handleEnded}
              onClick={togglePlay}
            />

            {/* Big play button */}
            {!isPlaying && (
              <button onClick={togglePlay}
                style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', width: 72, height: 72, borderRadius: '50%', background: 'rgba(99,102,241,0.88)', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 40px rgba(99,102,241,0.5)', zIndex: 10 }}>
                <svg width="28" height="28" viewBox="0 0 24 24" fill="white"><path d="M8 5v14l11-7z"/></svg>
              </button>
            )}

            {/* Controls */}
            <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '60px 20px 18px', background: 'linear-gradient(to top, rgba(0,0,0,0.88) 0%, transparent 100%)', opacity: showControls ? 1 : 0, transition: 'opacity 0.3s', zIndex: 10 }}>

              {/* Progress bar */}
              <div className="w-prog" onClick={handleSeek} style={{ marginBottom: 12 }}>
                <div style={{ height: '100%', width: `${progress}%`, background: '#6366f1', borderRadius: 2, position: 'relative', transition: 'width 0.1s' }}>
                  <div style={{ position: 'absolute', right: -6, top: '50%', transform: 'translateY(-50%)', width: 13, height: 13, borderRadius: '50%', background: '#fff', boxShadow: '0 0 4px rgba(0,0,0,0.4)' }} />
                </div>
              </div>

              {/* Buttons row */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  {/* Play/Pause */}
                  <button className="w-ctrl" onClick={togglePlay}>
                    {isPlaying
                      ? <svg width="22" height="22" viewBox="0 0 24 24" fill="white"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>
                      : <svg width="22" height="22" viewBox="0 0 24 24" fill="white"><path d="M8 5v14l11-7z"/></svg>
                    }
                  </button>

                  {/* Mute */}
                  <button className="w-ctrl" onClick={toggleMute}>
                    {isMuted || volume === 0
                      ? <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round"><path d="M11 5L6 9H2v6h4l5 4V5z"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>
                      : <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round"><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>
                    }
                  </button>

                  {/* Volume slider */}
                  <input type="range" className="w-vol" min="0" max="1" step="0.05"
                    value={isMuted ? 0 : volume} onChange={handleVolume} />

                  {/* Time */}
                  <span style={{ color: 'rgba(255,255,255,0.75)', fontSize: 13, marginLeft: 8 }}>
                    {formatTime(currentTime)} / {formatTime(duration)}
                  </span>
                </div>

                {/* Fullscreen */}
                <button className="w-ctrl" onClick={toggleFullscreen}>
                  {isFullscreen
                    ? <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round"><path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3"/></svg>
                    : <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg>
                  }
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}