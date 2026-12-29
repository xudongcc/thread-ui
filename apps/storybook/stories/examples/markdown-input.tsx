import { useState } from "react";
import type { MarkdownInputProps } from "@/components/thread-ui/markdown-input";
import { MarkdownInput } from "@/components/thread-ui/markdown-input";

export function ControlledMarkdownInput(args: MarkdownInputProps) {
  const [value, setValue] = useState(args.value);
  return (
    <form className="w-96 max-w-full space-y-4">
      <MarkdownInput {...args} value={value} onValueChange={setValue} />
    </form>
  );
}
ControlledMarkdownInput.displayName = "ControlledMarkdownInput";
