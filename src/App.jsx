import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import AppShell from './shell/AppShell';
import { NotFound, ServerUnavailable } from './ui/MessagePage';
import LandingPage from './features/landing/LandingPage';
import SignInPage from './features/auth/SignInPage';
import RegisterPage from './features/auth/RegisterPage';
import TodayPage from './features/today/TodayPage';
import ProductsPage from './features/products/ProductsPage';
import InventoryPage from './features/inventory/InventoryPage';
import OrdersPage from './features/orders/OrdersPage';
import AnalyticsPage from './features/analytics/AnalyticsPage';
import SettingsPage from './features/settings/SettingsPage';
import useAuth from './store/useAuth';
import useStore from './store/useStore';
import { ROUTES, LEGACY_PATHS } from './lib/routes';
import { releaseAllScrollLocks } from './lib/scrollLock';

/** Checks the session once for every route and clears workspace data after sign-out. */
function SessionBootstrap() {
  const status = useAuth((s) => s.status);
  const bootstrap = useAuth((s) => s.bootstrap);
  const resetWorkspace = useStore((s) => s.resetWorkspace);

  useEffect(() => {
    bootstrap();
  }, [bootstrap]);

  useEffect(() => {
    if (status === 'signedOut') resetWorkspace();
  }, [status, resetWorkspace]);

  return null;
}

/**
 * New page → start at the top (instantly, never animated). A #fragment scrolls to its target.
 * A route change also clears any scroll lock an overlay failed to release.
 */
function ScrollManager() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    releaseAllScrollLocks();
    if (hash) {
      const target = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (target) {
        target.scrollIntoView({ block: 'start' });
        return;
      }
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname, hash]);
  return null;
}

/** Workspace routes require a session; signed-out visitors go to sign-in and come back after. */
function RequireAuth({ children }) {
  const status = useAuth((s) => s.status);
  const location = useLocation();

  if (status === 'checking') return <div className="min-h-dvh" aria-busy="true" />;
  if (status === 'offline') return <ServerUnavailable />;
  if (status !== 'signedIn') return <Navigate to={ROUTES.signIn} replace state={{ from: location }} />;
  return children;
}

function LegacyRedirect({ to }) {
  const { search, hash } = useLocation();
  return <Navigate to={`${to}${search}${hash}`} replace />;
}

function App() {
  return (
    <BrowserRouter>
      <SessionBootstrap />
      <ScrollManager />
      <Routes>
        <Route path={ROUTES.home} element={<LandingPage />} />
        <Route path={ROUTES.signIn} element={<SignInPage />} />
        <Route path={ROUTES.register} element={<RegisterPage />} />
        <Route path="/signup" element={<LegacyRedirect to={ROUTES.register} />} />
        <Route path="/login" element={<LegacyRedirect to={ROUTES.signIn} />} />
        <Route
          path={ROUTES.app}
          element={
            <RequireAuth>
              <AppShell />
            </RequireAuth>
          }
        >
          <Route index element={<TodayPage />} />
          <Route path="products" element={<ProductsPage />} />
          <Route path="inventory" element={<InventoryPage />} />
          <Route path="orders" element={<OrdersPage />} />
          <Route path="analytics" element={<AnalyticsPage />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="*" element={<Navigate to={ROUTES.app} replace />} />
        </Route>
        {LEGACY_PATHS.map((p) => (
          <Route key={p} path={`/${p}`} element={<LegacyRedirect to={`${ROUTES.app}/${p}`} />} />
        ))}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
