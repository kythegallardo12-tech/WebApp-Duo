import { Link, NavLink } from 'react-router-dom';
import { ListChecks, ShoppingCart, Boxes, Package, BarChart3, Settings, Menu } from 'lucide-react';
import AccountMenu from './AccountMenu';
import SyncIndicator from './SyncIndicator';
import Dialog from '../ui/Dialog';
import ThemeButton from '../ui/ThemeButton';
import Wordmark from '../ui/Wordmark';
import useStore from '../store/useStore';
import { ROUTES } from '../lib/routes';
import { needsRestock } from '../lib/stock';

/** Daily work first, then the catalog and reports. The first four fill the phone's bottom bar. */
const DAILY = [
  { to: ROUTES.app, icon: ListChecks, label: 'Today', end: true },
  { to: ROUTES.orders, icon: ShoppingCart, label: 'Orders' },
  { to: ROUTES.inventory, icon: Boxes, label: 'Inventory' },
  { to: ROUTES.products, icon: Package, label: 'Products' },
];
const MORE = [
  { to: ROUTES.analytics, icon: BarChart3, label: 'Analytics' },
  { to: ROUTES.settings, icon: Settings, label: 'Settings' },
];

/** Work waiting on a screen. */
const WaitingCount = ({ to }) => {
  const toProcess = useStore((s) => s.orders.filter((o) => o.status === 'pending' || o.status === 'processing').length);
  const toRestock = useStore((s) => s.products.filter(needsRestock).length);
  const [n, meaning] = { [ROUTES.orders]: [toProcess, 'to process'], [ROUTES.inventory]: [toRestock, 'to restock'] }[to] || [0];
  if (!n) return null;
  return (
    <span className="nav-count">
      {n}
      <span className="sr-only"> {meaning}</span>
    </span>
  );
};

export const TopBar = () => (
  <header className="masthead sticky top-0 z-30">
    <div className="mx-auto flex h-14 max-w-page items-center gap-4 px-4 sm:px-6 lg:gap-6 lg:px-8">
      <Link to={ROUTES.app} className="inline-flex min-h-11 items-center text-xl" aria-label="StockFlow workspace">
        <Wordmark />
      </Link>
      <nav aria-label="Workspace" className="topnav max-lg:hidden">
        {[...DAILY, ...MORE].map(({ to, label, end }) => (
          <NavLink key={to} to={to} end={end}>
            {label}
            <WaitingCount to={to} />
          </NavLink>
        ))}
      </nav>
      <div className="ml-auto flex items-center gap-2 sm:gap-3">
        <SyncIndicator />
        <ThemeButton />
        <AccountMenu />
      </div>
    </div>
  </header>
);

/** Phones and tablets: the four daily screens stay one tap away. */
export const BottomNav = () => {
  const open = useStore((s) => s.mobileNavOpen);
  const setOpen = useStore((s) => s.setMobileNav);
  return (
    <>
      <nav aria-label="Workspace" className="bottomnav">
        {DAILY.map(({ to, icon: Icon, label, end }) => (
          <NavLink key={to} to={to} end={end}>
            <Icon size={20} aria-hidden="true" />
            {label}
            <WaitingCount to={to} />
          </NavLink>
        ))}
        <button type="button" onClick={() => setOpen(true)} aria-haspopup="dialog">
          <Menu size={20} aria-hidden="true" />
          More
        </button>
      </nav>
      <Dialog isOpen={open} onClose={() => setOpen(false)} title="More" width="20rem">
        <nav aria-label="More" className="ledger">
          {MORE.map(({ to, icon: Icon, label }) => (
            <NavLink key={to} to={to} onClick={() => setOpen(false)} className="flex min-h-14 items-center gap-4 font-medium">
              <Icon size={20} className="text-muted" aria-hidden="true" />
              {label}
            </NavLink>
          ))}
        </nav>
      </Dialog>
    </>
  );
};
