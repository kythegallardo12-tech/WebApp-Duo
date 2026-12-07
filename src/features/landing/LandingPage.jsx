import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import ThemeButton from '../../ui/ThemeButton';
import Wordmark from '../../ui/Wordmark';
import useRegistrationOpen from '../auth/useRegistrationOpen';
import useTheme from '../../hooks/useTheme';
import useAuth from '../../store/useAuth';
import { ROUTES } from '../../lib/routes';

const YEAR = new Date().getFullYear();
const REPO_URL = 'https://github.com/kythegallardo12-tech/WebApp-Duo';
const WRAP = 'mx-auto w-full max-w-page px-5 sm:px-8';

/** A screenshot of the real workspace, in the visitor's own theme. */
const Screenshot = ({ name, mobile = false, alt, className = '', ...props }) => {
  const { resolved } = useTheme();
  return (
    <picture>
      {mobile && <source media="(max-width: 639px)" srcSet={`/product/${name}-mobile-${resolved}.jpg`} />}
      <img src={`/product/${name}-${resolved}.jpg`} width={2160} height={1350} alt={alt} decoding="async" className={`block w-full ${className}`} {...props} />
    </picture>
  );
};

const INCLUDED = [
  ['Inventory', 'Add or remove stock in one tap, or record an adjustment with a reason. Each product has its own low-stock threshold and a history of who changed what.'],
  ['Orders', 'Orders move one step at a time from pending to delivered. Cancel before an order ships and its items go straight back into stock.'],
  ['Products', 'Search, filter and sort the catalog, switch between shelf tags and a table, and export the current view to CSV.'],
  ['Analytics', 'Revenue by month, average order value, gross margin and best sellers, calculated from your orders.'],
  ['Team', 'Admins manage accounts and settings; staff handle products, stock and orders. The server checks every permission.'],
];

const ACCURACY = [
  ['Prices come from the catalog', 'Order totals are calculated by the server from saved prices, not from what a browser sends.'],
  ['A retry never counts twice', 'If a connection drops while saving, the retry is matched to the first attempt, so stock moves once.'],
  ['Edits don’t overwrite each other', 'If someone saved a product or setting first, you see their version before saving yours.'],
  ['Past orders stay as placed', 'Orders keep the names and prices they were placed at, even after a product changes or is removed.'],
];

const LandingPage = () => {
  const status = useAuth((s) => s.status);
  const signedIn = status === 'signedIn';
  const signedOut = status === 'signedOut' || status === 'offline';
  const registrationOpen = useRegistrationOpen();
  // While the session check runs, link to the workspace: a signed-in visitor lands there and a
  // signed-out one is sent to sign-in and brought back, so the label is never wrong.
  const primary = signedIn
    ? { to: ROUTES.app, label: 'Open your workspace' }
    : signedOut
      ? { to: ROUTES.signIn, label: 'Sign in to your workspace' }
      : { to: ROUTES.app, label: 'Go to your workspace' };

  return (
    <>
      <a href="#content" className="btn btn-primary sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-70">
        Skip to content
      </a>

      <header className="masthead sticky top-0 z-30">
        <div className={`${WRAP} flex h-16 items-center gap-6`}>
          <Link to={ROUTES.home} className="inline-flex min-h-11 items-center text-xl" aria-label="StockFlow home">
            <Wordmark />
          </Link>
          <nav aria-label="Page sections" className="topnav max-md:hidden">
            <a href="#demo">Demo</a>
            <a href="#features">Features</a>
            <a href="#accuracy">Accuracy</a>
          </nav>
          <div className="ml-auto flex items-center gap-3">
            <ThemeButton />
            <Link to={signedIn ? ROUTES.app : ROUTES.signIn} className="btn btn-outline-invert btn-sm">
              {signedIn ? 'Open workspace' : 'Sign in'}
            </Link>
          </div>
        </div>
      </header>

      <main id="content">
        <section className="masthead landing-hero">
          <div className={`${WRAP} flex flex-1 flex-col pt-10 sm:pt-14`}>
            <h1 className="max-w-5xl text-4xl sm:text-5xl">Inventory and order management for small teams</h1>
            <div className="mt-8 grid flex-1 gap-x-12 gap-y-10 lg:mt-10 lg:grid-cols-12">
              <div className="lg:col-span-4">
                <p className="text-lg text-masthead-muted">Your catalog, stock levels and customer orders in one shared workspace. Saving an order reserves its stock, then 4 steps take it from pending to delivered.</p>
                <div className="mt-8 flex flex-col gap-3 sm:flex-row lg:flex-col lg:items-start">
                  <Link to={primary.to} className="btn btn-invert btn-lg">
                    {primary.label} <ArrowRight size={18} aria-hidden="true" />
                  </Link>
                  <a href="#features" className="btn btn-outline-invert btn-lg">
                    See what’s included
                  </a>
                </div>
                {signedOut && registrationOpen !== null && (
                  <p className="mt-6 text-sm text-masthead-muted">
                    {registrationOpen ? (
                      <>
                        New here?{' '}
                        <Link to={ROUTES.register} className="font-semibold text-on-masthead underline underline-offset-4">
                          Create an account
                        </Link>
                      </>
                    ) : (
                      'Accounts are created by your workspace administrator.'
                    )}
                  </p>
                )}
              </div>
              <div className="relative lg:col-span-8">
                <Screenshot
                  name="dashboard"
                  mobile
                  fetchPriority="high"
                  className="rounded-t-lg border-x border-t border-masthead-raised object-cover object-left-top max-sm:aspect-[4/5] sm:max-lg:aspect-[16/10] lg:absolute lg:inset-0 lg:h-full"
                  alt="The StockFlow Today screen: orders to move forward with their next step, and products to restock."
                />
              </div>
            </div>
          </div>
        </section>

        <section id="demo" aria-labelledby="demo-title" className="landing-section">
          <div className={`${WRAP} grid gap-x-16 gap-y-10 lg:grid-cols-12`}>
            <div className="lg:col-span-5">
              <h2 id="demo-title" className="text-3xl sm:text-4xl">
                Products, stock and orders, connected
              </h2>
              <p className="mt-5 text-lg">An order reserves stock the moment it is saved, and every figure reads from the same records. Nothing is copied between tools.</p>
            </div>
            <div className="lg:col-span-7">
              <video
                className="aspect-[16/10] w-full rounded-lg bg-masthead"
                src="/product/order-to-ledger.mp4"
                poster="/product/order-to-ledger.jpg"
                width={1280}
                height={800}
                preload="none"
                controls
                muted
                playsInline
                aria-label="A 10-second demonstration without sound: an order for 12 units is saved, stock drops from 18 to 6, and the stock history records the order."
              />
            </div>
          </div>
        </section>

        <section id="features" aria-labelledby="features-title" className="landing-section bg-sunken">
          <div className={WRAP}>
            <h2 id="features-title" className="text-3xl sm:text-4xl">
              Workspace features
            </h2>
            <div className="mt-10 grid gap-x-16 gap-y-10 lg:grid-cols-12">
              <dl className="ledger lg:col-span-5">
                {INCLUDED.map(([title, text]) => (
                  <div key={title} className="py-4">
                    <dt className="font-semibold">{title}</dt>
                    <dd className="mt-1">{text}</dd>
                  </div>
                ))}
              </dl>
              <div className="lg:col-span-7">
                <Screenshot
                  name="inventory"
                  loading="lazy"
                  className="rounded-lg border border-line-strong"
                  alt="The Inventory screen: each product with its stock level against its minimum, and buttons to adjust it."
                />
              </div>
            </div>
          </div>
        </section>

        <section id="accuracy" aria-labelledby="accuracy-title" className="landing-section">
          <div className={WRAP}>
            <div className="grid gap-x-16 gap-y-10 lg:grid-cols-12">
              <div className="lg:col-span-4">
                <h2 id="accuracy-title" className="text-3xl sm:text-4xl">
                  Stock accuracy, checked on the server
                </h2>
                <p className="mt-5 text-lg">Stock and totals are worked out where they are stored, so the screen matches what was saved.</p>
              </div>
              <dl className="ledger lg:col-span-8">
                {ACCURACY.map(([title, text]) => (
                  <div key={title} className="grid gap-x-8 gap-y-1 py-6 sm:grid-cols-2">
                    <dt className="font-display text-xl font-bold [font-stretch:78%]">{title}</dt>
                    <dd>{text}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        <section aria-labelledby="cta-title" className="masthead">
          <div className={`${WRAP} py-16 lg:py-24`}>
            <div>
              <h2 id="cta-title" className="text-3xl sm:text-4xl">
                {signedIn ? 'Your workspace is ready' : 'Today’s orders and stock, in one place'}
              </h2>
              <p className="mt-4 text-lg text-masthead-muted">
                {signedIn ? 'Go straight to today’s orders and stock.' : registrationOpen ? 'Sign in, or create an account to join your team’s workspace.' : 'Sign in with the account your administrator created for you.'}
              </p>
            </div>
            <Link to={primary.to} className="btn btn-invert btn-lg mt-8 max-sm:w-full">
              {primary.label} <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </div>
        </section>
      </main>

      <footer className="masthead border-t border-masthead-raised">
        <div className={`${WRAP} flex flex-wrap items-center justify-between gap-x-8 gap-y-2 py-6 text-sm text-masthead-muted`}>
          <p>© {YEAR} StockFlow, an academic project. Screens show sample data.</p>
          <nav aria-label="Footer" className="flex flex-wrap gap-x-6">
            {!signedIn && registrationOpen && (
              <Link to={ROUTES.register} className="inline-flex min-h-11 items-center hover:text-on-masthead hover:underline">
                Create an account
              </Link>
            )}
            <a href={REPO_URL} className="inline-flex min-h-11 items-center hover:text-on-masthead hover:underline" target="_blank" rel="noreferrer">
              Source code<span className="sr-only"> (opens GitHub in a new tab)</span>
            </a>
          </nav>
        </div>
      </footer>
    </>
  );
};

export default LandingPage;
