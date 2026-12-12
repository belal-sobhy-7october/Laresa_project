import { Minus, Plus } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export default function QtyStepper({ value, onChange, min = 1, max = 100, size = 'md', disabled = false }) {
  const { t } = useLanguage();
  const h = size === 'sm' ? 'h-9' : 'h-12';
  const w = size === 'sm' ? 'w-9' : 'w-11';
  return (
    <div className={`inline-flex ${h} items-center rounded-full border border-line bg-white`} dir="ltr">
      <button
        type="button"
        className={`${w} inline-flex h-full items-center justify-center rounded-full text-ink-500 transition hover:text-ink disabled:opacity-30`}
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={disabled || value <= min}
        aria-label={t('product.decrease')}
      >
        <Minus className="h-4 w-4" aria-hidden="true" />
      </button>
      <span className={`num min-w-[2ch] text-center ${size === 'sm' ? 'text-sm' : 'text-base'} font-medium`} aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        className={`${w} inline-flex h-full items-center justify-center rounded-full text-ink-500 transition hover:text-ink disabled:opacity-30`}
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={disabled || value >= max}
        aria-label={t('product.increase')}
      >
        <Plus className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}
