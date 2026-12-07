import { useState, useEffect, useMemo, useCallback } from 'react';
import { Plus, Search, LayoutGrid, List, Download, ChevronLeft, ChevronRight } from 'lucide-react';
import PageHead from '../../shell/PageHead';
import Dialog from '../../ui/Dialog';
import EmptyState from '../../ui/EmptyState';
import Loading from '../../ui/Loading';
import { ProductPhoto } from '../../ui/ProductPhoto';
import ProductForm from './ProductForm';
import ProductTable from './ProductTable';
import ShelfTag from './ShelfTag';
import StockTag from './StockTag';
import { useSmartLoader } from '../../hooks/useSmartLoader';
import { useCurrency } from '../../hooks/useCurrency';
import { api } from '../../api/client';
import useStore from '../../store/useStore';
import useAuth from '../../store/useAuth';
import { count } from '../../lib/format';
import { isUnsaved } from '../../lib/stock';

const PAGE_SIZE = 12;
const NO_FILTERS = { search: '', category: 'all', status: 'all' };

/**
 * The catalog. Search, filters, sorting and pagination run on the server; CSV export uses the same
 * filters. Changes show at once, marked "Saving…" until the API confirms them.
 */
const ProductsPage = () => {
  const { money } = useCurrency();
  const storeProducts = useStore((s) => s.products);
  const categories = useStore((s) => s.categories);
  const pending = useStore((s) => s.pending);
  const dataVersion = useStore((s) => s.dataVersion);
  const viewMode = useStore((s) => s.productView);
  const setViewMode = useStore((s) => s.setProductView);
  const createProduct = useStore((s) => s.createProduct);
  const updateProduct = useStore((s) => s.updateProduct);
  const deleteProduct = useStore((s) => s.deleteProduct);
  const can = useAuth((s) => s.can);

  const [searchInput, setSearchInput] = useState('');
  const [filters, setFilters] = useState(NO_FILTERS);
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);

  // sheet: { mode: 'create' | 'edit', product?, initial?, errors? }
  const [sheet, setSheet] = useState(null);
  const [viewing, setViewing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const filterBy = (patch) => {
    setFilters((f) => ({ ...f, ...patch }));
    setPage(1);
  };

  useEffect(() => {
    if (searchInput.trim() === filters.search) return undefined;
    const t = setTimeout(() => filterBy({ search: searchInput.trim() }), 300);
    return () => clearTimeout(t);
  }, [searchInput, filters.search]);

  const query = useMemo(() => ({ q: filters.search || undefined, category: filters.category, status: filters.status, sort }), [filters, sort]);
  const fetchPage = useCallback((onProgress, signal) => api.listProducts({ ...query, page, limit: PAGE_SIZE }, { signal }), [query, page]);
  const loader = useSmartLoader(fetchPage, [query, page, dataVersion]);
  const { data, refreshing } = loader;

  // Overlay optimistic local state (edits, deletions, new items) on the server page.
  const items = useMemo(() => {
    if (!data) return [];
    const local = new Map(storeProducts.map((p) => [p.id, p]));
    const rows = data.items
      .filter((p) => local.has(p.id) || !pending[p.id])
      .map((p) => (pending[p.id] && local.has(p.id) ? { ...p, ...local.get(p.id), sales: p.sales } : p));
    return [...(page === 1 ? storeProducts.filter(isUnsaved) : []), ...rows];
  }, [data, storeProducts, pending, page]);

  const total = data?.total ?? 0;
  const pages = data?.pages ?? 1;
  const filtered = filters.search || filters.category !== 'all' || filters.status !== 'all';
  const categoryName = (id) => categories.find((c) => c.id === id)?.name || 'Uncategorized';

  const save = async (payload, rawForm) => {
    const current = sheet;
    setSheet(null); // optimistic: close at once, the item shows "Saving…"
    const result = current.mode === 'edit' ? await updateProduct(current.product.id, payload, current.product) : await createProduct(payload);
    if (!result.ok && ['validation', 'conflict'].includes(result.error?.kind)) {
      // Re-open the form with what the user typed and the server's field errors.
      const fresh = current.mode === 'edit' ? useStore.getState().products.find((p) => p.id === current.product.id) : null;
      const stale = result.error.code === 'STALE_VERSION';
      const errors = stale ? { name: 'Someone else changed this product. Their version is shown; make your edit again.' } : result.error.details?.fields || {};
      setSheet({ ...current, product: fresh || current.product, initial: stale ? undefined : rawForm, errors });
    }
  };

  const confirmDelete = () => {
    setDeleting(null);
    deleteProduct(deleting.id, deleting);
  };

  const clearFilters = () => {
    setSearchInput('');
    filterBy(NO_FILTERS);
  };

  const edit = (product) => {
    setViewing(null);
    setSheet({ mode: 'edit', product });
  };
  const onEdit = can('catalog:write') ? edit : undefined;
  const onDelete = can('catalog:delete') ? setDeleting : undefined;

  const addButton = onEdit && (
    <button type="button" onClick={() => setSheet({ mode: 'create' })} className="btn btn-primary max-sm:flex-1">
      <Plus size={18} aria-hidden="true" /> Add product
    </button>
  );

  return (
    <>
      <PageHead
        title="Products"
        actions={
          <>
            <a href={api.exportCsvUrl(query)} download className="btn btn-secondary max-sm:flex-1" data-testid="export-csv">
              <Download size={16} aria-hidden="true" /> Export CSV
            </a>
            {addButton}
          </>
        }
      >
        {data && `${count(total, 'product')}${filtered ? ' match' : ''}${refreshing ? ', updating…' : ''}`}
      </PageHead>

      <div className="mb-6 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
        <div className="search col-span-2 sm:w-72">
          <Search size={16} aria-hidden="true" />
          <input type="search" aria-label="Search products" placeholder="Name, SKU or keyword" value={searchInput} onChange={(e) => setSearchInput(e.target.value)} className="input" />
        </div>
        <select aria-label="Filter by category" value={filters.category} onChange={(e) => filterBy({ category: e.target.value })} className="input sm:w-44">
          <option value="all">All categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <select aria-label="Filter by stock status" value={filters.status} onChange={(e) => filterBy({ status: e.target.value })} className="input sm:w-40">
          <option value="all">Any stock status</option>
          <option value="active">In stock</option>
          <option value="low_stock">Low stock</option>
          <option value="out_of_stock">Out of stock</option>
        </select>
        <select
          aria-label="Sort products"
          value={sort}
          onChange={(e) => {
            setSort(e.target.value);
            setPage(1);
          }}
          className="input sm:w-44"
        >
          <option value="newest">Newest first</option>
          <option value="name">Name A–Z</option>
          <option value="-name">Name Z–A</option>
          <option value="price">Price: low to high</option>
          <option value="-price">Price: high to low</option>
          <option value="stock">Stock: low to high</option>
          <option value="-stock">Stock: high to low</option>
          <option value="sku">SKU</option>
        </select>
        <div className="segmented justify-self-end sm:ml-auto" role="group" aria-label="Layout">
          <button type="button" onClick={() => setViewMode('grid')} aria-pressed={viewMode === 'grid'} aria-label="Grid layout" title="Grid">
            <LayoutGrid size={16} />
          </button>
          <button type="button" onClick={() => setViewMode('list')} aria-pressed={viewMode === 'list'} aria-label="Table layout" title="Table">
            <List size={16} />
          </button>
        </div>
      </div>

      <Loading loader={loader} skeleton={viewMode === 'grid' ? 'tags' : 'rows'} message="Loading the product catalog…">
        {items.length === 0 ? (
          filtered ? (
            <EmptyState
              title="No matching products"
              action={
                <button type="button" onClick={clearFilters} className="btn btn-secondary">
                  Clear filters
                </button>
              }
            >
              Try a different search, or clear the filters to see the whole catalog.
            </EmptyState>
          ) : (
            <EmptyState title="No products yet" action={addButton}>
              Add your first product to start tracking stock and taking orders.
            </EmptyState>
          )
        ) : viewMode === 'grid' ? (
          <div className="tag-grid">
            {items.map((p) => (
              <ShelfTag key={p.id} product={p} pending={!!pending[p.id]} onView={setViewing} onEdit={onEdit} onDelete={onDelete} />
            ))}
          </div>
        ) : (
          <ProductTable items={items} pending={pending} categoryName={categoryName} onView={setViewing} onEdit={onEdit} onDelete={onDelete} />
        )}

        {pages > 1 && (
          <nav className="mt-8 flex items-center justify-between gap-3" aria-label="Pagination">
            <p className="tabular text-sm text-muted">
              Page {page} of {pages}
            </p>
            <div className="flex gap-2">
              <button type="button" onClick={() => setPage(page - 1)} disabled={page <= 1} className="btn btn-secondary" aria-label="Previous page">
                <ChevronLeft size={16} aria-hidden="true" /> Previous
              </button>
              <button type="button" onClick={() => setPage(page + 1)} disabled={page >= pages} className="btn btn-secondary" aria-label="Next page">
                Next <ChevronRight size={16} aria-hidden="true" />
              </button>
            </div>
          </nav>
        )}
      </Loading>

      <Dialog isOpen={!!sheet} onClose={() => setSheet(null)} title={sheet?.mode === 'edit' ? 'Edit product' : 'New product'} variant="sheet">
        {sheet && (
          <ProductForm
            key={`${sheet.mode}-${sheet.product?.id || 'new'}-${sheet.product?.version || 0}-${JSON.stringify(sheet.errors || {})}`}
            product={sheet.product}
            initial={sheet.initial}
            fieldErrors={sheet.errors}
            onSave={save}
            onClose={() => setSheet(null)}
          />
        )}
      </Dialog>

      <Dialog
        isOpen={!!viewing}
        onClose={() => setViewing(null)}
        title={viewing?.name ?? 'Product'}
        variant="sheet"
        footer={
          onEdit &&
          viewing &&
          !isUnsaved(viewing) && (
            <button type="button" onClick={() => edit(viewing)} className="btn btn-primary">
              Edit product
            </button>
          )
        }
      >
        {viewing && (
          <>
            <div className="shelf-tag-photo rounded-sm">
              <ProductPhoto product={viewing} iconSize={40} />
            </div>
            <p className="mt-5 flex flex-wrap items-center gap-3 text-sm text-muted">
              <span className="font-mono">{viewing.sku}</span>
              {categoryName(viewing.category)}
              <StockTag status={viewing.status} />
            </p>
            <p className="mt-3">{viewing.description || 'No description yet.'}</p>
            <dl className="ledger mt-8">
              {[
                ['Price', money(viewing.price)],
                ['Unit cost', money(viewing.cost)],
                ['In stock', count(viewing.stock, 'unit')],
                ['Ordered', count(viewing.sales ?? 0, 'unit')],
              ].map(([label, value]) => (
                <div key={label} className="flex items-baseline justify-between gap-4 py-2.5">
                  <dt className="text-sm text-muted">{label}</dt>
                  <dd className="figure text-xl">{value}</dd>
                </div>
              ))}
            </dl>
          </>
        )}
      </Dialog>

      <Dialog
        isOpen={!!deleting}
        onClose={() => setDeleting(null)}
        title={`Delete “${deleting?.name ?? ''}”?`}
        footer={
          <>
            <button type="button" onClick={() => setDeleting(null)} className="btn btn-secondary" data-autofocus>
              Cancel
            </button>
            <button type="button" onClick={confirmDelete} className="btn btn-danger">
              Delete product
            </button>
          </>
        }
      >
        <p>The product leaves the catalog and can no longer be ordered. Existing orders keep their item names, SKUs and prices.</p>
      </Dialog>
    </>
  );
};

export default ProductsPage;
