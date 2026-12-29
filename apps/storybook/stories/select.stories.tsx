import { expect, fn, waitFor, within } from "storybook/test";
import { testOnly } from "./utils/test-only";
import { ControlledSelectExample } from "./examples/select";
import { MultipleSelectExample } from "./examples/select-multiple";
import multipleSource from "./examples/select-multiple.tsx?raw";
import implementation from "./examples/select.tsx?raw";
import { withExampleSource } from "./utils/example-source";
import type { Meta, StoryObj } from "@storybook/react-vite";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectRoot,
  SelectTrigger,
  SelectValue,
} from "@/components/thread-ui/select";

const meta = {
  id: "components-select",
  title: "Forms/Select",
  component: Select<string>,
  decorators: [
    (Story) => (
      <div className="w-80 max-w-full">
        <Story />
      </div>
    ),
  ],
  args: {
    label: "Framework",
    placeholder: "Choose a framework",
    description: "Select the framework for your project.",
    items: [
      { label: "React", value: "react" },
      { label: "Vue", value: "vue" },
      { label: "Svelte", value: "svelte" },
    ],
    onValueChange: fn(),
  },
} satisfies Meta<typeof Select<string>>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Props API",
  play: testOnly(async ({ canvas }) => {
    const trigger = canvas.getByRole("combobox", { name: "Framework" });
    await expect(trigger).toHaveAccessibleDescription(
      "Select the framework for your project.",
    );
    await expect(trigger.getBoundingClientRect().height).toBe(32);
  }),
};
export const Selected: Story = { args: { defaultValue: "react" } };
export const Disabled: Story = { args: { disabled: true } };
export const Error: Story = {
  args: { error: "Choose a framework to continue." },
  play: testOnly(async ({ canvas }) => {
    const trigger = canvas.getByRole("combobox", { name: "Framework" });
    await expect(trigger).toHaveAttribute("aria-invalid", "true");
    await expect(trigger).toHaveAccessibleDescription(
      "Choose a framework to continue.",
    );
    await expect(canvas.getByRole("alert")).toBeVisible();
  }),
};
export const ChooseOption: Story = {
  play: testOnly(async ({ args, canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole("combobox", { name: "Framework" }));
    // The popup is portalled outside the story canvas.
    const body = within(canvasElement.ownerDocument.body);
    const option = await body.findByRole("option", { name: "Vue" });
    await expect(option.offsetHeight).toBe(36);
    await userEvent.click(option);
    await expect(canvas.getByRole("combobox")).toHaveTextContent("Vue");
    await expect(args.onValueChange).toHaveBeenCalledWith(
      "vue",
      expect.anything(),
    );
    await waitFor(() =>
      expect(body.queryByRole("listbox")).not.toBeInTheDocument(),
    );
    await expect(canvas.getByRole("combobox")).toHaveFocus();
  }),
};

export const EmptyOptions: Story = {
  args: { items: [], placeholder: "No frameworks available" },
};
export const Controlled: Story = {
  render: (args) => <ControlledSelectExample {...args} />,
  parameters: {
    docs: { source: withExampleSource(implementation) },
  },
};
export const Multiple: Story = {
  render: (args) => <MultipleSelectExample {...args} />,
  play: testOnly(async ({ canvas, canvasElement, userEvent }) => {
    const trigger = canvas.getByRole("combobox", { name: "Frameworks" });
    await userEvent.click(trigger);
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.click(await body.findByRole("option", { name: "Svelte" }));
    await expect(body.getAllByRole("option", { selected: true })).toHaveLength(
      2,
    );
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(trigger).toHaveFocus());
  }),
  parameters: { docs: { source: withExampleSource(multipleSource) } },
};
export const Compact: Story = {
  render: ({ items }) => (
    <SelectRoot defaultValue="react" items={items}>
      <SelectTrigger aria-label="Framework" size="sm">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {items.map((item) => (
          <SelectItem key={item.value} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </SelectRoot>
  ),
  play: testOnly(async ({ canvas }) => {
    await expect(
      canvas.getByRole("combobox").getBoundingClientRect().height,
    ).toBe(28);
  }),
};
