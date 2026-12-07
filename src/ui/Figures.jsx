import { TrendingUp, TrendingDown } from 'lucide-react';

/** A screen's key figures on one ruled line. */
export const Figures = (props) => <dl className="figures" {...props} />;

export const Figure = ({ label, value, meta }) => (
  <div>
    <dt className="text-sm text-muted">{label}</dt>
    <dd>
      <span className="figure mt-1 block truncate text-2xl lg:text-3xl">{value}</span>
      <span className="mt-1 block text-xs text-muted">{meta}</span>
    </dd>
  </div>
);

/** A percentage needs something to compare with; when the previous period was empty it says so. */
export const Growth = ({ value, previous }) => {
  if (!previous) return 'None in the 30 days before';
  const n = Number(value) || 0;
  const Icon = n > 0 ? TrendingUp : TrendingDown;
  return (
    <span className="inline-flex flex-wrap items-center gap-x-1.5">
      <span className={`inline-flex items-center gap-1 font-semibold ${n > 0 ? 'text-success' : n < 0 ? 'text-error' : ''}`}>
        {n !== 0 && <Icon size={13} aria-hidden="true" />}
        {n > 0 ? '+' : ''}
        {n}%
      </span>
      on the previous 30 days
    </span>
  );
};
