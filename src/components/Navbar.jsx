import { Link, useNavigate, useLocation } from 'react-router-dom';
import useAuthStore from '../store/authStore';
import useThemeStore from '../store/Themestore';
import '../components/Navbar.css';
import '../style.css'

export default function Navbar() {
  const { isAuthenticated, user, logout } = useAuthStore();
  const { theme, toggleTheme } = useThemeStore();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="navbar">
      <div className="navbar__inner">
        <Link to="/" className="navbar__logo">
          <div className="navbar__logo-icon">▶</div>
          <span className="navbar__logo-text">Stream<span>UZ</span></span>
        </Link>

        <div className="navbar__links">
          <Link to="/" className={`navbar__link ${isActive('/') ? 'navbar__link--active' : ''}`}>🎬 Filmlar</Link>
          {isAuthenticated && (
            <>
              <Link to="/history" className={`navbar__link ${isActive('/history') ? 'navbar__link--active' : ''}`}>🕐 Tarix</Link>
              <Link to="/subscription" className={`navbar__link ${isActive('/subscription') ? 'navbar__link--active' : ''}`}>⭐ Obuna</Link>
              {user?.is_staff && (
                <Link to="/admin-panel" className="navbar__link navbar__link--admin">⚡ Admin Panel</Link>
              )}
            </>
          )}
        </div>

        <div className="navbar__right">
          <button className="navbar__theme-btn" onClick={toggleTheme}>{theme === 'dark' ? '☀️' : '🌙'}</button>
          {isAuthenticated ? (
            <div className="navbar__user">
              <div className="navbar__avatar">{user?.username?.[0]?.toUpperCase()}</div>
              <div className="navbar__user-info">
                <span className="navbar__username">{user?.username}</span>
                <span className={`navbar__badge ${user?.is_staff ? '' : 'navbar__badge--user'}`}>
                  {user?.is_staff ? 'Admin' : 'User'}
                </span>
              </div>
              <button className="navbar__logout-btn" onClick={handleLogout}>Chiqish</button>
            </div>
          ) : (
            <div className="navbar__auth-btns">
              <Link to="/login" className="btn-ghost">Kirish</Link>
              <Link to="/register" className="btn-primary">Ro'yxat</Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}