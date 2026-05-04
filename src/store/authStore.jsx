import { create } from 'zustand';
import api from '../api/axios';

const useAuthStore = create((set) => ({
  user: JSON.parse(localStorage.getItem('user')) || null,
  isAuthenticated: !!localStorage.getItem('access_token'),
  loading: false,
  error: null,

  register: async (data) => {
    set({ loading: true, error: null });
    try {
      const res = await api.post('/register/', data);
      localStorage.setItem('access_token', res.data.tokens.access);
      localStorage.setItem('refresh_token', res.data.tokens.refresh);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      set({ user: res.data.user, isAuthenticated: true, loading: false });
      return { ok: true };
    } catch (err) {
      set({ error: err.response?.data, loading: false });
      return { ok: false };
    }
  },

  login: async (data) => {
    set({ loading: true, error: null });
    try {
      const res = await api.post('/login/', data);
      localStorage.setItem('access_token', res.data.tokens.access);
      localStorage.setItem('refresh_token', res.data.tokens.refresh);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      set({ user: res.data.user, isAuthenticated: true, loading: false });
      return { ok: true, isAdmin: res.data.user?.is_staff };
    } catch (err) {
      set({ error: err.response?.data, loading: false });
      return { ok: false };
    }
  },

  logout: async () => {
    try {
      const refresh = localStorage.getItem('refresh_token');
      await api.post('/logout/', { refresh });
    } catch {}
    localStorage.clear();
    set({ user: null, isAuthenticated: false });
  },

  clearError: () => set({ error: null }),
}));

export default useAuthStore;