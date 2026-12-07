import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut, House } from 'lucide-react';
import useAuth from '../store/useAuth';
import { ROUTES } from '../lib/routes';

const initials = (name = '') =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('') || '?';

/** Keyboard operable: Enter, Space or ArrowDown opens, arrows move, Escape closes. */
const AccountMenu = () => {
  const user = useAuth((s) => s.user);
  const logout = useAuth((s) => s.logout);
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);
  const buttonRef = useRef(null);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const items = () => [...(menuRef.current?.querySelectorAll('[role="menuitem"]') || [])];
    items()[0]?.focus();
    const onDown = (e) => {
      if (!wrapRef.current?.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpen(false);
        buttonRef.current?.focus();
      } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        const list = items();
        const i = list.indexOf(document.activeElement);
        const next = e.key === 'ArrowDown' ? (i + 1) % list.length : (i - 1 + list.length) % list.length;
        list[next]?.focus();
      } else if (e.key === 'Tab') {
        setOpen(false);
      }
    };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const signOut = () => {
    setOpen(false);
    logout();
    navigate(ROUTES.signIn, { replace: true });
  };

  return (
    <div className="relative" ref={wrapRef}>
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((o) => !o)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown' && !open) {
            e.preventDefault();
            setOpen(true);
          }
        }}
        className="flex min-h-11 min-w-11 items-center justify-end gap-2.5"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Account menu"
        data-testid="account-menu"
      >
        <span className="flex size-9 items-center justify-center rounded-md bg-masthead-raised text-xs font-semibold" aria-hidden="true">
          {initials(user?.name)}
        </span>
        <span className="hidden max-w-40 truncate text-sm font-medium xl:block">{user?.name}</span>
      </button>
      {open && (
        <div ref={menuRef} role="menu" aria-label="Account" className="menu right-0 mt-2">
          <div className="mb-1.5 border-b border-line px-3 pt-2 pb-3 text-sm">
            <p className="truncate font-semibold">{user?.name}</p>
            <p className="truncate text-muted">{user?.email}</p>
            <p className="mt-1 text-xs text-muted capitalize">Role: {user?.role}</p>
          </div>
          <Link role="menuitem" to={ROUTES.home} className="menu-item" onClick={() => setOpen(false)}>
            <House size={16} aria-hidden="true" /> StockFlow home
          </Link>
          <button role="menuitem" type="button" onClick={signOut} className="menu-item">
            <LogOut size={16} aria-hidden="true" /> Sign out
          </button>
        </div>
      )}
    </div>
  );
};

export default AccountMenu;
