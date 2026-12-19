import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';

export interface NavMenuItem<P extends string> {
  label: string;
  hint?: string;
  page: P;
  icon: ReactNode;
}

// A header entry that opens a short list of pages. It opens on click (touch laptops have no hover),
// closes on Escape, a click outside or a choice, and is highlighted while one of its pages is open.
export function NavMenu<P extends string>({
  label,
  items,
  current,
  onNavigate,
}: {
  label: string;
  items: NavMenuItem<P>[];
  current: (page: P) => boolean;
  onNavigate: (page: P) => void;
}) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const active = items.some(item => current(item.page));

  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    const key = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setOpen(false);
      trigger.current?.focus();
    };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', key);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', key);
    };
  }, [open]);

  return (
    <div
      ref={root}
      className="relative"
      onBlur={event => {
        if (!root.current?.contains(event.relatedTarget as Node)) setOpen(false);
      }}
    >
      <button
        ref={trigger}
        onClick={() => setOpen(value => !value)}
        aria-expanded={open}
        aria-controls={id}
        className={`flex items-center gap-1 text-sm px-3 py-1.5 rounded-full whitespace-nowrap ${active ? 'bg-accent-soft text-accent font-semibold' : 'text-muted-foreground hover:text-foreground hover:bg-muted/70'}`}
      >
        {label}
        <ChevronDown size={14} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <ul
          id={id}
          className="absolute left-0 top-full mt-2 w-72 rounded-2xl border border-border bg-card shadow-lg p-2 flex flex-col"
        >
          {items.map(item => (
            <li key={item.page}>
              <button
                onClick={() => {
                  setOpen(false);
                  onNavigate(item.page);
                }}
                aria-current={current(item.page) ? 'page' : undefined}
                className={`w-full flex items-center gap-3 min-h-12 px-3 py-2 rounded-xl text-left ${current(item.page) ? 'bg-accent-soft text-accent' : 'hover:bg-muted/70'}`}
              >
                <span className="shrink-0 size-9 rounded-full bg-accent-soft text-accent flex items-center justify-center">
                  {item.icon}
                </span>
                <span className="flex flex-col min-w-0">
                  <span className="text-sm font-semibold">{item.label}</span>
                  {item.hint && <span className="text-xs text-muted-foreground truncate">{item.hint}</span>}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
