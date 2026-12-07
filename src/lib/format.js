export function formatMoney(value, currency = 'USD', compact = false) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency', currency, currencyDisplay: 'narrowSymbol',
    minimumFractionDigits: compact ? 0 : 2, maximumFractionDigits: compact ? (Math.abs(Number(value) || 0) < 1000 ? 0 : 1) : 2,
    ...(compact ? { notation: 'compact' } : {}),
  }).format(Number(value) || 0);
}

export function currencySymbol(currency = 'USD') {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency, currencyDisplay: 'narrowSymbol' })
    .formatToParts(0).find(part => part.type === 'currency').value;
}

export const formatDate = (d) => (d ? new Date(d).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : '');

/** count(1, 'order') is "1 order"; count(3, 'order') is "3 orders". */
export const count = (n, noun) => `${n.toLocaleString()} ${noun}${n === 1 ? '' : 's'}`;

export const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
