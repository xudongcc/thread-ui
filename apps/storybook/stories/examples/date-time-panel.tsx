import { useState } from "react";
import type { DateTimePanelProps } from "@/components/thread-ui/date-time-picker";

import { DateTimePanel } from "@/components/thread-ui/date-time-picker";

const pad = (value: number) => String(value).padStart(2, "0");

const formatDateTime = (date: Date, showSeconds = true) => {
  const datePart = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  const timePart = showSeconds
    ? `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
    : `${pad(date.getHours())}:${pad(date.getMinutes())}`;
  return `${datePart} ${timePart}`;
};

export function DateTimePanelExample(args: DateTimePanelProps) {
  const [date, setDate] = useState(args.selected);

  return (
    <div className="space-y-3">
      <DateTimePanel {...args} selected={date} onSelect={setDate} />
      <output aria-label="Selected date and time" className="block text-sm">
        {date
          ? formatDateTime(date, args.showSeconds)
          : "No date and time selected"}
      </output>
    </div>
  );
}

// Keep Code panel component names stable in production builds.
DateTimePanelExample.displayName = "DateTimePanelExample";
