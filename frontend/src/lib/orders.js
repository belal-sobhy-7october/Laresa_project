/** Order status helpers shared by the account pages. */
export function orderStatus(order) {
  if (order?.isDelivered) return 'delivered';
  if (order?.isPaid) return 'paid';
  return 'placed';
}

export const STATUS_STYLES = {
  placed: 'bg-gold-50 text-gold-700 ring-gold-200',
  paid: 'bg-cream-200 text-ink-600 ring-line-strong',
  delivered: 'bg-pistachio-50 text-pistachio-600 ring-pistachio-100',
};

export function orderItemCount(order) {
  return (order?.cartItems || []).reduce((sum, it) => sum + (Number(it.quantity) || 0), 0);
}
