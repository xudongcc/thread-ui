import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/thread-ui/accordion";

export function AccordionExample() {
  return (
    <Accordion className="w-64">
      <AccordionItem value="access">
        <AccordionTrigger>Who has access?</AccordionTrigger>
        <AccordionContent>Workspace members</AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
