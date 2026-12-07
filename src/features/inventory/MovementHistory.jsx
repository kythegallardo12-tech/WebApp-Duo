import { useCallback } from 'react';
import Loading from '../../ui/Loading';
import { useSmartLoader } from '../../hooks/useSmartLoader';
import { api } from '../../api/client';

const typeLabel = { initial: 'Opening stock', adjustment: 'Adjustment', order: 'Order', cancel: 'Cancellation' };

/** The product's ledger: every change with who made it, when and why, and the running balance. */
const MovementHistory = ({ product }) => {
  const fetchMoves = useCallback(() => api.movements({ product: product.id, limit: 50 }), [product.id]);
  const loader = useSmartLoader(fetchMoves, [product.id]);
  return (
    <Loading loader={loader} message="Loading stock history…">
      <ol className="ledger" data-testid="movement-list">
        {loader.data?.items.map((m) => (
          <li key={m.id} className="flex items-start justify-between gap-4 py-3 text-sm">
            <div className="min-w-0">
              <p className="font-medium">{typeLabel[m.type] || m.type}</p>
              {m.reason && <p className="break-words text-muted">{m.reason}</p>}
              <p className="mt-0.5 text-xs text-muted">
                {new Date(m.createdAt).toLocaleString()}
                {m.actor?.name && ` by ${m.actor.name}`}
              </p>
            </div>
            <p className="shrink-0 text-right">
              <span className={`figure block text-xl ${m.delta > 0 ? 'text-success' : 'text-error'}`}>
                {m.delta > 0 ? '+' : ''}
                {m.delta}
              </span>
              <span className="tabular text-xs text-muted">{m.stockAfter} left</span>
            </p>
          </li>
        ))}
        {loader.data?.items.length === 0 && <li className="py-4 text-sm text-muted">No stock movements recorded yet.</li>}
      </ol>
    </Loading>
  );
};

export default MovementHistory;
