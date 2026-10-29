"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import type { FaqItem } from "@/lib/faq-content";
import { cn } from "@/lib/utils";

type FaqAccordionProps = {
  items: FaqItem[];
  className?: string;
  /** Larger typography for the dedicated FAQ page */
  prominent?: boolean;
};

export function FaqAccordion({
  items,
  className,
  prominent = false,
}: FaqAccordionProps) {
  if (items.length === 0) return null;

  return (
    <Accordion multiple className={cn("w-full", className)}>
      {items.map((item) => (
        <AccordionItem
          key={item.id}
          value={item.id}
          className="border-border/80 data-open:border-primary/35"
        >
          <AccordionTrigger
            className={cn(
              "py-5 hover:no-underline",
              prominent
                ? "font-display text-base font-medium tracking-normal md:text-lg"
                : "text-sm font-medium md:text-base",
            )}
          >
            <span className="pr-6 text-foreground">{item.question}</span>
          </AccordionTrigger>
          <AccordionContent
            className={cn(
              "text-muted-foreground",
              prominent ? "pb-5 text-sm leading-relaxed md:text-base" : "text-sm leading-relaxed",
            )}
          >
            <p>{item.answer}</p>
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
