import { useEffect, useId, useRef, useState } from 'react';
import { Check, ChevronDown, Search } from 'lucide-react';
import { ProductThumb } from '../../ui/ProductPhoto';
import { useCurrency } from '../../hooks/useCurrency';

const stockText = (p) => (p.stock > 0 ? `${p.stock} in stock` : 'Out of stock');

/**
 * Product dropdown with photos (a native <select> cannot show images) and search by name or SKU.
 * Arrow keys move, Enter picks, Escape closes only the list. Out-of-stock products cannot be picked.
 * The list is positioned against the nearest `relative` ancestor so it can span the whole order line.
 */
const ProductPicker = ({ products, value, onChange, label }) => {
  const { money } = useCurrency();
  const id = useId();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeId, setActiveId] = useState(null);
  const triggerRef = useRef(null);
  const panelRef = useRef(null);
  const searchRef = useRef(null);
  const listRef = useRef(null);

  const selected = products.find((p) => p.id === value);
  const q = query.trim().toLowerCase();
  const matches = q ? products.filter((p) => `${p.name} ${p.sku}`.toLowerCase().includes(q)) : products;
  const enabled = matches.filter((p) => p.stock > 0);
  // Falls back to the first choice when the highlighted product is filtered out.
  const active = enabled.find((p) => p.id === activeId) || enabled[0];
  const optionId = (p) => `${id}-${p.id}`;
  const activeOptionId = active ? optionId(active) : undefined;

  useEffect(() => {
    if (!open) return;
    // On touch screens focus the list instead, so the on-screen keyboard does not cover the photos.
    (window.matchMedia('(pointer: fine)').matches ? searchRef : listRef).current?.focus({ preventScroll: true });
    panelRef.current?.scrollIntoView({ block: 'nearest' });
  }, [open]);

  const openList = () => {
    setQuery('');
    setActiveId(value || null);
    setOpen(true);
  };
  const close = () => {
    setOpen(false);
    triggerRef.current?.focus({ preventScroll: true });
  };
  const pick = (p) => {
    if (!p || p.stock <= 0) return;
    onChange(p.id);
    close();
  };

  const onPanelKeyDown = (e) => {
    if (e.nativeEvent.isComposing) return;
    if (e.key === 'Escape') {
      e.preventDefault(); // keep the surrounding dialog open
      e.stopPropagation();
      close();
    } else if (e.key === 'Enter') {
      e.preventDefault(); // never submit the form from here
      pick(active);
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const i = enabled.indexOf(active) + (e.key === 'ArrowDown' ? 1 : -1);
      const next = enabled[Math.max(0, Math.min(enabled.length - 1, i))];
      if (next) {
        setActiveId(next.id);
        document.getElementById(optionId(next))?.scrollIntoView({ block: 'nearest' });
      }
    }
  };

  return (
    <div
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <button
        ref={triggerRef}
        type="button"
        className="input h-12 px-2 flex items-center gap-2.5 text-left cursor-pointer"
        aria-label={selected ? `${label}: ${selected.name}, ${money(selected.price)}, ${stockText(selected)}` : label}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? `${id}-list` : undefined}
        onMouseDown={(e) => open && e.preventDefault()}
        onClick={() => (open ? close() : openList())}
        onKeyDown={(e) => {
          if (!open && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
            e.preventDefault();
            openList();
          }
        }}
      >
        {selected ? (
          <>
            <ProductThumb product={selected} size="sm" />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm leading-tight">{selected.name}</span>
              <span className="block truncate text-xs leading-tight mt-0.5 text-muted tabular">
                {money(selected.price)} · {stockText(selected)}
              </span>
            </span>
          </>
        ) : (
          <span className="flex-1 min-w-0 truncate pl-1 text-muted">Choose a product…</span>
        )}
        <ChevronDown size={16} className="shrink-0 text-muted" aria-hidden="true" />
      </button>

      {open && (
        <div ref={panelRef} onKeyDown={onPanelKeyDown} className="absolute z-20 left-0 right-0 top-full mt-1.5 rounded-lg border border-line-strong bg-raised shadow-float overflow-hidden">
          <div className="search m-2">
            <Search size={16} aria-hidden="true" />
            <input
              ref={searchRef}
              type="search"
              role="combobox"
              aria-label="Search products"
              aria-expanded="true"
              aria-autocomplete="list"
              aria-controls={`${id}-list`}
              aria-activedescendant={activeOptionId}
              autoComplete="off"
              placeholder="Search by name or SKU"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setActiveId(null);
              }}
              className="input"
            />
          </div>
          <ul
            ref={listRef}
            id={`${id}-list`}
            role="listbox"
            aria-label={label}
            aria-activedescendant={activeOptionId}
            tabIndex={-1}
            // Clicking an option or the scrollbar must not move focus, which would close the list.
            onMouseDown={(e) => e.preventDefault()}
            className="max-h-72 overflow-y-auto overscroll-contain border-t border-line p-1.5 outline-none"
          >
            {matches.map((p) => {
              const out = p.stock <= 0;
              const low = !out && p.stock <= p.minStock;
              return (
                <li
                  key={p.id}
                  id={optionId(p)}
                  role="option"
                  aria-selected={p.id === value}
                  aria-disabled={out || undefined}
                  onClick={() => pick(p)}
                  onMouseMove={() => !out && p.id !== active?.id && setActiveId(p.id)}
                  className={`flex items-center gap-3 rounded-md p-2 ${out ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'} ${p.id === active?.id ? 'bg-hover' : ''}`}
                >
                  <ProductThumb product={p} size="lg" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium text-ink truncate">{p.name}</span>
                    <span className="block text-xs text-muted font-mono truncate">{p.sku}</span>
                  </span>
                  <span className="shrink-0 text-right">
                    <span className="block text-sm text-ink tabular">{money(p.price)}</span>
                    <span className={`block text-xs tabular ${out ? 'text-error' : low ? 'text-warning' : 'text-muted'}`}>{stockText(p)}</span>
                  </span>
                  {p.id === value && <Check size={16} className="shrink-0 text-accent-text" aria-hidden="true" />}
                </li>
              );
            })}
          </ul>
          {matches.length === 0 && (
            <p className="px-4 pb-5 pt-3 text-center text-sm text-muted" role="status">
              {q ? 'No products match your search.' : 'No products yet.'}
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default ProductPicker;
