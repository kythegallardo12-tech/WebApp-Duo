import { useState } from 'react';
import Dialog from '../../ui/Dialog';
import { Field } from '../../ui/Field';
import RadioSegments from '../../ui/RadioSegments';
import useStore from '../../store/useStore';

const AdjustForm = ({ product, onClose }) => {
  const adjustStock = useStore((s) => s.adjustStock);
  const [form, setForm] = useState({ amount: 50, direction: 'add', reason: 'Restock delivery' });
  const [errors, setErrors] = useState({});

  const submit = async (e) => {
    e.preventDefault();
    const amount = Number(form.amount);
    const delta = form.direction === 'remove' ? -amount : amount;
    const errs = {};
    if (!Number.isInteger(amount) || amount <= 0) errs.amount = 'Enter a whole number greater than 0.';
    else if (product.stock + delta < 0) errs.amount = `Only ${product.stock} units are in stock.`;
    if (!form.reason.trim()) errs.reason = 'Add a reason so the change can be traced later.';
    setErrors(errs);
    const first = Object.keys(errs)[0];
    if (first) return document.getElementById(`adj-${first}`)?.focus();
    onClose();
    const res = await adjustStock(product.id, delta, form.reason.trim());
    if (res.ok) useStore.getState().addToast({ type: 'success', title: 'Stock saved', message: `${product.name}: now ${res.product.stock} units.` });
  };

  return (
    <form onSubmit={submit} className="space-y-6" noValidate>
      <RadioSegments
        name="adj-direction"
        label="Direction"
        className="w-full"
        options={[
          ['add', 'Add stock'],
          ['remove', 'Remove stock'],
        ]}
        value={form.direction}
        onChange={(direction) => setForm({ ...form, direction })}
      />
      <Field id="adj-amount" label="Units" error={errors.amount}>
        {(field) => <input {...field} type="number" min="1" step="1" inputMode="numeric" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} data-autofocus />}
      </Field>
      <Field id="adj-reason" label="Reason" error={errors.reason}>
        {(field) => <input {...field} type="text" maxLength={200} placeholder="e.g. Supplier delivery, damaged goods, stock count" value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} />}
      </Field>
      <div className="form-actions">
        <button type="button" onClick={onClose} className="btn btn-secondary">
          Cancel
        </button>
        <button type="submit" className="btn btn-primary">
          Save adjustment
        </button>
      </div>
    </form>
  );
};

/** Change a product's stock with a reason. Used on Inventory and Today. */
const AdjustDialog = ({ product, onClose }) => (
  <Dialog isOpen={!!product} onClose={onClose} title="Adjust stock" description={product && `${product.name}, ${product.stock} in stock`} width="30rem">
    {product && <AdjustForm product={product} onClose={onClose} />}
  </Dialog>
);

export default AdjustDialog;
