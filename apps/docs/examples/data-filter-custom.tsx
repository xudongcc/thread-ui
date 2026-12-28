"use client";

import { useState } from "react";
import type {
  DataFilterField,
  DataFilterValue,
} from "@/components/thread-ui/data-filter";
import { DataFilter } from "@/components/thread-ui/data-filter";
import { Select } from "@/components/thread-ui/select";
import { DatePicker } from "@/components/thread-ui/date-picker";
import { Button } from "@/components/thread-ui/button";

const formatDate = (value: Date | string) => {
  if (typeof value === "string") return value;
  const date = value;
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");

  return `${year}-${month}-${day}`;
};

export default function DataFilterCustomExample() {
  const [value, setValue] = useState<DataFilterValue>({
    filter: {},
    query: "",
  });

  const filters: DataFilterField[] = [
    {
      field: "role",
      label: "User Role",
      type: "input",
      render: ({ field: { value, onChange } }) => (
        <Select
          placeholder="Select role"
          value={value}
          items={[
            { value: "admin", label: "Admin" },
            { value: "editor", label: "Editor" },
            { value: "viewer", label: "Viewer" },
          ]}
          onValueChange={(nextValue) => {
            onChange(nextValue ?? undefined);
          }}
        />
      ),
      renderValue: ({ value }) => {
        const roles: Record<string, string> = {
          admin: "Admin",
          editor: "Editor",
          viewer: "Viewer",
        };
        return roles[value as string] || value;
      },
    },
    {
      field: "createdAt",
      label: "Created After",
      type: "date-picker",
      render: ({ field: { value, onChange } }) => {
        const selectedValue =
          value instanceof Date || typeof value === "string"
            ? value
            : undefined;

        return (
          <DatePicker
            render={
              <Button
                className="w-full justify-start text-left font-normal"
                variant="outline"
              >
                {selectedValue ? formatDate(selectedValue) : "Pick a date"}
              </Button>
            }
            selected={
              typeof selectedValue === "string"
                ? new Date(selectedValue + "T00:00:00")
                : selectedValue
            }
            onSelect={(date) => onChange(date ? formatDate(date) : undefined)}
          />
        );
      },
      renderValue: ({ value }) => {
        const selectedValue =
          value instanceof Date || typeof value === "string"
            ? value
            : undefined;

        return selectedValue ? formatDate(selectedValue) : "";
      },
    },
  ];

  return (
    <div className="w-full space-y-4 rounded-lg border p-4">
      <DataFilter filters={filters} value={value} onChange={setValue} />
      <div className="bg-muted mt-4 rounded-md p-4 text-sm">
        <strong>Filter Output:</strong>
        <pre>{JSON.stringify(value, null, 2)}</pre>
      </div>
    </div>
  );
}
