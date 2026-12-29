import { expect } from "storybook/test";
import { registryDocs } from "./utils/registry-docs";
import { testOnly } from "./utils/test-only";
import { ControlledMarkdownInput } from "./examples/markdown-input";
import implementation from "./examples/markdown-input.tsx?raw";
import { withExampleSource } from "./utils/example-source";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { MarkdownInput } from "@/components/thread-ui/markdown-input";

const meta = {
  id: "components-markdowninput",
  title: "Forms/MarkdownInput",
  component: MarkdownInput,
  parameters: {
    docs: {
      description: {
        component: registryDocs(
          "markdown-input",
          "MarkdownInput",
          "Use for Markdown with a visible label and validation feedback. Pass name to include the current Markdown in FormData.",
        ),
      },
      source: withExampleSource(implementation),
    },
  },
  args: {
    label: "Description",
    name: "description",
    dnd: false,
    description: "Type / on a blank line for commands.",
    value: "Draft **release**",
    onValueChange: () => {},
  },
  render: (args) => <ControlledMarkdownInput {...args} />,
} satisfies Meta<typeof MarkdownInput>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: testOnly(async ({ canvas }) => {
    const surface = await canvas.findByRole(
      "textbox",
      { name: "Description" },
      { timeout: 5000 },
    );
    await expect(surface).toHaveAccessibleDescription(
      "Type / on a blank line for commands.",
    );
    await expect(surface.querySelector("strong")).toHaveTextContent("release");
    await expect(
      new FormData(surface.closest("form")!).get("description"),
    ).toBe("Draft **release**");
  }),
};
export const Disabled: Story = {
  args: { disabled: true },
  play: testOnly(async ({ canvas }) => {
    const surface = await canvas.findByRole("textbox", {}, { timeout: 5000 });
    await expect(surface).toHaveAttribute("aria-disabled", "true");
    await expect(
      new FormData(surface.closest("form")!).has("description"),
    ).toBe(false);
  }),
};
export const Error: Story = {
  args: { error: "Check the description." },
  play: testOnly(async ({ canvas }) => {
    const surface = await canvas.findByRole("textbox", {}, { timeout: 5000 });
    await expect(surface).toHaveAttribute("aria-invalid", "true");
    await expect(surface).toHaveAccessibleDescription("Check the description.");
    await expect(
      canvas.queryByText("Type / on a blank line for commands."),
    ).not.toBeInTheDocument();
  }),
};
