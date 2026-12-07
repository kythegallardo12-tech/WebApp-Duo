import { useState } from 'react';
import { Lock } from 'lucide-react';
import { Field } from '../../ui/Field';
import useStore from '../../store/useStore';
import { useCurrency } from '../../hooks/useCurrency';

const ProductForm = ({ product, initial, fieldErrors = {}, onSave, onClose }) => {
  const { symbol } = useCurrency();
  const categories = useStore((s) => s.categories);
  const settings = useStore((s) => s.settings);
  const isEdit = !!product;
  const from = (key, fallback = '') => initial?.[key] ?? product?.[key] ?? fallback;
  const [form, setForm] = useState(() => ({
    name: from('name'),
    category: from('category', categories[0]?.id ?? ''),
    price: from('price'),
    cost: from('cost'),
    stock: from('stock'),
    minStock: from('minStock', settings?.defaultMinStock ?? 15),
    sku: from('sku', `SKU-${Math.floor(1000 + Math.random() * 9000)}`),
    image: from('image'),
    description: from('description'),
  }));
  const [errors, setErrors] = useState(fieldErrors);

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Name is required.';
    if (!form.sku.trim()) e.sku = 'SKU is required.';
    if (!(form.category || categories[0]?.id)) e.category = 'Choose a category.';
    const price = Number(form.price);
    if (form.price === '' || !Number.isFinite(price) || price < 0) e.price = 'Enter a price of 0 or more.';
    else if (Math.round(price * 100) !== Number((price * 100).toFixed(6))) e.price = 'Use at most two decimals.';
    if (form.cost !== '' && (!Number.isFinite(Number(form.cost)) || Number(form.cost) < 0)) e.cost = 'Enter a cost of 0 or more.';
    if (!isEdit && form.stock !== '' && (!Number.isInteger(Number(form.stock)) || Number(form.stock) < 0)) e.stock = 'Stock must be a whole number of 0 or more.';
    if (form.minStock !== '' && (!Number.isInteger(Number(form.minStock)) || Number(form.minStock) < 0)) e.minStock = 'Use a whole number of 0 or more.';
    if (form.image && !/^https?:\/\/\S+$/i.test(form.image.trim())) e.image = 'Use a full http(s) image URL, or leave empty.';
    setErrors(e);
    const first = Object.keys(e)[0];
    if (first) document.getElementById(first)?.focus();
    return !first;
  };

  const submit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    const payload = {
      name: form.name.trim(),
      sku: form.sku.trim(),
      category: form.category || categories[0]?.id,
      price: Number(form.price),
      cost: form.cost === '' ? 0 : Number(form.cost),
      minStock: form.minStock === '' ? undefined : Number(form.minStock),
      image: form.image.trim(),
      description: form.description,
    };
    if (!isEdit) payload.stock = form.stock === '' ? 0 : Number(form.stock);
    onSave(payload, form);
  };

  const bind = (id) => ({
    value: form[id],
    onChange: (e) => {
      setForm((prev) => ({ ...prev, [id]: e.target.value }));
      setErrors((prev) => ({ ...prev, [id]: undefined }));
    },
  });
  const money = { type: 'number', step: '0.01', min: '0', inputMode: 'decimal', placeholder: '0.00' };
  const whole = { type: 'number', step: '1', min: '0', inputMode: 'numeric', placeholder: '0' };
  const text = (id, label, props, hint) => (
    <Field id={id} label={label} error={errors[id]} hint={hint}>
      {(field) => <input {...field} {...bind(id)} {...props} />}
    </Field>
  );

  return (
    <form onSubmit={submit} className="space-y-6" noValidate>
      {text('name', 'Name', { type: 'text', placeholder: 'e.g. Ergonomic keyboard', 'data-autofocus': true })}

      <div className="grid gap-x-4 gap-y-6 sm:grid-cols-2">
        <Field id="category" label="Category" error={errors.category}>
          {(field) => (
            <select {...field} {...bind('category')} value={form.category || categories[0]?.id || ''}>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          )}
        </Field>
        {text('sku', 'SKU', { type: 'text', className: 'input font-mono', autoCapitalize: 'characters', spellCheck: false }, 'Saved in upper case. Must be unique.')}
        {text('price', `Price (${symbol})`, money)}
        {text('cost', `Unit cost (${symbol})`, money)}
        {isEdit ? (
          <div>
            <p className="field-label">Stock</p>
            <p className="input input-static flex items-center gap-2">
              <Lock size={14} aria-hidden="true" /> {product.stock} units
            </p>
            <p className="field-hint">Change stock on the Inventory screen so every change is recorded.</p>
          </div>
        ) : (
          text('stock', 'Opening stock', whole)
        )}
        {text('minStock', 'Low-stock threshold', whole)}
      </div>

      {text('image', 'Image URL (optional)', { type: 'url', placeholder: 'https://…' })}
      <Field id="description" label="Description (optional)" error={errors.description}>
        {(field) => <textarea {...field} {...bind('description')} rows={3} placeholder="Materials, sizes, warranty…" />}
      </Field>

      <div className="form-actions">
        <button type="button" onClick={onClose} className="btn btn-secondary">
          Cancel
        </button>
        <button type="submit" className="btn btn-primary">
          {isEdit ? 'Save changes' : 'Save product'}
        </button>
      </div>
    </form>
  );
};

export default ProductForm;
