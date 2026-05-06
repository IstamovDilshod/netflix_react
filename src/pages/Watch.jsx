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
  const [showControls, setShowControls] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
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
          await api.post('/history/progress/', { film_id: filmRes.data.id, progress: 0, completed: false }).catch(() => {});
        }
      } catch (err) {
        if (err.response?.status === 402) setError('subscription');
        else if (err.response?.status === 401) navigate('/login');
        else setError('notfound');
      }
      setLoading(false);
    })();
  }, [slug]);

  // HLS loader
  useEffect(() => {
    const video = videoRef.current;
    const url = data?.video_url;
    if (!video || !url || isYoutube(url)) return;

    if (url.includes('.m3u8')) {
      if (video.canPlayType('application/vnd.apple.mpegurl')) {
        video.src = url;
      } else {
        import('https://cdn.jsdelivr.net/npm/hls.js@latest/dist/hls.min.js').then(({ default: Hls }) => {
          if (Hls.isSupported()) {
            const hls = new Hls();
            hls.loadSource(url);
            hls.attachMedia(video);
          }
        });
      }
    } else {
      video.src = url;
    }
  }, [data]);

  const isYoutube = (url) => url?.includes('youtube') || url?.includes('youtu.be');

  const getEmbedUrl = (url) => {
    if (!url) return '';
    return url.replace('watch?v=', 'embed/').replace('youtu.be/', 'youtube.com/embed/') + '?autoplay=1&controls=1';
  };

  // Controls hide timer
  const resetControlsTimer = () => {
    setShowControls(true);
    clearTimeout(controlsTimer.current);
    controlsTimer.current = setTimeout(() => {
      if (isPlaying) setShowControls(false);
    }, 3000);
  };

  const handleMouseMove = () => resetControlsTimer();

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) { v.play(); setIsPlaying(true); }
    else { v.pause(); setIsPlaying(false); setShowControls(true); }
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
    if (v) { v.volume = val; v.muted = val === 0; }
    setIsMuted(val === 0);
  };

  const toggleMute = () => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = !v.muted;
    setIsMuted(v.muted);
    if (!v.muted) setVolume(v.volume || 0.5);
  };

  const toggleFullscreen = () => {
    const el = containerRef.current;
    if (!document.fullscreenElement) {
      el.requestFullscreen?.();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.();
      setIsFullscreen(false);
    }
  };

  const handleEnded = async () => {
    setIsPlaying(false);
    setShowControls(true);
    if (isAuthenticated && filmId && !progressSaved.current) {
      progressSaved.current = true;
      await api.post('/history/progress/', { film_id: filmId, progress: 100, completed: true }).catch(() => {});
    }
  };

  const formatTime = (sec) => {
    if (!sec || isNaN(sec)) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const progress = duration ? (currentTime / duration) * 100 : 0;

  // ── LOADING ──
  if (loading) return (
    <div style={{ ...pg.page, alignItems: 'center', justifyContent: 'center' }}>
      <div style={pg.spinner} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );

  // ── SUBSCRIPTION ──
  if (error === 'subscription') return (
    <div style={{ ...pg.page, alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 16 }}>
      <div style={{ fontSize: 56 }}>🔒</div>
      <h2 style={{ color: '#fff', fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 800 }}>PRO Obuna kerak</h2>
      <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 15 }}>Bu filmni ko'rish uchun faol obuna kerak</p>
      <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
        <button onClick={() => navigate('/subscription')} style={pg.primaryBtn}>⭐ Obuna olish</button>
        <button onClick={() => navigate(-1)} style={pg.ghostBtn}>← Orqaga</button>
      </div>
    </div>
  );

  const videoUrl = data?.video_url;
  const youtube = isYoutube(videoUrl);

  return (
    <div style={pg.page}>
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        .ctrl-btn { background: none; border: none; color: #fff; cursor: pointer; padding: 6px; border-radius: 6px; display: flex; align-items: center; justify-content: center; transition: background 0.15s; }
        .ctrl-btn:hover { background: rgba(255,255,255,0.15); }
        .prog-bar { width: 100%; height: 4px; background: rgba(255,255,255,0.2); border-radius: 2px; cursor: pointer; position: relative; transition: height 0.15s; }
        .prog-bar:hover { height: 6px; }
        input[type=range] { -webkit-appearance: none; height: 3px; border-radius: 2px; background: rgba(255,255,255,0.3); outline: none; cursor: pointer; }
        input[type=range]::-webkit-slider-thumb { -webkit-appearance: none; width: 12px; height: 12px; border-radius: 50%; background: #fff; }
      `}</style>

      {/* Top bar */}
      <div style={pg.topBar}>
        <button style={pg.backBtn} onClick={() => navigate(-1)}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <path d="M19 12H5M12 5l-7 7 7 7"/>
          </svg>
          Orqaga
        </button>
        <h1 style={pg.topTitle}>{data?.title}</h1>
      </div>

      {/* Player */}
      <div
        ref={containerRef}
        style={{ ...pg.playerWrap, cursor: showControls ? 'default' : 'none' }}
        onMouseMove={handleMouseMove}
        onMouseLeave={() => isPlaying && setShowControls(false)}
      >
        {youtube ? (
          <iframe
            src={getEmbedUrl(videoUrl)}
            style={{ width: '100%', height: '100%', border: 'none' }}
            allowFullScreen
            allow="autoplay; fullscreen"
            title={data?.title}
          />
        ) : (
          <>
            <video
              ref={videoRef}
              style={pg.video}
              onTimeUpdate={handleTimeUpdate}
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              onEnded={handleEnded}
              onClick={togglePlay}
            />

            {/* Big play btn */}
            {!isPlaying && (
              <button onClick={togglePlay} style={pg.bigPlayBtn}>
                <svg width="28" height="28" viewBox="0 0 24 24" fill="white">
                  <path d="M8 5v14l11-7z"/>
                </svg>
              </button>
            )}

            {/* Controls */}
            <div style={{ ...pg.controls, opacity: showControls ? 1 : 0, transition: 'opacity 0.3s' }}>
              {/* Progress bar */}
              <div style={pg.progressWrap}>
                <div className="prog-bar" onClick={handleSeek}>
                  <div style={{ height: '100%', width: `${progress}%`, background: 'var(--indigo-500, #6366f1)', borderRadius: 2, position: 'relative' }}>
                    <div style={{ position: 'absolute', right: -6, top: '50%', transform: 'translateY(-50%)', width: 12, height: 12, borderRadius: '50%', background: '#fff' }} />
                  </div>
                </div>
              </div>

              {/* Bottom row */}
              <div style={pg.ctrlRow}>
                {/* Left */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  {/* Play/Pause */}
                  <button className="ctrl-btn" onClick={togglePlay}>
                    {isPlaying ? (
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="white"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>
                    ) : (
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="white"><path d="M8 5v14l11-7z"/></svg>
                    )}
                  </button>

                  {/* Volume */}
                  <button className="ctrl-btn" onClick={toggleMute}>
                    {isMuted || volume === 0 ? (
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round"><path d="M11 5L6 9H2v6h4l5 4V5z"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>
                    ) : (
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round"><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>
                    )}
                  </button>

                  <input type="range" min="0" max="1" step="0.05" value={isMuted ? 0 : volume}
                    onChange={handleVolume} style={{ width: 70 }} />

                  {/* Time */}
                  <span style={{ color: 'rgba(255,255,255,0.8)', fontSize: 13 }}>
                    {formatTime(currentTime)} / {formatTime(duration)}
                  </span>
                </div>

                {/* Right */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  {/* Fullscreen */}
                  <button className="ctrl-btn" onClick={toggleFullscreen}>
                    {isFullscreen ? (
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round"><path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3"/></svg>
                    ) : (
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

const pg = {
  page: {
    minHeight: '100vh',
    background: '#000',
    display: 'flex',
    flexDirection: 'column',
  },
  topBar: {
    display: 'flex',
    alignItems: 'center',
    gap: 16,
    padding: '12px 24px',
    background: 'linear-gradient(to bottom, rgba(0,0,0,0.9), transparent)',
    position: 'relative',
    zIndex: 10,
  },
  backBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    background: 'rgba(255,255,255,0.1)',
    border: '1px solid rgba(255,255,255,0.15)',
    borderRadius: 8,
    color: '#fff',
    padding: '7px 14px',
    fontSize: 13,
    cursor: 'pointer',
    backdropFilter: 'blur(8px)',
  },
  topTitle: {
    color: '#fff',
    fontFamily: 'var(--font-display, sans-serif)',
    fontSize: 18,
    fontWeight: 700,
    letterSpacing: '-0.3px',
  },
  playerWrap: {
    flex: 1,
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: '#000',
    minHeight: 'calc(100vh - 56px)',
  },
  video: {
    width: '100%',
    height: '100%',
    maxHeight: 'calc(100vh - 56px)',
    objectFit: 'contain',
    display: 'block',
  },
  bigPlayBtn: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    width: 72,
    height: 72,
    borderRadius: '50%',
    background: 'rgba(99,102,241,0.9)',
    border: 'none',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backdropFilter: 'blur(8px)',
    boxShadow: '0 0 32px rgba(99,102,241,0.5)',
    transition: 'transform 0.2s',
  },
  controls: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: '48px 20px 16px',
    background: 'linear-gradient(to top, rgba(0,0,0,0.85) 0%, transparent 100%)',
  },
  progressWrap: {
    marginBottom: 10,
    padding: '4px 0',
  },
  ctrlRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  spinner: {
    width: 44,
    height: 44,
    border: '3px solid rgba(255,255,255,0.2)',
    borderTopColor: '#6366f1',
    borderRadius: '50%',
    animation: 'spin 0.7s linear infinite',
  },
  primaryBtn: {
    padding: '11px 24px',
    borderRadius: 10,
    background: 'linear-gradient(135deg, #6366f1, #4f46e5)',
    color: '#fff',
    border: 'none',
    fontSize: 14,
    fontWeight: 600,
    cursor: 'pointer',
  },
  ghostBtn: {
    padding: '11px 20px',
    borderRadius: 10,
    background: 'rgba(255,255,255,0.1)',
    border: '1px solid rgba(255,255,255,0.2)',
    color: '#fff',
    fontSize: 14,
    cursor: 'pointer',
  },
};