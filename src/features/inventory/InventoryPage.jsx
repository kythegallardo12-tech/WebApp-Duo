import { useState, useCallback } from 'react';
import { Minus, Search, History } from 'lucide-react';
import PageHead from '../../shell/PageHead';
import Dialog from '../../ui/Dialog';
import EmptyState from '../../ui/EmptyState';
import FilterTabs from '../../ui/FilterTabs';
import Loading from '../../ui/Loading';
import Notice from '../../ui/Notice';
import { ProductThumb } from '../../ui/ProductPhoto';
import AdjustDialog from './AdjustDialog';
import MovementHistory from './MovementHistory';
import { useSmartLoader } from '../../hooks/useSmartLoader';
import { useCurrency } from '../../hooks/useCurrency';
import { useCompact } from '../../hooks/useMediaQuery';
import useStore from '../../store/useStore';
import useAuth from '../../store/useAuth';
import { count } from '../../lib/format';
import { isLow, isOut, isUnsaved, needsRestock, stockTone } from '../../lib/stock';

const FILTERS = [
  ['all', 'All', () => true],
  ['healthy', 'Healthy', (p) => !needsRestock(p)],
  ['low', 'Low', isLow, 'low-stock-count'],
  ['out', 'Out of stock', isOut],
];

const StockLevel = ({ product: p }) => (
  <div>
    <div className="mb-1.5 flex items-baseline justify-between gap-3">
      <span className={`figure text-xl ${stockTone(p)}`} data-testid="stock-value">
        {p.stock} units
      </span>
      <span className="tabular text-xs text-muted">Minimum {p.minStock}</span>
    </div>
    <div className="meter meter-min" aria-hidden="true">
      <span className={isOut(p) ? 'bg-error' : isLow(p) ? 'bg-warning-mark' : 'bg-chart'} style={{ width: `${Math.min(100, (p.stock / (p.minStock * 2 || 20)) * 100)}%` }} />
    </div>
  </div>
);

/** One-tap changes. Each tap is its own idempotent adjustment, so retries never double-apply. */
const QuickAdjust = ({ product: p }) => {
  const adjustStock = useStore((s) => s.adjustStock);
  const disabled = isUnsaved(p);
  const adjust = (delta) => adjustStock(p.id, delta, delta > 0 ? `Quick restock +${delta}` : `Quick deduction ${delta}`);
  return (
    <div className="segmented" role="group" aria-label={`Quick adjust ${p.name}`}>
      <button type="button" onClick={() => adjust(-1)} disabled={p.stock === 0 || disabled} aria-label={`Remove 1 unit of ${p.name}`} title="Remove 1">
        <Minus size={16} />
      </button>
      {[5, 20].map((n) => (
        <button key={n} type="button" onClick={() => adjust(n)} disabled={disabled} aria-label={`Add ${n} units of ${p.name}`}>
          +{n}
        </button>
      ))}
    </div>
  );
};

const InventoryPage = () => {
  const { money } = useCurrency();
  const products = useStore((s) => s.products);
  const pending = useStore((s) => s.pending);
  const loadProducts = useStore((s) => s.loadProducts);
  const canAdjust = useAuth((s) => s.can)('inventory:adjust');
  const showAlerts = useStore((s) => s.settings?.lowStockAlerts !== false);
  const compact = useCompact();

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [adjusting, setAdjusting] = useState(null);
  const [historyFor, setHistoryFor] = useState(null);

  const fetchInventory = useCallback(() => loadProducts(), [loadProducts]);
  const loader = useSmartLoader(fetchInventory, []);

  const q = search.trim().toLowerCase();
  const matches = FILTERS.find(([key]) => key === filter)[2];
  const shown = products.filter((p) => matches(p) && (!q || `${p.name} ${p.sku}`.toLowerCase().includes(q)));
  const restock = products.filter(needsRestock).sort((a, b) => a.stock - b.stock);
  const units = products.reduce((sum, p) => sum + p.stock, 0);
  const value = products.reduce((sum, p) => sum + p.stock * p.price, 0);

  const identity = (p) => (
    <div className="flex min-w-0 items-center gap-3">
      <ProductThumb product={p} />
      <div className="min-w-0">
        <p className="font-medium">{p.name}</p>
        <p className="text-xs text-muted">
          <span className="font-mono">{p.sku}</span>, {money(p.price)}
          {pending[p.id] && <span className="text-accent-text">, saving…</span>}
        </p>
      </div>
    </div>
  );
  const historyButton = (p) => (
    <button type="button" onClick={() => setHistoryFor(p)} disabled={isUnsaved(p)} className="icon-btn" aria-label={`Stock history for ${p.name}`} title="Stock history">
      <History size={18} />
    </button>
  );
  const adjustButton = (p) => (
    <button type="button" onClick={() => setAdjusting(p)} disabled={isUnsaved(p)} className="btn btn-secondary btn-sm">
      Adjust
    </button>
  );

  return (
    <>
      <PageHead title="Inventory">{loader.loadingState === 'done' && `${count(units, 'unit')} of ${count(products.length, 'product')}, ${money(value)} at retail`}</PageHead>

      <Loading loader={loader} message="Loading stock levels…">
        {showAlerts && restock.length > 0 && (
          <div className="mb-6">
            <Notice tone="warning" data-testid="low-stock-alert">
              <strong className="font-semibold">Restock:</strong> {restock.slice(0, 4).map((p) => p.name).join(', ')}
              {restock.length > 4 && ` and ${restock.length - 4} more`}
            </Notice>
          </div>
        )}

        <div className="mb-6 flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
          <FilterTabs label="Stock filter" value={filter} onChange={setFilter} items={FILTERS.map(([key, label, test, testId]) => [key, label, products.filter(test).length, testId])} />
          <div className="search w-full sm:w-72">
            <Search size={16} aria-hidden="true" />
            <input type="search" aria-label="Search inventory" placeholder="Name or SKU" value={search} onChange={(e) => setSearch(e.target.value)} className="input" />
          </div>
        </div>

        {shown.length === 0 ? (
          <EmptyState title={products.length ? 'No products match' : 'No products yet'}>{products.length ? 'Try another search or stock filter.' : 'Products added to the catalog appear here with their stock levels.'}</EmptyState>
        ) : compact ? (
          <ul className="ledger">
            {shown.map((p) => (
              <li key={p.id} className="space-y-3 py-4" data-testid="inventory-row" data-sku={p.sku}>
                <div className="flex items-start justify-between gap-3">
                  {identity(p)}
                  {historyButton(p)}
                </div>
                <StockLevel product={p} />
                {canAdjust && (
                  <div className="flex items-center justify-between gap-2">
                    <QuickAdjust product={p} />
                    {adjustButton(p)}
                  </div>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th scope="col">Product</th>
                  <th scope="col" className="w-1/4">
                    Stock
                  </th>
                  <th scope="col">{canAdjust && 'Quick adjust'}</th>
                  <th scope="col">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {shown.map((p) => (
                  <tr key={p.id} data-testid="inventory-row" data-sku={p.sku}>
                    <td>{identity(p)}</td>
                    <td>
                      <StockLevel product={p} />
                    </td>
                    <td className="w-px">{canAdjust ? <QuickAdjust product={p} /> : <span className="text-xs text-muted">View only</span>}</td>
                    <td className="w-px">
                      <div className="flex items-center justify-end gap-1">
                        {historyButton(p)}
                        {canAdjust && adjustButton(p)}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Loading>

      <AdjustDialog product={adjusting} onClose={() => setAdjusting(null)} />

      <Dialog isOpen={!!historyFor} onClose={() => setHistoryFor(null)} title="Stock history" description={historyFor && `${historyFor.name}, ${historyFor.sku}`} variant="sheet">
        {historyFor && <MovementHistory product={historyFor} />}
      </Dialog>
    </>
  );
};

export default InventoryPage;
