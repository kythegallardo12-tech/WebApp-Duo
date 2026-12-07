/** Page title, one line of context, and the page's main action. */
const PageHead = ({ title, children, actions }) => (
  <div className="mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-4 lg:mb-8">
    <div className="min-w-0">
      <h1 className="text-3xl lg:text-4xl">{title}</h1>
      <p className="mt-1.5 min-h-6 text-muted">{children}</p>
    </div>
    {actions && <div className="flex flex-wrap items-center gap-2 max-sm:w-full">{actions}</div>}
  </div>
);

export default PageHead;
