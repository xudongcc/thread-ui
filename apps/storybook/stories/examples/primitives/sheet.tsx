import { Button } from "@/components/thread-ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/thread-ui/sheet";

export function SheetExample() {
  return (
    <Sheet>
      <SheetTrigger render={<Button variant="outline" />}>Filters</SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Filter projects</SheetTitle>
          <SheetDescription>Choose which projects to show.</SheetDescription>
        </SheetHeader>
      </SheetContent>
    </Sheet>
  );
}
