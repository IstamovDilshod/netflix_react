import { create } from 'zustand';

const useThemeStore = create((set, get) => ({
  theme: localStorage.getItem('theme') || 'dark',

  toggleTheme: () => {
    const next = get().theme === 'dark' ? 'light' : 'dark';
    localStorage.setItem('theme', next);
    document.documentElement.setAttribute('data-theme', next === 'light' ? 'light' : '');
    set({ theme: next });
  },

  initTheme: () => {
    const t = localStorage.getItem('theme') || 'dark';
    document.documentElement.setAttribute('data-theme', t === 'light' ? 'light' : '');
    set({ theme: t });
  },
}));

export default useThemeStore;