import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import useAuthStore from './store/authStore';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import FilmDetail from './pages/FilmDetail';
import Watch from './pages/Watch';
import History from './pages/History';
import Subscription from './pages/Subscription';
import Admin from './pages/Admin';

// Components
import Navbar from './components/Navbar';
import PrivateRoute from './components/PrivateRoute';

function App() {
  const { isAuthenticated, user } = useAuthStore();

  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        {/* Ochiq sahifalar */}
        <Route path="/" element={<Home />} />
        <Route path="/film/:slug" element={<FilmDetail />} />
        <Route path="/login" element={
          isAuthenticated ? <Navigate to="/" /> : <Login />
        } />
        <Route path="/register" element={
          isAuthenticated ? <Navigate to="/" /> : <Register />
        } />

        {/* Faqat login bo'lganlar uchun */}
        <Route path="/watch/:slug" element={
          <PrivateRoute>
            <Watch />
          </PrivateRoute>
        } />
        <Route path="/history" element={
          <PrivateRoute>
            <History />
          </PrivateRoute>
        } />
        <Route path="/subscription" element={
          <PrivateRoute>
            <Subscription />
          </PrivateRoute>
        } />

        {/* Faqat admin uchun */}
        <Route path="/admin-panel" element={
          <PrivateRoute adminOnly>
            <Admin />
          </PrivateRoute>
        } />
      </Routes>
    </BrowserRouter>
  );
}

export default App;