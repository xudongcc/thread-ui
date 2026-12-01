import { CalendarClockIcon } from "lucide-react";
import { useState } from "react";
import type { DateTimePickerProps } from "@/components/thread-ui/date-time-picker";

import { Button } from "@/components/thread-ui/button";
import { DateTimePicker } from "@/components/thread-ui/date-time-picker";

const pad = (value: number) => String(value).padStart(2, "0");

const formatDateTime = (date: Date, showSeconds = true) => {
  const datePart = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  const timePart = showSeconds
    ? `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
    : `${pad(date.getHours())}:${pad(date.getMinutes())}`;
  return `${datePart} ${timePart}`;
};

export function DateTimePickerExample(args: DateTimePickerProps) {
  const [date, setDate] = useState(args.selected);
  const formatted = date ? formatDateTime(date, args.showSeconds) : undefined;

  return (
    <div className="space-y-3">
      <DateTimePicker
        {...args}
        selected={date}
        render={
          <Button variant="outline">
            <CalendarClockIcon data-icon="inline-start" />
            {formatted ?? "Choose date and time"}
          </Button>
        }
        onSelect={setDate}
      />
      <output aria-label="Selected date and time" className="block text-sm">
        {formatted ?? "No date and time selected"}
      </output>
    </div>
  );
}

// Keep Code panel component names stable in production builds.
DateTimePickerExample.displayName = "DateTimePickerExample";
