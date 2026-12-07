import { useState, useCallback } from 'react';
import { Field } from '../../ui/Field';
import Loading from '../../ui/Loading';
import Notice from '../../ui/Notice';
import Section from './Section';
import { useSmartLoader } from '../../hooks/useSmartLoader';
import useStore from '../../store/useStore';

const BusinessSettings = ({ canEdit }) => {
  const settings = useStore((s) => s.settings);
  const loadSettings = useStore((s) => s.loadSettings);
  const saveSettings = useStore((s) => s.saveSettings);
  const fetchSettings = useCallback(() => loadSettings(), [loadSettings]);
  const loader = useSmartLoader(fetchSettings, []);
  const [draft, setDraft] = useState(null); // { version, values }
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});
  // Edits are kept per settings version; a newer server version resets the form.
  const form = settings
    ? draft?.version === settings.version
      ? draft.values
      : { businessName: settings.businessName, currency: settings.currency, defaultMinStock: settings.defaultMinStock, lowStockAlerts: settings.lowStockAlerts }
    : null;
  const change = (patch) => {
    setDraft({ version: settings.version, values: { ...form, ...patch } });
    setErrors({});
  };

  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!form.businessName.trim()) errs.businessName = 'Business name is required.';
    if (!/^[A-Za-z]{3}$/.test(form.currency)) errs.currency = 'Use a 3-letter code like USD.';
    if (!Number.isInteger(Number(form.defaultMinStock)) || Number(form.defaultMinStock) < 0) errs.defaultMinStock = 'Use a whole number of 0 or more.';
    setErrors(errs);
    const first = Object.keys(errs)[0];
    if (first) return document.getElementById(`biz-${first}`)?.focus();
    setSaving(true);
    const res = await saveSettings({ ...form, businessName: form.businessName.trim(), defaultMinStock: Number(form.defaultMinStock) });
    setSaving(false);
    if (!res.ok) setErrors({ form: res.error?.code === 'STALE_VERSION' ? 'Someone else saved settings first. Their values are now shown.' : res.error?.message });
  };

  return (
    <Section id="settings-business" title="Business" description={canEdit ? 'Shared by everyone in this workspace.' : 'Only admins can change these.'}>
      <Loading loader={settings ? { ...loader, loadingState: 'done' } : loader}>
        {form && (
          <form onSubmit={submit} className="panel space-y-6 p-5 sm:p-6" noValidate aria-busy={saving}>
            <fieldset disabled={!canEdit || saving} className="grid gap-x-4 gap-y-6 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Field id="biz-businessName" label="Business name" error={errors.businessName}>
                  {(field) => <input {...field} value={form.businessName} onChange={(e) => change({ businessName: e.target.value })} maxLength={80} autoComplete="organization" />}
                </Field>
              </div>
              <Field id="biz-currency" label="Currency code" error={errors.currency} hint="Changes how amounts are labelled. Existing amounts are not converted.">
                {(field) => <input {...field} value={form.currency} onChange={(e) => change({ currency: e.target.value.toUpperCase() })} maxLength={3} spellCheck={false} />}
              </Field>
              <Field id="biz-defaultMinStock" label="Default low-stock threshold" error={errors.defaultMinStock} hint="Used for new products.">
                {(field) => <input {...field} type="number" min="0" step="1" inputMode="numeric" value={form.defaultMinStock} onChange={(e) => change({ defaultMinStock: e.target.value })} />}
              </Field>
              <label className="check-row sm:col-span-2">
                <input type="checkbox" className="checkbox" checked={form.lowStockAlerts} onChange={(e) => change({ lowStockAlerts: e.target.checked })} />
                Show low-stock alerts on the inventory page
              </label>
            </fieldset>
            {errors.form && <Notice tone="error">{errors.form}</Notice>}
            {canEdit && (
              <div className="form-actions">
                <button type="submit" disabled={saving} aria-busy={saving} className="btn btn-primary">
                  {saving ? 'Saving…' : 'Save settings'}
                </button>
              </div>
            )}
          </form>
        )}
      </Loading>
    </Section>
  );
};

export default BusinessSettings;
