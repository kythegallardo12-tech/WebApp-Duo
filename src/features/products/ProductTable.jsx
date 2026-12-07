import { Eye, Pencil, Trash2 } from 'lucide-react';
import { ProductThumb } from '../../ui/ProductPhoto';
import { useCurrency } from '../../hooks/useCurrency';
import { isUnsaved } from '../../lib/stock';
import StockTag from './StockTag';

const ProductTable = ({ items, pending, categoryName, onView, onEdit, onDelete }) => {
  const { money } = useCurrency();
  return (
    <div className="table-wrap">
      <table className="table min-w-3xl">
        <thead>
          <tr>
            <th scope="col">Product</th>
            <th scope="col">Category</th>
            <th scope="col" className="text-right">
              Price
            </th>
            <th scope="col" className="text-right">
              Stock
            </th>
            <th scope="col">Status</th>
            <th scope="col">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {items.map((p) => (
            <tr key={p.id} data-testid="product-row">
              <td>
                <div className="flex items-center gap-3">
                  <ProductThumb product={p} />
                  <div className="min-w-0">
                    <p className="flex items-center gap-2 font-medium">
                      {p.name} {pending[p.id] && <span className="tag tag-info">Saving…</span>}
                    </p>
                    <p className="font-mono text-xs text-muted">{p.sku}</p>
                  </div>
                </div>
              </td>
              <td className="text-muted">{categoryName(p.category)}</td>
              <td className="figure text-right text-lg">{money(p.price)}</td>
              <td className="figure text-right text-lg">{p.stock}</td>
              <td>
                <StockTag status={p.status} />
              </td>
              <td>
                <div className="flex items-center justify-end">
                  <button type="button" onClick={() => onView(p)} className="icon-btn" aria-label={`View ${p.name}`} title="View details">
                    <Eye size={16} />
                  </button>
                  {onEdit && (
                    <button type="button" onClick={() => onEdit(p)} disabled={isUnsaved(p)} className="icon-btn" aria-label={`Edit ${p.name}`} title="Edit">
                      <Pencil size={16} />
                    </button>
                  )}
                  {onDelete && (
                    <button type="button" onClick={() => onDelete(p)} disabled={isUnsaved(p)} className="icon-btn icon-btn-danger" aria-label={`Delete ${p.name}`} title="Delete">
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default ProductTable;
