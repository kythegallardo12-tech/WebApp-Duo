/** Native radios, so arrow keys work. options: [value, label, Icon?] */
const RadioSegments = ({ name, label, options, value, onChange, className = '' }) => (
  <div className={`segmented ${className}`} role="radiogroup" aria-label={label}>
    {options.map(([v, text, Icon]) => (
      <label key={v}>
        <input type="radio" name={name} value={v} checked={value === v} onChange={() => onChange(v)} />
        {Icon && <Icon size={16} aria-hidden="true" />}
        {text}
      </label>
    ))}
  </div>
);

export default RadioSegments;
