import { useCurrency } from '../../hooks/useCurrency';

/**
 * Monthly revenue as bars on a common baseline. The latest month is in the accent colour; empty
 * months show only the baseline. Screen readers get the table.
 */
const RevenueBars = ({ data }) => {
  const { money, compactMoney } = useCurrency();
  const max = Math.max(1, ...data.map((d) => d.revenue));

  return (
    <figure>
      <div className="flex h-72 items-stretch" aria-hidden="true">
        {data.map((d, i) => {
          const latest = i === data.length - 1;
          return (
            <div key={`${d.year}-${d.month}`} className="flex min-w-0 flex-1 flex-col" title={`${d.month} ${d.year}: ${money(d.revenue)}, ${d.orders} ${d.orders === 1 ? 'order' : 'orders'}`}>
              <div className="relative flex-1 border-b-2 border-ink">
                <div className="absolute inset-x-1 top-8 bottom-0 flex items-end sm:inset-x-3">
                  {d.revenue > 0 && (
                    <div className={`relative w-full ${latest ? 'bg-chart-latest' : 'bg-chart'}`} style={{ height: `${Math.max(2, (d.revenue / max) * 100)}%` }}>
                      <span className="figure absolute bottom-full left-1/2 -translate-x-1/2 pb-1 text-base whitespace-nowrap sm:text-lg">{compactMoney(d.revenue)}</span>
                    </div>
                  )}
                </div>
              </div>
              <span className={`pt-2 text-center text-sm ${latest ? 'font-semibold' : 'text-muted'}`}>{d.month}</span>
            </div>
          );
        })}
      </div>
      <table className="sr-only">
        <caption>Revenue by month</caption>
        <tbody>
          {data.map((d) => (
            <tr key={`${d.year}-${d.month}`}>
              <th scope="row">
                {d.month} {d.year}
              </th>
              <td>{money(d.revenue)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
};

export default RevenueBars;
