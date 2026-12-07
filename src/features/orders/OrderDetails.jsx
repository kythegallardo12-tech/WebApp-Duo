import { ProductThumb } from '../../ui/ProductPhoto';
import { OrderStatus } from './OrderParts';
import useStore from '../../store/useStore';
import { useCurrency } from '../../hooks/useCurrency';
import { orderStatus } from './order';

/** The order as a packing slip. */
const OrderDetails = ({ order }) => {
  const { money } = useCurrency();
  const products = useStore((s) => s.products);
  return (
    <div className="space-y-8">
      <OrderStatus order={order} />

      <dl className="ledger text-sm">
        {[
          ['Customer', order.customer],
          ['Email', order.email],
          ['Deliver to', order.address],
          ['Placed', new Date(order.date).toLocaleString()],
        ].map(([label, value]) => (
          <div key={label} className="flex gap-4 py-2.5">
            <dt className="w-24 shrink-0 text-muted">{label}</dt>
            <dd className="min-w-0 break-words">{value}</dd>
          </div>
        ))}
      </dl>

      <section>
        <h3 className="text-xl">Items</h3>
        <p className="mt-1 mb-3 text-sm text-muted">Prices at the time of the order</p>
        <ul className="ledger">
          {order.items.map((item, i) => (
            <li key={i} className="flex items-center gap-3 py-3 text-sm">
              <ProductThumb product={products.find((p) => p.id === item.productId)} />
              <div className="min-w-0 flex-1">
                <p className="font-medium">{item.name}</p>
                <p className="text-xs text-muted">
                  <span className="font-mono">{item.sku}</span>, {item.qty} × {money(item.price)}
                </p>
              </div>
              <span className="tabular">{money(item.qty * item.price)}</span>
            </li>
          ))}
        </ul>
        <p className="flex items-baseline justify-between pt-3">
          Total <span className="figure text-2xl">{money(order.total)}</span>
        </p>
      </section>

      {order.statusHistory?.length > 0 && (
        <section>
          <h3 className="mb-3 text-xl">History</h3>
          <ol className="ledger text-sm">
            {order.statusHistory.map((h, i) => (
              <li key={i} className="flex justify-between gap-4 py-2.5">
                <span className="font-medium">{orderStatus[h.status]?.label || h.status}</span>
                <span className="text-muted">{new Date(h.at).toLocaleString()}</span>
              </li>
            ))}
          </ol>
        </section>
      )}
    </div>
  );
};

export default OrderDetails;
