export default function SectionHeading({ eyebrow, title, body, action, align = 'start', className = '' }) {
  const center = align === 'center';
  return (
    <div className={`flex flex-col gap-4 ${center ? 'items-center text-center' : 'md:flex-row md:items-end md:justify-between'} ${className}`}>
      <div className={center ? 'max-w-2xl' : 'max-w-2xl'}>
        {eyebrow ? <p className="eyebrow mb-3 font-serif text-sm normal-case tracking-[0.08em] italic">{eyebrow}</p> : null}
        <h2 className="text-balance text-display-lg">{title}</h2>
        {body ? <p className="mt-3 text-pretty text-[15px] leading-7 text-ink-500 md:text-base">{body}</p> : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
