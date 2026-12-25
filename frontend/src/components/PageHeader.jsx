export default function PageHeader({ eyebrow, title, description, children }) {
  return (
    <section className="relative overflow-hidden border-b border-brand/15 bg-gradient-to-br from-brand-tint via-white to-brand-soft">
      <div className="hero-pattern pointer-events-none absolute inset-0 opacity-70" />
      <div className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-brand/10 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-3xl">
            {eyebrow && (
              <span className="inline-flex items-center rounded-full bg-brand/10 px-4 py-1.5 text-xs font-extrabold uppercase tracking-widest text-brand-dark">
                {eyebrow}
              </span>
            )}
            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-5xl">
              {title}
            </h1>
            {description && (
              <p className="mt-3 text-base leading-relaxed text-slate-600 sm:text-lg">
                {description}
              </p>
            )}
          </div>
          {children && <div className="w-full md:w-auto">{children}</div>}
        </div>
      </div>
    </section>
  );
}
