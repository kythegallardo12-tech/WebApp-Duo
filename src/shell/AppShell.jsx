import { useEffect, useRef } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { BottomNav, TopBar } from './Navigation';
import ToastRegion from '../ui/Toast';
import useStore from '../store/useStore';

/**
 * Workspace shell: top bar, page, and a bottom bar on phones and tablets.
 * Scrolling is the browser's own; nothing intercepts wheel, touch or keyboard input.
 * Loads the shared workspace data (catalog, categories, orders, settings) once signed in.
 */
const AppShell = () => {
  const setMobileNav = useStore((s) => s.setMobileNav);
  const location = useLocation();

  useEffect(() => {
    const { loadCategories, loadProducts, loadOrders, loadSettings } = useStore.getState();
    // Errors are surfaced by each page's own loader; no fallback to sample data.
    for (const load of [loadCategories, loadProducts, loadOrders, loadSettings]) load().catch(() => {});
  }, []);

  // After an in-app navigation, move focus to the new page so keyboard and screen-reader users
  // start there (the first render keeps the browser's default, so Tab still reaches the skip link).
  const lastPath = useRef(null); // compared by path, so an effect that runs twice (StrictMode) is harmless
  const shellRef = useRef(null);
  useEffect(() => {
    setMobileNav(false);
    if (lastPath.current === location.pathname) return;
    const arriving = lastPath.current === null;
    lastPath.current = location.pathname;
    if (arriving) {
      // Arriving from sign-in, the focused form has just been removed and the browser would resume
      // Tab from where it was. Start from the shell instead, so the skip link comes first.
      if (document.activeElement === document.body) shellRef.current?.focus({ preventScroll: true });
      return;
    }
    document.getElementById('main')?.focus({ preventScroll: true });
  }, [location.pathname, setMobileNav]);

  return (
    <div ref={shellRef} tabIndex={-1} className="with-bottomnav min-h-dvh outline-none">
      <a href="#main" className="btn btn-primary sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-70">
        Skip to content
      </a>
      <TopBar />
      <main id="main" tabIndex={-1} className="page outline-none">
        <Outlet />
      </main>
      <BottomNav />
      <ToastRegion />
    </div>
  );
};

export default AppShell;
