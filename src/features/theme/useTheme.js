import { useEffect, useState } from 'react';

export function useTheme() {
  const [theme, setTheme] = useState(() => { try { return localStorage.getItem('nomad-theme') || 'light'; } catch (e) { return 'light'; } });
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem('nomad-theme', theme); } catch (e) { /* stockage indisponible */ }
  }, [theme]);
  return { theme, toggle: () => setTheme((t) => (t === 'dark' ? 'light' : 'dark')) };
}
