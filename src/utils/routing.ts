export type AppRouteMode = 'client' | 'admin';

/**
 * Resolves the strictly isolated application root based on URL pathname.
 * Only `/admin` and `/admin/` mount the standalone Admin Command Center.
 * Every other path resolves to the public Client Website Designer.
 */
export function resolveAppRoute(pathname: string): AppRouteMode {
  const normalized = pathname.trim();
  if (normalized === '/admin' || normalized === '/admin/') {
    return 'admin';
  }
  return 'client';
}

/**
 * Normalizes unknown non-admin subpaths back to `/` without page reload
 * so Vercel SPA fallbacks always display a clean root URL.
 */
export function normalizeClientPathname(): void {
  if (typeof window === 'undefined') return;
  const { pathname, search, hash } = window.location;
  if (resolveAppRoute(pathname) === 'client' && pathname !== '/') {
    try {
      window.history.replaceState(null, '', `/${search}${hash}`);
    } catch {
      // Ignore history API restrictions in sandboxed environments
    }
  }
}
