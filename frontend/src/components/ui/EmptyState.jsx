export default function EmptyState({ icon: Icon, title, body, children, className = '' }) {
  return (
    <div className={`mx-auto flex max-w-md flex-col items-center px-4 py-16 text-center ${className}`}>
      {Icon ? (
        <span className="relative mb-6 inline-flex h-20 w-20 items-center justify-center rounded-full bg-cream-200 text-gold-600">
          <span className="absolute inset-0 rounded-full border border-gold-300/40" />
          <span className="absolute -inset-2 rounded-full border border-gold-200/30" />
          <Icon className="h-8 w-8" strokeWidth={1.4} aria-hidden="true" />
        </span>
      ) : null}
      <h2 className="text-xl font-medium md:text-2xl">{title}</h2>
      {body ? <p className="mt-2 text-pretty text-[15px] leading-7 text-ink-500">{body}</p> : null}
      {children ? <div className="mt-7 flex flex-wrap justify-center gap-3">{children}</div> : null}
    </div>
  );
}
