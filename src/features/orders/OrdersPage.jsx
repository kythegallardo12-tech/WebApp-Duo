import { useState, useCallback, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Plus, Search, Eye, XCircle } from 'lucide-react';
import PageHead from '../../shell/PageHead';
import Dialog from '../../ui/Dialog';
import EmptyState from '../../ui/EmptyState';
import FilterTabs from '../../ui/FilterTabs';
import Loading from '../../ui/Loading';
import OrderDetails from './OrderDetails';
import OrderForm from './OrderForm';
import { AdvanceButton, ItemPhotos, OrderStatus } from './OrderParts';
import { useIsBusy } from './useOrders';
import { useSmartLoader } from '../../hooks/useSmartLoader';
import { useCurrency } from '../../hooks/useCurrency';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import useStore from '../../store/useStore';
import useAuth from '../../store/useAuth';
import { formatDate } from '../../lib/format';
import { canCancel, emptyOrder, itemsText, orderStatus } from './order';

/** Process orders one step at a time. The server prices every order; totals before saving are estimates. */
const OrdersPage = () => {
  const { money } = useCurrency();
  const orders = useStore((s) => s.orders);
  const loadOrders = useStore((s) => s.loadOrders);
  const createOrder = useStore((s) => s.createOrder);
  const cancelOrder = useStore((s) => s.cancelOrder);
  const canWrite = useAuth((s) => s.can)('orders:write');
  const isBusy = useIsBusy();
  // The table needs about 1000px; below that every order is a block with its actions in view.
  const compact = useMediaQuery('(max-width: 1099px)');
  const location = useLocation();
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [creating, setCreating] = useState(!!location.state?.newOrder && canWrite);
  const [inspectId, setInspectId] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [form, setForm] = useState(emptyOrder);
  const [errors, setErrors] = useState({});

  // "New order" on Today opens the form here once; a reload should not open it again.
  useEffect(() => {
    if (location.state?.newOrder) navigate('.', { replace: true, state: null });
  }, [location.state, navigate]);

  const fetchOrders = useCallback(() => loadOrders(), [loadOrders]);
  const loader = useSmartLoader(fetchOrders, []);

  const submit = async (payload) => {
    setCreating(false);
    const res = await createOrder(payload);
    if (res.ok) {
      setForm(emptyOrder());
    } else if (['validation', 'conflict'].includes(res.error?.kind)) {
      setErrors({ form: res.error.message });
      setCreating(true); // keep what the user entered
    }
  };

  const confirmCancel = () => {
    setCancelTarget(null);
    cancelOrder(cancelTarget.id);
  };

  const openForm = () => {
    setErrors({});
    setCreating(true);
  };

  const q = search.trim().toLowerCase();
  const shown = orders.filter((o) => (statusFilter === 'all' || o.status === statusFilter) && (!q || [o.orderNumber, o.customer, o.email].some((v) => String(v || '').toLowerCase().includes(q))));
  const countOf = (status) => orders.filter((o) => o.status === status).length;
  const open = orders.filter((o) => orderStatus[o.status]?.next);
  const inspect = orders.find((o) => o.id === inspectId);

  const newOrderButton = (
    <button type="button" onClick={openForm} className="btn btn-primary max-sm:w-full">
      <Plus size={18} aria-hidden="true" /> New order
    </button>
  );

  // Next step, details and cancel always sit in the same three slots so rows line up.
  const actions = (o, busy) => (
    <div className="flex items-center justify-end gap-1">
      {canWrite && orderStatus[o.status]?.next && !busy && <AdvanceButton order={o} />}
      <button type="button" onClick={() => setInspectId(o.id)} className="icon-btn" aria-label={`Details of ${o.orderNumber}`} title="Details">
        <Eye size={18} />
      </button>
      {canWrite &&
        (canCancel(o) && !busy ? (
          <button type="button" onClick={() => setCancelTarget(o)} className="icon-btn icon-btn-danger" aria-label={`Cancel ${o.orderNumber}`} title="Cancel order">
            <XCircle size={18} />
          </button>
        ) : (
          <span className="w-9 max-sm:hidden" aria-hidden="true" />
        ))}
    </div>
  );

  return (
    <>
      <PageHead title="Orders" actions={canWrite && newOrderButton}>
        {loader.loadingState === 'done' && `${open.length} not yet delivered, worth ${money(open.reduce((sum, o) => sum + o.total, 0))}`}
      </PageHead>

      <Loading loader={loader} message="Loading orders…">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
          <FilterTabs label="Filter by status" value={statusFilter} onChange={setStatusFilter} items={[['all', 'All', orders.length], ...Object.entries(orderStatus).map(([k, v]) => [k, v.label, countOf(k)])]} />
          <div className="search w-full sm:w-72">
            <Search size={16} aria-hidden="true" />
            <input type="search" aria-label="Search orders" placeholder="Number, customer or email" value={search} onChange={(e) => setSearch(e.target.value)} className="input" />
          </div>
        </div>

        {shown.length === 0 ? (
          orders.length ? (
            <EmptyState title="No orders match">Try another search or status.</EmptyState>
          ) : (
            <EmptyState title="No orders yet" action={canWrite && newOrderButton}>
              An order reserves its stock as soon as it is created.
            </EmptyState>
          )
        ) : compact ? (
          <ul className="ledger">
            {shown.map((o) => {
              const busy = isBusy(o);
              return (
                <li key={o.id} className="space-y-3 py-4" data-testid="order-row" data-order={o.orderNumber}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-medium">{o.customer}</p>
                      <p className="text-xs text-muted">
                        <span className="font-mono">{o.orderNumber}</span>, {formatDate(o.date)}
                      </p>
                    </div>
                    <p className="figure text-xl">{money(o.total)}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <ItemPhotos order={o} />
                    <p className="min-w-0 text-sm text-muted">{itemsText(o)}</p>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <OrderStatus order={o} busy={busy} />
                    {actions(o, busy)}
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th scope="col">Order</th>
                  <th scope="col">Customer</th>
                  <th scope="col">Items</th>
                  <th scope="col" className="text-right">
                    Total
                  </th>
                  <th scope="col">Status</th>
                  <th scope="col">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {shown.map((o) => {
                  const busy = isBusy(o);
                  return (
                    <tr key={o.id} data-testid="order-row" data-order={o.orderNumber}>
                      <td className="whitespace-nowrap">
                        <p className="font-mono">{o.orderNumber}</p>
                        <p className="text-xs text-muted">{formatDate(o.date)}</p>
                      </td>
                      <td>
                        <p className="font-medium">{o.customer}</p>
                        <p className="text-xs text-muted">{o.email}</p>
                      </td>
                      <td className="max-w-80">
                        <div className="flex items-center gap-3">
                          <ItemPhotos order={o} />
                          <p className="line-clamp-2 min-w-0 text-muted">{itemsText(o)}</p>
                        </div>
                      </td>
                      <td className="figure text-right text-lg">{money(o.total)}</td>
                      <td>
                        <OrderStatus order={o} busy={busy} />
                      </td>
                      <td>{actions(o, busy)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Loading>

      <Dialog isOpen={creating} onClose={() => setCreating(false)} title="New order" variant="sheet" width="34rem">
        <OrderForm form={form} setForm={setForm} errors={errors} setErrors={setErrors} onSubmit={submit} onClose={() => setCreating(false)} />
      </Dialog>

      <Dialog isOpen={!!inspect} onClose={() => setInspectId(null)} title={`Order ${inspect?.orderNumber ?? ''}`} variant="sheet">
        {inspect && <OrderDetails order={inspect} />}
      </Dialog>

      <Dialog
        isOpen={!!cancelTarget}
        onClose={() => setCancelTarget(null)}
        title={`Cancel ${cancelTarget?.orderNumber ?? 'order'}?`}
        footer={
          <>
            <button type="button" onClick={() => setCancelTarget(null)} className="btn btn-secondary" data-autofocus>
              Keep order
            </button>
            <button type="button" onClick={confirmCancel} className="btn btn-danger">
              Cancel order
            </button>
          </>
        }
      >
        <p>
          The order for <strong className="font-semibold">{cancelTarget?.customer}</strong> is cancelled and its items go back into stock. This cannot be undone.
        </p>
      </Dialog>
    </>
  );
};

export default OrdersPage;
