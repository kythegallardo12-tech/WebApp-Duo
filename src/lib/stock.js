export const isOut = (p) => p.stock <= 0;
export const isLow = (p) => p.stock > 0 && p.stock <= p.minStock;
export const needsRestock = (p) => isOut(p) || isLow(p);

/** Text colour of a stock level. Healthy stays neutral so the others stand out. */
export const stockTone = (p) => (isOut(p) ? 'text-error' : isLow(p) ? 'text-warning' : 'text-ink');

/** Shown at once but not yet saved, so nothing can be done with it. */
export const isUnsaved = (p) => p.id.startsWith('tmp-');
