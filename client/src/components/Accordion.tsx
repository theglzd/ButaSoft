import { useId, useState, type ReactNode } from 'react';
import { AnimatePresence } from 'motion/react';
import * as m from 'motion/react-m';

export interface AccordionItem { title: string; body: ReactNode }
export function Accordion({ items, initial = 0 }: { items: AccordionItem[]; initial?: number }) {
  const [open, setOpen] = useState(initial);
  const id = useId();
  return (
    <ol className="accordion">
      {items.map((it, i) => (
        <li key={it.title} data-open={open === i || undefined}>
          <h3><button type="button" aria-expanded={open === i} aria-controls={`${id}-${i}`} id={`${id}-h${i}`} onClick={() => setOpen(open === i ? -1 : i)}><span className="accordion-n">{i + 1}</span><span>{it.title}</span><i aria-hidden="true" /></button></h3>
          <AnimatePresence initial={false}>
            {open === i && (
              <m.div id={`${id}-${i}`} role="region" aria-labelledby={`${id}-h${i}`} className="accordion-panel" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
                <div>{it.body}</div>
              </m.div>
            )}
          </AnimatePresence>
        </li>
      ))}
    </ol>
  );
}
