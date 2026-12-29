"use client";

import { useState } from "react";
import { MarkdownEditor } from "@/components/thread-ui/markdown-editor";

export default function Example() {
  const [value, setValue] = useState(
    "## Release notes\n\n- [ ] Review **changes**",
  );
  return (
    <div className="w-96 max-w-full">
      <MarkdownEditor
        label="Release notes"
        value={value}
        onValueChange={setValue}
      />
    </div>
  );
}
