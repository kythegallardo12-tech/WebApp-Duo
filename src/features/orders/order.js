import { EMAIL_RE } from '../../lib/format';

/** Fulfillment path: one explicit step at a time. `step` is how far along (of 4) the order is. */
export const orderStatus = {
  pending: { label: 'Pending', step: 1, next: 'processing', action: 'Start processing' },
  processing: { label: 'Processing', step: 2, next: 'shipped', action: 'Mark shipped' },
  shipped: { label: 'Shipped', step: 3, next: 'delivered', action: 'Mark delivered' },
  delivered: { label: 'Delivered', step: 4 },
  cancelled: { label: 'Cancelled', step: 0 },
};

/** Cancelling returns the reserved stock; after shipping it is too late. */
export const canCancel = (order) => order.status === 'pending' || order.status === 'processing';

export const itemsText = (order) => order.items.map((i) => `${i.name} ×${i.qty}`).join(', ');

export const emptyOrder = () => ({ customer: '', email: '', address: '', lines: [{ productId: '', qty: 1 }] });

/** Returns { errors } keyed by field, or { payload } for the server. */
export function checkOrder(form, products) {
  const errors = {};
  if (!form.customer.trim()) errors.customer = 'Enter the customer’s name.';
  if (!EMAIL_RE.test(form.email.trim())) errors.email = 'Enter a valid email, like name@example.com.';
  if (!form.address.trim()) errors.address = 'Enter a delivery address.';

  // Combine duplicate products and check visible stock (the server re-checks atomically).
  const lines = form.lines.filter((l) => l.productId);
  const combined = new Map();
  for (const l of lines) combined.set(l.productId, (combined.get(l.productId) || 0) + Number(l.qty));
  const short = products.find((p) => combined.get(p.id) > p.stock);
  if (!lines.length) errors.items = 'Add at least one product.';
  else if (lines.some((l) => !Number.isInteger(Number(l.qty)) || Number(l.qty) < 1)) errors.items = 'Quantities must be whole numbers of at least 1.';
  else if (short) errors.items = `Only ${short.stock} of “${short.name}” in stock.`;

  if (Object.keys(errors).length) return { errors };
  return {
    payload: {
      customer: form.customer.trim(),
      email: form.email.trim(),
      address: form.address.trim(),
      items: [...combined].map(([productId, qty]) => ({ productId, qty })),
    },
  };
}
