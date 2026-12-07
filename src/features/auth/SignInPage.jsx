import { useRef, useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { Field } from '../../ui/Field';
import { ServerUnavailable } from '../../ui/MessagePage';
import Notice from '../../ui/Notice';
import AuthLayout, { PasswordField } from './AuthLayout';
import { EMAIL_HELP, authErrorMessage } from './authErrors';
import { useAuthForm } from './useAuthForm';
import useRegistrationOpen from './useRegistrationOpen';
import useAuth from '../../store/useAuth';
import { EMAIL_RE } from '../../lib/format';
import { ROUTES, postSignInPath } from '../../lib/routes';

/**
 * Validation runs on submit and names each problem under its own field; the button is never
 * disabled for empty fields, only while a request is in flight (which also blocks double submits).
 */
const SignInPage = () => {
  const status = useAuth((s) => s.status);
  const login = useAuth((s) => s.login);
  const notice = useAuth((s) => s.notice);
  const location = useLocation();
  const registrationOpen = useRegistrationOpen();
  const { values, errors, bind, accept } = useAuthForm('login', { email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const inFlight = useRef(false);

  if (status === 'signedIn') return <Navigate to={postSignInPath(location.state?.from)} replace />;
  if (status === 'offline') return <ServerUnavailable />;
  if (status === 'checking' && !submitting) return <div className="min-h-dvh" aria-busy="true" />;

  const submit = async (e) => {
    e.preventDefault();
    if (inFlight.current) return;
    setError(null);
    const email = values.email.trim();
    const errs = {};
    if (!email) errs.email = 'Enter your email address.';
    else if (!EMAIL_RE.test(email)) errs.email = EMAIL_HELP;
    if (!values.password) errs.password = 'Enter your password.';
    if (!accept(errs)) return;
    inFlight.current = true;
    setSubmitting(true);
    try {
      await login(email, values.password);
      // On success the session status changes and <Navigate> above takes over.
    } catch (err) {
      setError(authErrorMessage(err, 'sign you in'));
      setSubmitting(false);
      document.getElementById('login-password')?.select();
    } finally {
      inFlight.current = false;
    }
  };

  return (
    <AuthLayout
      title="Sign in to StockFlow"
      intro="Use your workspace email and password."
      messages={error ? <Notice tone="error">{error}</Notice> : notice && <Notice>{notice}</Notice>}
      footer={
        registrationOpen ? (
          <>
            No account yet?{' '}
            <Link to={ROUTES.register} className="link">
              Create an account
            </Link>
          </>
        ) : (
          'No account yet? Ask your workspace administrator to create one for you.'
        )
      }
    >
      <form onSubmit={submit} className="mt-6 space-y-6" noValidate aria-busy={submitting}>
        <Field id="login-email" label="Email" error={errors.email}>
          {(field) => <input {...field} {...bind('email')} type="email" inputMode="email" autoComplete="username" autoCapitalize="none" spellCheck={false} placeholder="name@company.com" autoFocus />}
        </Field>
        <PasswordField label="Password" error={errors.password} {...bind('password')} autoComplete="current-password" toggleLabel="Show password" shown={showPassword} onToggle={() => setShowPassword((v) => !v)} />
        <button type="submit" className="btn btn-primary btn-lg w-full" disabled={submitting} aria-busy={submitting}>
          {submitting ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </AuthLayout>
  );
};

export default SignInPage;
