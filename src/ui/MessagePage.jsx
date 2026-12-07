import { Link } from 'react-router-dom';
import Wordmark from './Wordmark';
import useAuth from '../store/useAuth';
import { ROUTES } from '../lib/routes';

/** A page with one message. */
export const MessagePage = ({ title, children, action, ...props }) => (
  <main className="mx-auto flex min-h-dvh max-w-prose flex-col justify-center px-6 py-12" {...props}>
    <Link to={ROUTES.home} className="inline-flex min-h-11 items-center self-start text-xl">
      <Wordmark />
    </Link>
    <h1 className="mt-10 text-3xl">{title}</h1>
    <p className="mt-3 text-muted">{children}</p>
    <div className="mt-8">{action}</div>
  </main>
);

/** Shown on sign-in and workspace routes when the API cannot be reached. */
export const ServerUnavailable = () => {
  const bootstrap = useAuth((s) => s.bootstrap);
  return (
    <MessagePage
      role="alert"
      title="Cannot reach the StockFlow server"
      action={
        <button type="button" onClick={bootstrap} className="btn btn-primary">
          Try again
        </button>
      }
    >
      Check that the server is running and your connection is working, then try again.
    </MessagePage>
  );
};

export const NotFound = () => (
  <MessagePage
    title="Page not found"
    action={
      <Link to={ROUTES.home} className="btn btn-primary">
        Go to the home page
      </Link>
    }
  >
    The address may be mistyped, or the page has moved.
  </MessagePage>
);
