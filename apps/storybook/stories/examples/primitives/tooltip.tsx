import { Button } from "@/components/thread-ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/thread-ui/tooltip";

export function TooltipExample() {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger render={<Button variant="outline" />}>
          Save
        </TooltipTrigger>
        <TooltipContent>Save this draft</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
