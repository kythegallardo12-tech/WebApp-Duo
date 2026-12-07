import useStore from '../../store/useStore';
import { orderStatus } from './order';

/** True while a change to this order is on its way to the server. */
export const useIsBusy = () => {
  const pending = useStore((s) => s.pending);
  return (order) => !!pending[order.id] || !!order.optimistic;
};

/** Moves an order one step forward and confirms it. */
export async function advanceOrder(order) {
  const { transitionOrder, addToast } = useStore.getState();
  const next = orderStatus[order.status]?.next;
  if (!next) return;
  const res = await transitionOrder(order.id, next);
  if (res.ok) {
    addToast({ type: 'success', title: next === 'delivered' ? 'Order delivered' : 'Status updated', message: `${res.order.orderNumber} is now ${orderStatus[next].label.toLowerCase()}.` });
  }
}
