import { expect } from "storybook/test";
import { registryDocs } from "./utils/registry-docs";
import { testOnly } from "./utils/test-only";
import { ControlledMarkdownEditor } from "./examples/markdown-editor";
import implementation from "./examples/markdown-editor.tsx?raw";
import { withExampleSource } from "./utils/example-source";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { MarkdownEditor } from "@/components/thread-ui/markdown-editor";

const meta = {
  id: "components-markdowneditor",
  title: "Forms/MarkdownEditor",
  component: MarkdownEditor,
  parameters: {
    docs: {
      description: {
        component: registryDocs(
          "markdown-editor",
          "MarkdownEditor",
          "Edit Markdown directly in a document. Use MarkdownInput for a labelled form field.",
        ),
      },
      source: withExampleSource(implementation),
    },
  },
  args: {
    label: "Notes",
    value: "## Release notes\n\n- [ ] Review **changes**",
    onValueChange: () => {},
  },
  render: (args) => <ControlledMarkdownEditor {...args} />,
} satisfies Meta<typeof MarkdownEditor>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: testOnly(async ({ canvas, userEvent }) => {
    const box = await canvas.findByRole("checkbox", {}, { timeout: 5000 });
    await userEvent.click(box);
    await expect(box).toBeChecked();
    await expect(canvas.getByRole("status")).toHaveTextContent(
      "[x] Review **changes**",
    );
  }),
};
export const ReadOnly: Story = {
  args: { readOnly: true },
  play: testOnly(async ({ canvas }) => {
    const surface = await canvas.findByRole(
      "textbox",
      { name: "Notes" },
      { timeout: 5000 },
    );
    await expect(surface).toHaveAttribute("aria-readonly", "true");
    await expect(canvas.getByRole("checkbox")).toHaveAttribute(
      "aria-disabled",
      "true",
    );
  }),
};
export const WithoutCommands: Story = {
  args: { slashCommand: false, dnd: false, value: "Plain notes" },
};
