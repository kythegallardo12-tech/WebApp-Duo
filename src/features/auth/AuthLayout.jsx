import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Field } from '../../ui/Field';
import ThemeButton from '../../ui/ThemeButton';
import Wordmark from '../../ui/Wordmark';
import { ROUTES } from '../../lib/routes';

/** Sign-in and sign-up share one page: the form beside the navy panel. */
const AuthLayout = ({ title, intro, messages, children, footer }) => (
  <div className="grid min-h-dvh lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
    <div className="masthead flex items-center justify-between gap-4 px-5 py-3 sm:px-8 lg:flex-col lg:items-start lg:p-12">
      <Link to={ROUTES.home} className="inline-flex min-h-11 items-center text-xl lg:text-3xl" aria-label="StockFlow home">
        <Wordmark />
      </Link>
      <p className="max-w-sm font-display text-3xl font-bold [font-stretch:78%] max-lg:hidden">Every stock change is recorded with who made it and why.</p>
      <div className="flex items-center gap-2">
        <Link to={ROUTES.home} className="btn btn-outline-invert btn-sm">
          <ArrowLeft size={16} aria-hidden="true" /> Home
        </Link>
        <ThemeButton />
      </div>
    </div>

    <main className="flex items-start justify-center px-5 pt-10 pb-16 lg:items-center lg:pt-16">
      <div className="w-full max-w-96">
        <h1 className="text-3xl">{title}</h1>
        <p className="mt-2 text-muted">{intro}</p>
        <div className="mt-6 space-y-3" aria-live="polite">
          {messages}
        </div>
        {children}
        <p className="mt-8 text-sm text-muted">{footer}</p>
      </div>
    </main>
  </div>
);

/** Password input with a Show/Hide toggle; pass `shown` and `onToggle` to share it between fields. */
export const PasswordField = ({ id, label, hint, error, toggleLabel, shown, onToggle, controls = id, ...props }) => (
  <Field id={id} label={label} hint={hint} error={error}>
    {(field) => (
      <div className="relative">
        <input {...field} {...props} className={`input ${onToggle ? 'pr-16' : ''}`} type={shown ? 'text' : 'password'} />
        {onToggle && (
          <button type="button" onClick={onToggle} className="absolute inset-y-0 right-0 min-w-16 rounded-md px-3 text-sm font-semibold text-accent-text" aria-pressed={shown} aria-label={toggleLabel} aria-controls={controls}>
            {shown ? 'Hide' : 'Show'}
          </button>
        )}
      </div>
    )}
  </Field>
);

export default AuthLayout;
