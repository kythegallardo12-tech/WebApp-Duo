const Section = ({ id, title, description, action, children }) => (
  <section id={id} aria-labelledby={`${id}-title`}>
    <div className="mb-4 flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
      <div>
        <h2 id={`${id}-title`} className="text-2xl">
          {title}
        </h2>
        <p className="mt-1 text-sm text-muted">{description}</p>
      </div>
      {action}
    </div>
    {children}
  </section>
);

export default Section;
