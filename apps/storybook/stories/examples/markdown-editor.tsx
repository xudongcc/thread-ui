import { useState } from "react";
import type { MarkdownEditorProps } from "@/components/thread-ui/markdown-editor";
import { MarkdownEditor } from "@/components/thread-ui/markdown-editor";

export function ControlledMarkdownEditor(args: MarkdownEditorProps) {
  const [value, setValue] = useState(args.value);
  return (
    <div className="w-96 max-w-full space-y-4">
      <MarkdownEditor {...args} value={value} onValueChange={setValue} />
      <output className="block text-sm whitespace-pre-wrap">{value}</output>
    </div>
  );
}
ControlledMarkdownEditor.displayName = "ControlledMarkdownEditor";
