const EmptyState = ({ title, children, action }) => (
  <div className="py-12">
    <h2 className="text-xl">{title}</h2>
    <p className="mt-2 max-w-md text-muted">{children}</p>
    {action && <div className="mt-6">{action}</div>}
  </div>
);

export default EmptyState;
