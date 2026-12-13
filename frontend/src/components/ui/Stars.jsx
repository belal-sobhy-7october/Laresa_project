import { Star } from 'lucide-react';

export default function Stars({ value = 0, size = 'h-3.5 w-3.5', className = '' }) {
  const v = Math.round(Number(value) || 0);
  return (
    <span className={`inline-flex items-center gap-0.5 ${className}`} aria-label={`${Number(value || 0).toFixed(1)} / 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          className={`${size} ${i <= v ? 'fill-gold-400 text-gold-400' : 'fill-transparent text-ink/20'}`}
          aria-hidden="true"
        />
      ))}
    </span>
  );
}

/** Interactive 1–5 rating input. */
export function StarInput({ value, onChange, label }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex items-center gap-1" dir="ltr">
      {[1, 2, 3, 4, 5].map((i) => (
        <button
          key={i}
          type="button"
          role="radio"
          aria-checked={value === i}
          aria-label={`${i}`}
          onClick={() => onChange(i)}
          className="rounded-full p-1 transition-transform hover:scale-110"
        >
          <Star className={`h-7 w-7 ${i <= value ? 'fill-gold-400 text-gold-400' : 'text-ink/20'}`} aria-hidden="true" />
        </button>
      ))}
    </div>
  );
}
