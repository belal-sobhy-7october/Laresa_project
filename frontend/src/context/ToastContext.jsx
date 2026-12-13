import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

const ToastContext = createContext(null);
let nextId = 1;

const ICONS = { success: CheckCircle2, error: AlertCircle, info: Info };

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const timers = useRef(new Map());

  const dismiss = useCallback((id) => {
    setToasts((list) => list.filter((t) => t.id !== id));
    const timer = timers.current.get(id);
    if (timer) clearTimeout(timer);
    timers.current.delete(id);
  }, []);

  /** show(message, type?, { action: { label, onClick }, duration }) */
  const show = useCallback(
    (message, type = 'success', opts = {}) => {
      const id = nextId++;
      setToasts((list) => [...list.slice(-2), { id, message, type, action: opts.action }]);
      timers.current.set(id, setTimeout(() => dismiss(id), opts.duration ?? 3600));
      return id;
    },
    [dismiss]
  );

  const value = useMemo(() => ({ show, dismiss }), [show, dismiss]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-[84px] z-[120] flex flex-col items-center gap-2 px-4 md:bottom-8"
      >
        {toasts.map((toast) => {
          const Icon = ICONS[toast.type] || Info;
          return (
            <div
              key={toast.id}
              role={toast.type === 'error' ? 'alert' : 'status'}
              className="pointer-events-auto flex w-full max-w-md animate-fade-up items-center gap-3 rounded-2xl bg-ink/95 py-3 ps-4 pe-2 text-sm text-cream-50 shadow-drawer backdrop-blur"
            >
              <Icon
                className={`h-5 w-5 shrink-0 ${toast.type === 'error' ? 'text-berry-100' : 'text-gold-300'}`}
                aria-hidden="true"
              />
              <p className="flex-1 leading-6">{toast.message}</p>
              {toast.action && (
                <button
                  type="button"
                  onClick={() => {
                    toast.action.onClick();
                    dismiss(toast.id);
                  }}
                  className="rounded-full px-3 py-1.5 text-xs font-semibold text-gold-300 hover:bg-white/10"
                >
                  {toast.action.label}
                </button>
              )}
              <button
                type="button"
                onClick={() => dismiss(toast.id)}
                className="rounded-full p-1.5 text-cream-50/60 hover:bg-white/10 hover:text-cream-50"
                aria-label="close"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  return ctx || { show: () => {}, dismiss: () => {} };
}
