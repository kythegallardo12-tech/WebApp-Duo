import { Plus, Trash2 } from 'lucide-react';
import { Field, FieldError } from '../../ui/Field';
import Notice from '../../ui/Notice';
import ProductPicker from './ProductPicker';
import useStore from '../../store/useStore';
import { useCurrency } from '../../hooks/useCurrency';
import { isLow, isUnsaved } from '../../lib/stock';
import { checkOrder } from './order';

const FIELDS = [
  ['customer', 'Customer name', { type: 'text', placeholder: 'e.g. Elena Rostova', autoComplete: 'name', 'data-autofocus': true }],
  ['email', 'Customer email', { type: 'email', placeholder: 'name@example.com', autoComplete: 'email' }],
  ['address', 'Delivery address', { type: 'text', placeholder: 'Street, city', autoComplete: 'street-address' }],
];

/** The page owns the values, so closing the sheet or a failed save keeps what was typed. */
const OrderForm = ({ form, setForm, errors, setErrors, onSubmit, onClose }) => {
  const { money } = useCurrency();
  const products = useStore((s) => s.products);
  const orderable = products.filter((p) => !isUnsaved(p));
  const priceOf = (line) => (products.find((p) => p.id === line.productId)?.price ?? 0) * (Number(line.qty) || 0);

  const change = (patch, field) => {
    setForm((f) => ({ ...f, ...patch }));
    setErrors((e) => ({ ...e, [field]: undefined }));
  };
  const setLine = (i, patch) => change({ lines: form.lines.map((l, j) => (j === i ? { ...l, ...patch } : l)) }, 'items');

  const submit = (e) => {
    e.preventDefault();
    const result = checkOrder(form, products);
    if (result.payload) return onSubmit(result.payload);
    setErrors(result.errors);
    document.getElementById(`order-${Object.keys(result.errors)[0]}`)?.focus();
  };

  return (
    <form onSubmit={submit} className="space-y-6" noValidate>
      {FIELDS.map(([key, label, props]) => (
        <Field key={key} id={`order-${key}`} label={label} error={errors[key]}>
          {(field) => <input {...field} {...props} value={form[key]} onChange={(e) => change({ [key]: e.target.value }, key)} />}
        </Field>
      ))}

      <fieldset id="order-items" tabIndex={-1} className="min-w-0 outline-none" aria-describedby={errors.items ? 'order-items-error' : undefined}>
        <legend className="float-left mb-3 w-full font-display text-xl font-bold [font-stretch:78%]">Items</legend>
        <div className="clear-both space-y-3">
          {form.lines.map((line, i) => {
            const p = products.find((x) => x.id === line.productId);
            return (
              <div key={i} className="relative flex items-start gap-2" data-testid="order-line">
                <div className="min-w-0 flex-1">
                  <ProductPicker label={`Product for line ${i + 1}`} products={orderable} value={line.productId} onChange={(productId) => setLine(i, { productId })} />
                  {p && isLow(p) && <p className="mt-1 text-xs text-warning">Low stock: {p.stock} left</p>}
                </div>
                <div className="w-20 shrink-0">
                  <input aria-label={`Quantity for line ${i + 1}`} type="number" min="1" step="1" inputMode="numeric" value={line.qty} onChange={(e) => setLine(i, { qty: e.target.value })} className="input tabular h-12" />
                </div>
                <button type="button" onClick={() => change({ lines: form.lines.filter((_, j) => j !== i) }, 'items')} disabled={form.lines.length === 1} className="icon-btn icon-btn-danger h-12" aria-label={`Remove line ${i + 1}`}>
                  <Trash2 size={16} />
                </button>
              </div>
            );
          })}
          {errors.items && <FieldError id="order-items-error">{errors.items}</FieldError>}
          <button type="button" onClick={() => change({ lines: [...form.lines, { productId: '', qty: 1 }] }, 'items')} className="btn btn-quiet -ml-2.5">
            <Plus size={16} aria-hidden="true" /> Add item
          </button>
        </div>
      </fieldset>

      <div className="border-t-2 border-ink pt-3">
        <p className="flex items-baseline justify-between gap-4">
          Estimated total
          <span className="figure text-2xl">{money(form.lines.reduce((sum, l) => sum + priceOf(l), 0))}</span>
        </p>
        <p className="mt-1 text-xs text-muted">Prices and stock are confirmed by the server when the order is saved.</p>
      </div>

      {errors.form && <Notice tone="error">{errors.form}</Notice>}

      <div className="form-actions">
        <button type="button" onClick={onClose} className="btn btn-secondary">
          Cancel
        </button>
        <button type="submit" className="btn btn-primary">
          Create order
        </button>
      </div>
    </form>
  );
};

export default OrderForm;
