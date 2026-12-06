import { useEffect, useState } from 'react';
import { AdminPortalApp } from './components/portal/AdminPortalApp';
import { ClientPortalApp } from './components/portal/ClientPortalApp';
import type { PortalThemeMode } from './types/portal';
import { loadPortalTheme, savePortalTheme } from './utils/portalStorage';
import {
  normalizeClientPathname,
  resolveAppRoute,
  type AppRouteMode,
} from './utils/routing';

export default function App() {
  const [routeMode] = useState<AppRouteMode>(() => {
    const mode = resolveAppRoute(window.location.pathname);
    if (mode === 'client') {
      normalizeClientPathname();
    }
    return mode;
  });

  const [theme, setTheme] = useState<PortalThemeMode>(() => loadPortalTheme());

  // Keep page <title> strictly matched to isolated app
  useEffect(() => {
    document.title =
      routeMode === 'admin'
        ? 'YouBeeForge Admin — Command Center'
        : 'YouBeeForge — Enterprise Client Specification Portal';
  }, [routeMode]);

  // Sync Pure OLED Dark / Light Mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute('content', theme === 'dark' ? '#000000' : '#F8FAFC');
    }
    savePortalTheme(theme);
  }, [theme]);

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  if (routeMode === 'admin') {
    return <AdminPortalApp theme={theme} onToggleTheme={handleToggleTheme} />;
  }

  return <ClientPortalApp theme={theme} onToggleTheme={handleToggleTheme} />;
}
