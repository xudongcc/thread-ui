"use client";

import { useState } from "react";
import { MarkdownInput } from "@/components/thread-ui/markdown-input";

export default function Example() {
  const [value, setValue] = useState("");
  return (
    <div className="w-96 max-w-full">
      <MarkdownInput
        description="Use up to 200 characters."
        dnd={false}
        error={value.length > 200 ? "Shorten the description." : undefined}
        label="Description"
        name="description"
        placeholder="Type / for commands…"
        value={value}
        onValueChange={setValue}
      />
    </div>
  );
}
