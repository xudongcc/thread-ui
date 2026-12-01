import { useState } from "react";
import type { TimePanelProps } from "@/components/thread-ui/time-picker";

import { TimePanel } from "@/components/thread-ui/time-picker";

export function TimePanelExample(args: TimePanelProps) {
  const [value, setValue] = useState(args.value);
  return (
    <div className="space-y-3">
      <TimePanel {...args} value={value} onValueChange={setValue} />
      <output aria-label="Selected time" className="block text-sm">
        {value ?? "No time selected"}
      </output>
    </div>
  );
}

// Keep Code panel component names stable in production builds.
TimePanelExample.displayName = "TimePanelExample";
