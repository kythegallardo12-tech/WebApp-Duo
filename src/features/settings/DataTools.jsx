import { useState } from 'react';
import Dialog from '../../ui/Dialog';
import Section from './Section';
import { api } from '../../api/client';
import useStore from '../../store/useStore';

const LEGACY_KEYS = ['stockflow-storage', 'webapp-duo-workspace-v1'];
const importedFlag = (key) => `stockflow-legacy-imported:${key}`;

function readLegacy() {
  const found = [];
  for (const key of LEGACY_KEYS) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) continue;
      const parsed = JSON.parse(raw);
      const root = parsed?.state ?? parsed?.data ?? parsed?.workspace ?? parsed;
      const products = Array.isArray(root?.products) ? root.products.length : 0;
      const orders = Array.isArray(root?.orders) ? root.orders.length : 0;
      if (products || orders) found.push({ key, raw, products, orders, imported: localStorage.getItem(importedFlag(key)) === '1' });
    } catch {
      /* unreadable entries are ignored */
    }
  }
  return found;
}

const refreshAll = () => {
  const s = useStore.getState();
  for (const load of [s.loadProducts, s.loadOrders, s.loadCategories, s.loadSettings]) load().catch(() => {});
  useStore.setState((st) => ({ dataVersion: st.dataVersion + 1 }));
};

/** Explicit import of data saved by the old browser-only version, and a development-only reset. */
const DataTools = ({ canImport, canReset }) => {
  const addToast = useStore((s) => s.addToast);
  const [legacy, setLegacy] = useState(readLegacy);
  const [busy, setBusy] = useState(null);
  const [resetOpen, setResetOpen] = useState(false);

  const markImported = (key) => {
    localStorage.setItem(importedFlag(key), '1');
    setLegacy(readLegacy());
  };

  const runImport = async (entry) => {
    setBusy(entry.key);
    try {
      const { counts } = await api.importLegacy(entry.key, entry.raw);
      markImported(entry.key); // the local copy stays until the user removes it
      refreshAll();
      addToast({ type: 'success', title: 'Browser data imported', message: `${counts.products} products and ${counts.orders} orders added (${counts.skippedProducts + counts.skippedOrders} already existed).` });
    } catch (err) {
      if (err.code === 'ALREADY_IMPORTED') markImported(entry.key);
      addToast({ type: 'error', title: 'Import failed', message: err.message });
    } finally {
      setBusy(null);
    }
  };

  const removeLocal = (entry) => {
    localStorage.removeItem(entry.key);
    localStorage.removeItem(importedFlag(entry.key));
    setLegacy(readLegacy());
  };

  const runReset = async () => {
    setResetOpen(false);
    setBusy('reset');
    try {
      const { counts } = await api.devReset();
      refreshAll();
      addToast({ type: 'success', title: 'Sample data restored', message: `${counts.products} products and ${counts.orders} orders loaded.` });
    } catch (err) {
      addToast({ type: 'error', title: 'Reset failed', message: err.message });
    } finally {
      setBusy(null);
    }
  };

  return (
    <Section id="settings-data" title="Data tools" description="Nothing here runs automatically.">
      <div className="ledger">
        {canImport && (
          <div className="py-5">
            <h3 className="text-lg">Import data saved in this browser</h3>
            {legacy.length === 0 && <p className="mt-1 text-sm text-muted">No data from the earlier browser-only version was found in this browser.</p>}
            {legacy.map((entry) => (
              <div key={entry.key} className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3">
                <div>
                  <p className="font-mono text-sm">{entry.key}</p>
                  <p className="text-xs text-muted">
                    {entry.products} products, {entry.orders} orders{entry.imported ? ', already imported' : ''}
                  </p>
                </div>
                {entry.imported ? (
                  <button type="button" onClick={() => removeLocal(entry)} className="btn btn-secondary">
                    Remove local copy
                  </button>
                ) : (
                  <button type="button" onClick={() => runImport(entry)} disabled={!!busy} aria-busy={busy === entry.key} className="btn btn-primary">
                    {busy === entry.key ? 'Importing…' : 'Import to database'}
                  </button>
                )}
              </div>
            ))}
            <p className="mt-3 max-w-prose text-xs text-muted">
              Products are matched by SKU and orders by their old id, so nothing is duplicated. Imported stock is the opening balance; imported orders do not deduct stock again. The local copy stays until you remove it.
            </p>
          </div>
        )}
        {canReset && (
          <div className="flex flex-wrap items-center justify-between gap-4 py-5">
            <div className="max-w-prose">
              <h3 className="flex flex-wrap items-center gap-2 text-lg">
                Reset to sample data <span className="tag tag-warning font-sans">Development only</span>
              </h3>
              <p className="mt-1 text-sm text-muted">Deletes all products, orders and stock history, then loads the sample catalog. User accounts are kept.</p>
            </div>
            <button type="button" onClick={() => setResetOpen(true)} disabled={!!busy} className="btn btn-secondary text-error">
              {busy === 'reset' ? 'Resetting…' : 'Reset workspace data'}
            </button>
          </div>
        )}
      </div>

      <Dialog
        isOpen={resetOpen}
        onClose={() => setResetOpen(false)}
        title="Reset all business data?"
        footer={
          <>
            <button type="button" onClick={() => setResetOpen(false)} className="btn btn-secondary" data-autofocus>
              Keep data
            </button>
            <button type="button" onClick={runReset} className="btn btn-danger">
              Reset
            </button>
          </>
        }
      >
        <p>Every product, order and stock movement will be deleted and replaced with sample data. This cannot be undone.</p>
      </Dialog>
    </Section>
  );
};

export default DataTools;
