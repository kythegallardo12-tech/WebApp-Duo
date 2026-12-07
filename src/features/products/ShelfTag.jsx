import { Pencil, Trash2 } from 'lucide-react';
import { ProductPhoto } from '../../ui/ProductPhoto';
import { useCurrency } from '../../hooks/useCurrency';
import { count } from '../../lib/format';
import { isUnsaved, stockTone } from '../../lib/stock';
import StockTag from './StockTag';

/** A product as its shelf label: photo, name, code, then the price strip. Opening it is the main action. */
const ShelfTag = ({ product: p, pending, onView, onEdit, onDelete }) => {
  const { money } = useCurrency();
  return (
    <article className="shelf-tag" data-testid="product-card">
      <button type="button" onClick={() => onView(p)} className="shelf-tag-photo" aria-label={`View ${p.name}`}>
        <ProductPhoto product={p} />
        <span className="absolute top-2 left-2 flex gap-1.5">
          {p.status !== 'active' && <StockTag status={p.status} />}
          {pending && <span className="tag tag-info">Saving…</span>}
        </span>
      </button>
      <div className="flex-1 px-4 pt-3 pb-4">
        <h2 className="line-clamp-2 font-sans text-base leading-snug font-semibold [font-stretch:100%]">{p.name}</h2>
        <p className="mt-0.5 font-mono text-xs text-muted">{p.sku}</p>
        <p className="mt-1 text-xs text-muted">{count(p.sales ?? 0, 'unit')} ordered</p>
      </div>
      <div className="shelf-tag-strip">
        <p className="figure flex-1 py-2.5 text-2xl">{money(p.price)}</p>
        <p className={`flex flex-col justify-center border-l border-line pl-4 text-right text-xs ${stockTone(p)}`}>
          <span className="figure text-lg leading-none">{p.stock}</span> in stock
        </p>
      </div>
      {(onEdit || onDelete) && (
        <div className="flex items-center justify-between border-t border-line px-1.5 py-1">
          {onEdit && (
            <button type="button" onClick={() => onEdit(p)} disabled={isUnsaved(p)} className="btn btn-quiet btn-sm" aria-label={`Edit ${p.name}`}>
              <Pencil size={14} aria-hidden="true" /> Edit
            </button>
          )}
          {onDelete && (
            <button type="button" onClick={() => onDelete(p)} disabled={isUnsaved(p)} className="icon-btn icon-btn-danger" aria-label={`Delete ${p.name}`} title="Delete">
              <Trash2 size={16} />
            </button>
          )}
        </div>
      )}
    </article>
  );
};

export default ShelfTag;
