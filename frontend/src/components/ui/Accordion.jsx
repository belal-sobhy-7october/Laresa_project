import { useId, useState } from 'react';
import { Plus } from 'lucide-react';

export function AccordionItem({ title, children, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen);
  const id = useId();
  return (
    <div className="border-b border-line">
      <h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen((v) => !v)}
          className="flex w-full items-center justify-between gap-6 py-5 text-start text-[17px] font-medium text-ink transition-colors hover:text-gold-700"
        >
          <span>{title}</span>
          <span className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-line transition-transform duration-300 ${open ? 'rotate-45 bg-ink text-cream-50' : ''}`}>
            <Plus className="h-4 w-4" aria-hidden="true" />
          </span>
        </button>
      </h3>
      <div
        id={id}
        role="region"
        className={`grid transition-[grid-template-rows] duration-500 ease-out-expo ${open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}
      >
        <div className="overflow-hidden">
          <div className="pb-6 pe-12 text-[15px] leading-8 text-ink-500">{children}</div>
        </div>
      </div>
    </div>
  );
}
