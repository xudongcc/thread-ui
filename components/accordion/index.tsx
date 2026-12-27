"use client";

import { Accordion as AccordionPrimitive } from "@base-ui/react/accordion";
import { ChevronDownIcon, ChevronUpIcon } from "lucide-react";
import { cva } from "class-variance-authority";
import { mergeClassName } from "@/components/thread-ui/common";
import { cn } from "@/lib/utils";

const accordionVariants = cva(
  "flex w-full flex-col overflow-hidden rounded-2xl border",
);
const accordionItemVariants = cva("not-last:border-b data-open:bg-muted/50");
const accordionTriggerHeaderVariants = cva("flex");
const accordionTriggerVariants = cva(
  "group/accordion-trigger relative flex flex-1 items-start justify-between gap-6 border border-transparent p-4 text-left text-sm font-medium transition-all outline-none hover:underline aria-disabled:pointer-events-none aria-disabled:opacity-50 **:data-[slot=accordion-trigger-icon]:ml-auto **:data-[slot=accordion-trigger-icon]:size-4 **:data-[slot=accordion-trigger-icon]:text-muted-foreground",
);
const accordionTriggerChevronDownIconVariants = cva(
  "pointer-events-none shrink-0 group-aria-expanded/accordion-trigger:hidden",
);
const accordionTriggerChevronUpIconVariants = cva(
  "pointer-events-none hidden shrink-0 group-aria-expanded/accordion-trigger:inline",
);
const accordionContentPanelVariants = cva(
  "overflow-hidden px-4 text-sm data-open:animate-accordion-down data-closed:animate-accordion-up",
);
const accordionContentVariants = cva(
  "h-(--accordion-panel-height) pt-0 pb-4 data-ending-style:h-0 data-starting-style:h-0 [&_a]:underline [&_a]:underline-offset-3 [&_a]:hover:text-foreground [&_p:not(:last-child)]:mb-4",
);

function Accordion({ className, ...props }: AccordionPrimitive.Root.Props) {
  return (
    <AccordionPrimitive.Root
      className={mergeClassName(accordionVariants(), className)}
      data-slot="accordion"
      {...props}
    />
  );
}

function AccordionItem({ className, ...props }: AccordionPrimitive.Item.Props) {
  return (
    <AccordionPrimitive.Item
      className={mergeClassName(accordionItemVariants(), className)}
      data-slot="accordion-item"
      {...props}
    />
  );
}

function AccordionTrigger({
  className,
  children,
  ...props
}: AccordionPrimitive.Trigger.Props) {
  return (
    <AccordionPrimitive.Header className={accordionTriggerHeaderVariants()}>
      <AccordionPrimitive.Trigger
        className={mergeClassName(accordionTriggerVariants(), className)}
        data-slot="accordion-trigger"
        {...props}
      >
        {children}
        <ChevronDownIcon
          className={accordionTriggerChevronDownIconVariants()}
          data-slot="accordion-trigger-icon"
        />
        <ChevronUpIcon
          className={accordionTriggerChevronUpIconVariants()}
          data-slot="accordion-trigger-icon"
        />
      </AccordionPrimitive.Trigger>
    </AccordionPrimitive.Header>
  );
}

function AccordionContent({
  className,
  children,
  ...props
}: AccordionPrimitive.Panel.Props) {
  return (
    <AccordionPrimitive.Panel
      data-slot="accordion-content"
      className={mergeClassName(
        accordionContentPanelVariants(),
        typeof className === "function" ? className : undefined,
      )}
      {...props}
    >
      <div
        className={cn(
          accordionContentVariants(),
          typeof className === "string" ? className : undefined,
        )}
      >
        {children}
      </div>
    </AccordionPrimitive.Panel>
  );
}

export { Accordion, AccordionItem, AccordionTrigger, AccordionContent };
