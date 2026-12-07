import { useState } from 'react';

/** Values, per-field errors and focus for an auth form. Field ids are `${prefix}-${name}`. */
export function useAuthForm(prefix, initial) {
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState({});
  const bind = (name) => ({
    id: `${prefix}-${name}`,
    name,
    value: values[name],
    onChange: (e) => {
      const value = e.target.value;
      setValues((v) => ({ ...v, [name]: value }));
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    },
  });
  /** Shows the errors, focuses the first field that has one, and says whether there were none. */
  const accept = (errs) => {
    setErrors(errs);
    const first = Object.keys(initial).find((f) => errs[f]);
    if (first) document.getElementById(`${prefix}-${first}`)?.focus();
    return !first;
  };
  return { values, errors, bind, accept };
}
