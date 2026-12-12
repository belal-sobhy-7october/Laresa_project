import { useId, useState } from 'react';
import { AlertCircle, Eye, EyeOff } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

/** Labelled input with error + hint; type="password" gets a show/hide toggle. */
export default function Field({ label, error, hint, type = 'text', className = '', inputClassName = '', textarea = false, rows = 3, end, ...props }) {
  const id = useId();
  const { t } = useLanguage();
  const [reveal, setReveal] = useState(false);
  const isPassword = type === 'password';
  const describedBy = error ? `${id}-err` : hint ? `${id}-hint` : undefined;
  const common = {
    id,
    'aria-invalid': error ? 'true' : undefined,
    'aria-describedby': describedBy,
    className: `field ${error ? 'field-error' : ''} ${isPassword || end ? 'pe-14' : ''} ${inputClassName}`,
    ...props,
  };

  return (
    <div className={className}>
      {label ? (
        <label htmlFor={id} className="field-label">
          {label}
        </label>
      ) : null}
      <div className="relative">
        {textarea ? <textarea rows={rows} {...common} /> : <input type={isPassword && reveal ? 'text' : type} {...common} />}
        {isPassword ? (
          <button
            type="button"
            onClick={() => setReveal((v) => !v)}
            className="absolute inset-y-0 end-1 my-auto inline-flex h-10 w-10 items-center justify-center rounded-full text-ink-400 hover:text-ink"
            aria-label={reveal ? t('auth.hide') : t('auth.show')}
            aria-pressed={reveal}
          >
            {reveal ? <EyeOff className="h-[18px] w-[18px]" aria-hidden="true" /> : <Eye className="h-[18px] w-[18px]" aria-hidden="true" />}
          </button>
        ) : end ? (
          <div className="absolute inset-y-0 end-1 my-auto flex items-center">{end}</div>
        ) : null}
      </div>
      {error ? (
        <p id={`${id}-err`} className="field-msg">
          <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="field-hint">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export function FormAlert({ children, tone = 'error' }) {
  if (!children) return null;
  const tones = {
    error: 'border-berry-100 bg-berry-50 text-berry-600',
    success: 'border-pistachio-100 bg-pistachio-50 text-pistachio-600',
    info: 'border-gold-100 bg-gold-50 text-gold-700',
  };
  return (
    <div role={tone === 'error' ? 'alert' : 'status'} className={`flex items-start gap-2 rounded-2xl border px-4 py-3 text-sm leading-6 ${tones[tone]}`}>
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{children}</span>
    </div>
  );
}
