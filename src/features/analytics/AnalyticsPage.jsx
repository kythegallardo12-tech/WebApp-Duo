import { useCallback } from 'react';
import PageHead from '../../shell/PageHead';
import { Figure, Figures } from '../../ui/Figures';
import Loading from '../../ui/Loading';
import { ProductThumb } from '../../ui/ProductPhoto';
import RevenueBars from './RevenueBars';
import { useSmartLoader } from '../../hooks/useSmartLoader';
import { useCurrency } from '../../hooks/useCurrency';
import { api } from '../../api/client';
import useStore from '../../store/useStore';
import { count } from '../../lib/format';

/** Every value comes from /api/dashboard (MongoDB aggregations). */
const AnalyticsPage = () => {
  const { money } = useCurrency();
  const dataVersion = useStore((s) => s.dataVersion);
  const products = useStore((s) => s.products);
  const fetchAnalytics = useCallback((onProgress, signal) => api.dashboard({ signal }), []);
  const loader = useSmartLoader(fetchAnalytics, [dataVersion]);
  const { data } = loader;

  const best = data?.revenueByMonth.reduce((top, d) => (d.revenue > (top?.revenue ?? 0) ? d : top), null);
  const maxSales = Math.max(1, ...(data?.topProducts || []).map((p) => p.sales));

  return (
    <>
      <PageHead title="Analytics">Revenue, margin and what sells. Cancelled orders are left out.</PageHead>

      <Loading loader={loader} skeleton="figures" message="Calculating analytics…">
        {data && (
          <>
            <section aria-labelledby="an-revenue">
              <h2 id="an-revenue" className="mb-4 text-2xl">
                Revenue by month
              </h2>
              <RevenueBars data={data.revenueByMonth} />
            </section>

            <div className="mt-12">
              <Figures>
                <Figure label="Best month" value={best ? best.month : 'None yet'} meta={best ? money(best.revenue) : 'No sales yet'} />
                <Figure label="Average order value" value={money(data.totals.averageOrderValue)} meta={`Across ${count(data.totals.orders, 'order')}`} />
                <Figure label="Gross margin" value={`${data.totals.grossMargin}%`} meta="From unit cost at time of order" />
                <Figure label="Stock at retail" value={money(data.inventory.retailValue)} meta={`${count(data.inventory.units, 'unit')} on hand`} />
              </Figures>
            </div>

            <div className="mt-14 grid gap-x-16 gap-y-12 lg:grid-cols-12">
              <section aria-labelledby="an-top" className="min-w-0 lg:col-span-7">
                <h2 id="an-top" className="mb-4 text-2xl">
                  Top sellers
                </h2>
                <ol className="ledger">
                  {data.topProducts.map((p) => (
                    <li key={p.name} className="flex items-center gap-4 py-3">
                      <ProductThumb product={products.find((x) => x.name === p.name)} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium">{p.name}</p>
                        <div className="meter mt-1.5" aria-hidden="true">
                          <span style={{ width: `${(p.sales / maxSales) * 100}%` }} />
                        </div>
                      </div>
                      <p className="w-20 text-right text-xs text-muted">
                        <span className="figure block text-xl text-ink">{p.sales.toLocaleString()}</span> {p.sales === 1 ? 'unit' : 'units'}
                      </p>
                    </li>
                  ))}
                  {data.topProducts.length === 0 && <li className="py-6 text-muted">No orders yet.</li>}
                </ol>
              </section>

              <section aria-labelledby="an-mix" className="min-w-0 lg:col-span-5">
                <h2 id="an-mix" className="mb-4 text-2xl">
                  Revenue by category
                </h2>
                <ul className="ledger">
                  {data.categoryMix.slice(0, 6).map((cat) => (
                    <li key={cat.name} className="py-3">
                      <p className="flex items-baseline justify-between gap-4">
                        <span className="truncate">{cat.name}</span>
                        <span className="whitespace-nowrap">
                          <span className="tabular mr-3 text-sm text-muted">{money(cat.revenue)}</span>
                          <span className="figure text-xl">{cat.share}%</span>
                        </span>
                      </p>
                      <div className="meter mt-1.5" aria-hidden="true">
                        <span style={{ width: `${cat.share}%` }} />
                      </div>
                    </li>
                  ))}
                  {data.categoryMix.length === 0 && <li className="py-6 text-muted">No sales yet.</li>}
                </ul>
              </section>
            </div>
          </>
        )}
      </Loading>
    </>
  );
};

export default AnalyticsPage;
