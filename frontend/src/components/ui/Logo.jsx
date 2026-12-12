/** Laresa brand mark (seal with wheat sprig) + calligraphic wordmark. */
export function BrandMark({ className = 'h-10 w-10', tone = 'dark' }) {
  const bg = tone === 'dark' ? '#1E1510' : '#FBF7F1';
  const fg = tone === 'dark' ? '#D9B57A' : '#8F6A33';
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <circle cx="32" cy="32" r="31" fill={bg} />
      <circle cx="32" cy="32" r="26.5" fill="none" stroke={fg} strokeOpacity=".55" strokeWidth="1" />
      <circle cx="32" cy="32" r="24.5" fill="none" stroke={fg} strokeOpacity=".25" strokeWidth=".6" strokeDasharray="1.2 2.2" />
      <g fill="none" stroke={fg} strokeLinecap="round" strokeWidth="1.7">
        <path d="M32 48V17" />
        <path d="M32 24c-3.6-.4-6.4-2.6-7.4-6 3.6.2 6.4 2.4 7.4 6Z" fill={fg} fillOpacity=".9" stroke="none" />
        <path d="M32 24c3.6-.4 6.4-2.6 7.4-6-3.6.2-6.4 2.4-7.4 6Z" fill={fg} fillOpacity=".9" stroke="none" />
        <path d="M32 31.5c-4-.4-7-2.8-8-6.6 4 .2 7 2.7 8 6.6Z" fill={fg} fillOpacity=".75" stroke="none" />
        <path d="M32 31.5c4-.4 7-2.8 8-6.6-4 .2-7 2.7-8 6.6Z" fill={fg} fillOpacity=".75" stroke="none" />
        <path d="M32 39c-4.4-.4-7.6-3-8.6-7.2 4.4.2 7.6 3 8.6 7.2Z" fill={fg} fillOpacity=".6" stroke="none" />
        <path d="M32 39c4.4-.4 7.6-3 8.6-7.2-4.4.2-7.6 3-8.6 7.2Z" fill={fg} fillOpacity=".6" stroke="none" />
      </g>
    </svg>
  );
}

export default function Logo({ tone = 'dark', compact = false, className = '' }) {
  const text = tone === 'dark' ? 'text-ink' : 'text-cream-50';
  const sub = tone === 'dark' ? 'text-gold-600' : 'text-gold-300';
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <BrandMark className={compact ? 'h-9 w-9' : 'h-10 w-10 md:h-11 md:w-11'} tone={tone === 'dark' ? 'dark' : 'light'} />
      <span className="flex flex-col leading-none">
        <span className={`font-script text-[26px] font-bold leading-[1.05] md:text-[28px] ${text}`}>لاريسا</span>
        {!compact && (
          <span className={`mt-0.5 font-serif text-[11px] font-semibold uppercase tracking-[0.32em] ${sub}`} dir="ltr">
            Laresa · Pâtisserie
          </span>
        )}
      </span>
    </span>
  );
}
