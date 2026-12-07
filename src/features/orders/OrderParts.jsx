import { ArrowRight } from 'lucide-react';
import { ProductThumb } from '../../ui/ProductPhoto';
import useStore from '../../store/useStore';
import { orderStatus } from './order';
import { advanceOrder } from './useOrders';

export const OrderStatus = ({ order, busy = false }) => {
  const st = orderStatus[order.status] || orderStatus.pending;
  return (
    <span className={`status ${order.status === 'cancelled' ? 'text-muted' : ''}`} data-testid="order-status">
      <span className="steps" aria-hidden="true">
        {[1, 2, 3, 4].map((n) => (
          <i key={n} className={n <= st.step ? 'on' : ''} />
        ))}
      </span>
      {busy ? 'Saving…' : st.label}
    </span>
  );
};

/** The order's next step. Every row's button has one width, so they line up. */
export const AdvanceButton = ({ order }) => {
  const st = orderStatus[order.status];
  return (
    <button type="button" onClick={() => advanceOrder(order)} className="btn btn-secondary btn-sm min-w-40 justify-between" aria-label={`${st.action}: ${order.orderNumber}`} data-testid="order-advance">
      {st.action} <ArrowRight size={14} aria-hidden="true" />
    </button>
  );
};

export const ItemPhotos = ({ order }) => {
  const products = useStore((s) => s.products);
  return (
    <span className="flex shrink-0 gap-1">
      {order.items.slice(0, 3).map((item, i) => (
        <ProductThumb key={i} product={products.find((p) => p.id === item.productId)} size="sm" />
      ))}
    </span>
  );
};
