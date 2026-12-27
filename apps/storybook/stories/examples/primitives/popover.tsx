import { Button } from "@/components/thread-ui/button";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/thread-ui/popover";

export function PopoverExample() {
  return (
    <Popover>
      <PopoverTrigger render={<Button variant="outline" />}>
        Details
      </PopoverTrigger>
      <PopoverContent>
        <PopoverHeader>
          <PopoverTitle>Project access</PopoverTitle>
          <PopoverDescription>Only members can edit.</PopoverDescription>
        </PopoverHeader>
      </PopoverContent>
    </Popover>
  );
}
