import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Plus, RotateCw } from 'lucide-react';
import PageHead from '../../shell/PageHead';
import { Figure, Figures, Growth } from '../../ui/Figures';
import Loading from '../../ui/Loading';
import { ProductThumb } from '../../ui/ProductPhoto';
import AdjustDialog from '../inventory/AdjustDialog';
import { AdvanceButton, OrderStatus } from '../orders/OrderParts';
import { itemsText, orderStatus } from '../orders/order';
import { useIsBusy } from '../orders/useOrders';
import { useSmartLoader } from '../../hooks/useSmartLoader';
import { useCurrency } from '../../hooks/useCurrency';
import { api } from '../../api/client';
import useStore from '../../store/useStore';
import useAuth from '../../store/useAuth';
import { count } from '../../lib/format';
import { isOut, isUnsaved, needsRestock, stockTone } from '../../lib/stock';
import { ROUTES } from '../../lib/routes';

const SHOWN = 5;

const ListHead = ({ id, title, to, children }) => (
  <div className="mb-3 flex items-baseline justify-between gap-4">
    <h2 id={id} className="text-2xl">
      {title}
    </h2>
    <Link to={to} className="link inline-flex min-h-11 items-center gap-1.5 text-sm">
      {children} <ArrowRight size={14} aria-hidden="true" />
    </Link>
  </div>
);

/** What needs doing now: orders to move forward and products to restock, with the actions in place. */
const TodayPage = () => {
  const { money } = useCurrency();
  const orders = useStore((s) => s.orders);
  const products = useStore((s) => s.products);
  const loadOrders = useStore((s) => s.loadOrders);
  const loadProducts = useStore((s) => s.loadProducts);
  const dataVersion = useStore((s) => s.dataVersion);
  const can = useAuth((s) => s.can);
  const isBusy = useIsBusy();
  const [adjusting, setAdjusting] = useState(null);

  const fetchOrders = useCallback(() => loadOrders(), [loadOrders]);
  const fetchProducts = useCallback(() => loadProducts(), [loadProducts]);
  const fetchFigures = useCallback((onProgress, signal) => api.dashboard({ signal }), []);
  const ordersLoader = useSmartLoader(fetchOrders, []);
  const productsLoader = useSmartLoader(fetchProducts, []);
  const figures = useSmartLoader(fetchFigures, [dataVersion]);
  const data = figures.data;
  const win = data?.growth.window;

  const queue = orders.filter((o) => orderStatus[o.status]?.next).sort((a, b) => new Date(a.date) - new Date(b.date));
  const restock = products.filter(needsRestock).sort((a, b) => a.stock - b.stock);
  const ready = ordersLoader.loadingState === 'done' && productsLoader.loadingState === 'done';

  return (
    <>
      <PageHead
        title="Today"
        actions={
          can('orders:write') && (
            <Link to={ROUTES.orders} state={{ newOrder: true }} className="btn btn-primary max-sm:w-full">
              <Plus size={18} aria-hidden="true" /> New order
            </Link>
          )
        }
      >
        {ready && `${count(queue.length, 'order')} to move forward, ${count(restock.length, 'product')} to restock`}
      </PageHead>

      <div className="grid gap-x-16 gap-y-12 lg:grid-cols-12">
        <section aria-labelledby="today-queue" className="min-w-0 lg:col-span-7">
          <ListHead id="today-queue" title="Orders to move forward" to={ROUTES.orders}>
            {queue.length > SHOWN ? `All ${queue.length} open orders` : 'All orders'}
          </ListHead>
          <Loading loader={ordersLoader} message="Loading orders…">
            <ul className="ledger">
              {queue.slice(0, SHOWN).map((o) => {
                const busy = isBusy(o);
                return (
                  <li key={o.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-4">
                    <div className="min-w-0 flex-1 basis-64">
                      <p className="flex items-baseline justify-between gap-4">
                        <span className="font-medium">{o.customer}</span>
                        <span className="figure text-lg">{money(o.total)}</span>
                      </p>
                      <p className="truncate text-sm text-muted">{itemsText(o)}</p>
                      <p className="mt-1 font-mono text-xs text-muted">{o.orderNumber}</p>
                    </div>
                    <div className="flex items-center justify-between gap-4 max-sm:w-full">
                      <span className="min-w-28">
                        <OrderStatus order={o} busy={busy} />
                      </span>
                      {can('orders:write') && !busy ? <AdvanceButton order={o} /> : <span className="min-w-40" />}
                    </div>
                  </li>
                );
              })}
              {queue.length === 0 && <li className="py-6 text-muted">Every order has been delivered.</li>}
            </ul>
          </Loading>
        </section>

        <section aria-labelledby="today-restock" className="min-w-0 lg:col-span-5">
          <ListHead id="today-restock" title="Products to restock" to={ROUTES.inventory}>
            {restock.length > SHOWN ? `All ${restock.length} low products` : 'All stock levels'}
          </ListHead>
          <Loading loader={productsLoader} message="Loading stock levels…">
            <ul className="ledger">
              {restock.slice(0, SHOWN).map((p) => (
                <li key={p.id} className="flex items-center gap-4 py-4">
                  <ProductThumb product={p} size="lg" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{p.name}</p>
                    <p className="text-sm text-muted">
                      <span className={`font-semibold ${stockTone(p)}`}>{isOut(p) ? 'None left' : `${p.stock} left`}</span>, minimum {p.minStock}
                    </p>
                  </div>
                  {can('inventory:adjust') && (
                    <button type="button" onClick={() => setAdjusting(p)} disabled={isUnsaved(p)} className="btn btn-secondary btn-sm" aria-label={`Adjust ${p.name}`}>
                      Adjust
                    </button>
                  )}
                </li>
              ))}
              {restock.length === 0 && <li className="py-6 text-muted">Everything is above its minimum.</li>}
            </ul>
          </Loading>
        </section>
      </div>

      <section aria-labelledby="today-figures" className="mt-14">
        <div className="mb-3 flex items-center justify-between">
          <h2 id="today-figures" className="text-2xl">
            Key figures
          </h2>
          <button type="button" onClick={figures.refetch} disabled={figures.refreshing || figures.loadingState !== 'done'} className="icon-btn" aria-label={figures.refreshing ? 'Refreshing' : 'Refresh figures'} title="Refresh">
            <RotateCw size={18} />
          </button>
        </div>
        <Loading loader={figures} skeleton="figures" message="Calculating figures…">
          {data && (
            <Figures data-testid="dashboard-stats">
              <Figure label="Revenue, last 30 days" value={money(win.current.revenue)} meta={<Growth value={data.growth.revenue} previous={win.previous.revenue} />} />
              <Figure label="Orders, last 30 days" value={win.current.orders.toLocaleString()} meta={<Growth value={data.growth.orders} previous={win.previous.orders} />} />
              <Figure label="Customers" value={data.totals.customers.toLocaleString()} meta="All time" />
              <Figure label="Stock at cost" value={money(data.inventory.value)} meta={count(data.totals.products, 'product')} />
            </Figures>
          )}
        </Loading>
      </section>

      <AdjustDialog product={adjusting} onClose={() => setAdjusting(null)} />
    </>
  );
};

export default TodayPage;
