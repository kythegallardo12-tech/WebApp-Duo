import { AlertCircle } from 'lucide-react';

export const FieldError = ({ id, children }) => (
  <p id={id} className="field-error">
    <AlertCircle size={14} aria-hidden="true" />
    {children}
  </p>
);

/** Label, control, hint and error. `children` receives the props that tie the control to them. */
export const Field = ({ id, label, hint, error, children }) => {
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  return (
    <div>
      <label htmlFor={id} className="field-label">
        {label}
      </label>
      {children({ id, className: 'input', 'aria-invalid': error ? true : undefined, 'aria-describedby': describedBy })}
      {error ? (
        <FieldError id={describedBy}>{error}</FieldError>
      ) : (
        hint && (
          <p id={describedBy} className="field-hint">
            {hint}
          </p>
        )
      )}
    </div>
  );
};
