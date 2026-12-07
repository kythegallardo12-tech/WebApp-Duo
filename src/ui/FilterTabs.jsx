/** items: [key, label, count, testId?] */
const FilterTabs = ({ label, items, value, onChange }) => (
  <div className="tabs" role="group" aria-label={label}>
    {items.map(([key, text, n, testId]) => (
      <button key={key} type="button" onClick={() => onChange(key)} aria-pressed={value === key}>
        {text}
        <span className="count" data-testid={testId}>
          {n}
        </span>
      </button>
    ))}
  </div>
);

export default FilterTabs;
