"use client";

import { useId, useState, type ReactNode } from "react";
import { ChevronDownIcon } from "./Icons";
import styles from "./Accordion.module.css";

export type AccordionItem = { question: string; answer: ReactNode };

/**
 * FAQ accordion following the WAI-ARIA accordion pattern: each question is
 * a real <button> inside a heading, with aria-expanded and aria-controls.
 * Several panels can be open at once so readers can compare answers.
 */
export function Accordion({
  items,
  headingLevel = 3,
  defaultOpen = [],
}: {
  items: AccordionItem[];
  headingLevel?: 2 | 3 | 4;
  defaultOpen?: number[];
}) {
  const baseId = useId();
  const [open, setOpen] = useState<Set<number>>(() => new Set(defaultOpen));
  const Heading = `h${headingLevel}` as const;

  const toggle = (index: number) =>
    setOpen((current) => {
      const next = new Set(current);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });

  return (
    <div className={styles.accordion}>
      {items.map((item, index) => {
        const isOpen = open.has(index);
        const buttonId = `${baseId}-q${index}`;
        const panelId = `${baseId}-a${index}`;
        return (
          <div key={item.question} className={styles.item} data-open={isOpen || undefined}>
            <Heading className={styles.heading}>
              <button
                id={buttonId}
                type="button"
                className={styles.trigger}
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggle(index)}
              >
                <span>{item.question}</span>
                <span className={styles.icon}>
                  <ChevronDownIcon size={20} />
                </span>
              </button>
            </Heading>
            <div id={panelId} role="region" aria-labelledby={buttonId} className={styles.panel} hidden={!isOpen}>
              <div className={styles.answer}>{item.answer}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
