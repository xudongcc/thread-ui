import { ClockIcon } from "lucide-react";
import { useState } from "react";
import type { TimePickerProps } from "@/components/thread-ui/time-picker";

import { Button } from "@/components/thread-ui/button";
import { TimePicker } from "@/components/thread-ui/time-picker";

export function TimePickerExample(args: TimePickerProps) {
  const [value, setValue] = useState(args.value);
  return (
    <div className="space-y-3">
      <TimePicker
        {...args}
        value={value}
        render={
          <Button variant="outline">
            <ClockIcon data-icon="inline-start" />
            {value ?? "Choose time"}
          </Button>
        }
        onValueChange={setValue}
      />
      <output aria-label="Selected time" className="block text-sm">
        {value ?? "No time selected"}
      </output>
    </div>
  );
}

// Keep Code panel component names stable in production builds.
TimePickerExample.displayName = "TimePickerExample";
