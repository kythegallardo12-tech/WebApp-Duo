import { useRef, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { Field } from '../../ui/Field';
import { ServerUnavailable } from '../../ui/MessagePage';
import Notice from '../../ui/Notice';
import AuthLayout, { PasswordField } from './AuthLayout';
import { EMAIL_HELP, authErrorMessage } from './authErrors';
import { useAuthForm } from './useAuthForm';
import useRegistrationOpen from './useRegistrationOpen';
import useAuth from '../../store/useAuth';
import { EMAIL_RE } from '../../lib/format';
import { ROUTES } from '../../lib/routes';

const MIN_PASSWORD = 10;

/**
 * Self-service sign-up. The server decides the role: the first account in an empty system is the
 * admin, everyone after joins as staff. Validation mirrors the server's rules and runs on submit.
 */
const RegisterPage = () => {
  const status = useAuth((s) => s.status);
  const register = useAuth((s) => s.register);
  const registrationOpen = useRegistrationOpen();
  const { values, errors, bind, accept } = useAuthForm('register', { name: '', email: '', password: '', confirm: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const inFlight = useRef(false);

  if (status === 'signedIn') return <Navigate to={ROUTES.app} replace />;
  if (status === 'offline') return <ServerUnavailable />;
  if (status === 'checking' && !submitting) return <div className="min-h-dvh" aria-busy="true" />;

  const submit = async (e) => {
    e.preventDefault();
    if (inFlight.current) return;
    setError(null);
    const name = values.name.trim();
    const email = values.email.trim();
    const errs = {};
    if (!name) errs.name = 'Enter your name.';
    if (!email) errs.email = 'Enter your email address.';
    else if (!EMAIL_RE.test(email)) errs.email = EMAIL_HELP;
    if (!values.password) errs.password = 'Choose a password.';
    else if (values.password.length < MIN_PASSWORD) errs.password = `Use at least ${MIN_PASSWORD} characters.`;
    if (!errs.password && values.confirm !== values.password) errs.confirm = 'The passwords don’t match.';
    if (!accept(errs)) return;
    inFlight.current = true;
    setSubmitting(true);
    try {
      await register({ name, email, password: values.password });
      // Signed in now: the <Navigate> above takes over.
    } catch (err) {
      accept(err?.details?.fields || {});
      setError(authErrorMessage(err, 'create your account'));
      setSubmitting(false);
    } finally {
      inFlight.current = false;
    }
  };

  const closed = registrationOpen === false;

  return (
    <AuthLayout
      title="Create your account"
      intro="Join your team’s StockFlow workspace."
      messages={
        error ? <Notice tone="error">{error}</Notice> : closed && <Notice>Sign-up is turned off for this workspace. Ask your administrator to create an account for you.</Notice>
      }
      footer={
        <>
          Already have an account?{' '}
          <Link to={ROUTES.signIn} className="link">
            Sign in
          </Link>
        </>
      }
    >
      {!closed && (
        <form onSubmit={submit} className="mt-6 space-y-6" noValidate aria-busy={submitting}>
          <Field id="register-name" label="Full name" error={errors.name}>
            {(field) => <input {...field} {...bind('name')} type="text" autoComplete="name" maxLength={80} autoFocus />}
          </Field>
          <Field id="register-email" label="Email" error={errors.email}>
            {(field) => <input {...field} {...bind('email')} type="email" inputMode="email" autoComplete="email" autoCapitalize="none" spellCheck={false} placeholder="name@company.com" />}
          </Field>
          <PasswordField
            label="Password"
            hint={`At least ${MIN_PASSWORD} characters.`}
            error={errors.password}
            {...bind('password')}
            autoComplete="new-password"
            toggleLabel="Show passwords"
            controls="register-password register-confirm"
            shown={showPassword}
            onToggle={() => setShowPassword((v) => !v)}
          />
          <PasswordField label="Confirm password" error={errors.confirm} {...bind('confirm')} autoComplete="new-password" shown={showPassword} />
          <button type="submit" className="btn btn-primary btn-lg w-full" disabled={submitting} aria-busy={submitting}>
            {submitting ? 'Creating account…' : 'Create account'}
          </button>
        </form>
      )}
    </AuthLayout>
  );
};

export default RegisterPage;
