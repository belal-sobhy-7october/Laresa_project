import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { useFocusTrap, useScrollLock } from '../../hooks/useUtils';
import { useLanguage } from '../../context/LanguageContext';

/**
 * Accessible overlay panel.
 * side: 'end' (drawer from the reading-end edge), 'start', 'bottom' (mobile sheet), 'center' (modal), 'top'.
 */
export default function Sheet({ open, onClose, side = 'end', title, children, footer, className = '', labelledBy, hideHeader = false, size = 'md' }) {
  const { t, isRTL } = useLanguage();
  const panelRef = useRef(null);
  const [mounted, setMounted] = useState(open);
  const [entered, setEntered] = useState(false);
  if (open && !mounted) setMounted(true);

  useEffect(() => {
    if (open) {
      const id = requestAnimationFrame(() => requestAnimationFrame(() => setEntered(true)));
      return () => cancelAnimationFrame(id);
    }
    const id = setTimeout(() => {
      setMounted(false);
      setEntered(false);
    }, 380);
    return () => clearTimeout(id);
  }, [open]);

  const visible = open && entered;

  useFocusTrap(panelRef, open && mounted, onClose);
  useScrollLock(open);

  if (!mounted) return null;

  // In RTL the reading "end" is the left edge.
  const endIsLeft = isRTL;
  const widths = { sm: 'max-w-sm', md: 'max-w-md', lg: 'max-w-lg', xl: 'max-w-2xl' };
  const positions = {
    end: `inset-y-0 ${endIsLeft ? 'left-0' : 'right-0'} w-full ${widths[size]} h-full`,
    start: `inset-y-0 ${endIsLeft ? 'right-0' : 'left-0'} w-full ${widths[size]} h-full`,
    bottom: 'inset-x-0 bottom-0 max-h-[92vh] w-full rounded-t-[28px]',
    top: 'inset-x-0 top-0 w-full',
    center: `left-1/2 top-1/2 w-[calc(100%-2rem)] ${widths[size]} -translate-x-1/2 -translate-y-1/2 rounded-[28px] max-h-[90vh]`,
  };
  const hidden = {
    end: endIsLeft ? '-translate-x-full' : 'translate-x-full',
    start: endIsLeft ? 'translate-x-full' : '-translate-x-full',
    bottom: 'translate-y-full',
    top: '-translate-y-full',
    center: 'opacity-0 scale-95',
  };
  const shown = side === 'center' ? 'opacity-100 scale-100' : 'translate-x-0 translate-y-0';

  return createPortal(
    <div className="fixed inset-0 z-[90]" role="presentation">
      <div
        className={`absolute inset-0 bg-ink/40 backdrop-blur-[2px] transition-opacity duration-300 ${visible ? 'opacity-100' : 'opacity-0'}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={labelledBy ? undefined : title}
        aria-labelledby={labelledBy}
        className={`absolute flex flex-col bg-cream-50 shadow-drawer transition-[transform,opacity] duration-[380ms] ease-out-expo ${positions[side]} ${
          visible ? shown : hidden[side]
        } ${className}`}
      >
        {!hideHeader && (
          <div className="flex items-center justify-between gap-4 border-b border-line-soft px-5 py-4 sm:px-6">
            {side === 'bottom' && <span className="absolute left-1/2 top-2 h-1 w-10 -translate-x-1/2 rounded-full bg-ink/15" aria-hidden="true" />}
            <h2 className="text-lg font-medium">{title}</h2>
            <button type="button" onClick={onClose} className="icon-btn -me-2 h-10 w-10" aria-label={t('common.close')}>
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        )}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">{children}</div>
        {footer ? <div className="border-t border-line-soft bg-cream-50 px-5 py-4 sm:px-6 safe-bottom">{footer}</div> : null}
      </div>
    </div>,
    document.body
  );
}
