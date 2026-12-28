import { expect, userEvent, waitFor } from "storybook/test";
import { SaveBarFormExample } from "./examples/save-bar-form";
import formSource from "./examples/save-bar-form.tsx?raw";
import { SaveBarExample } from "./examples/save-bar";
import implementation from "./examples/save-bar.tsx?raw";
import { withExampleSource } from "./utils/example-source";
import { testOnly } from "./utils/test-only";
import type { Meta, StoryObj } from "@storybook/react-vite";

const meta = {
  id: "components-save-bar",
  title: "Actions/SaveBar",
  component: SaveBarExample,
  args: {
    pending: false,
    destructive: false,
    label: "Unsaved changes",
    discardLabel: "Discard",
    saveLabel: "Save",
  },
  parameters: {
    layout: "fullscreen",
    docs: {
      source: withExampleSource(implementation),
      story: { inline: false, height: "420px" },
    },
  },
} satisfies Meta<typeof SaveBarExample>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: testOnly(async ({ canvas }) => {
    const input = canvas.getByRole("textbox", { name: "Name" });
    await userEvent.click(
      await canvas.findByRole("button", { name: "Discard" }),
    );
    await expect(input).toHaveValue("Oak Studio");
    await expect(canvas.queryByRole("button", { name: "Save" })).toBeNull();
    await userEvent.type(input, " East");
    await userEvent.click(await canvas.findByRole("button", { name: "Save" }));
    await expect(canvas.queryByRole("button", { name: "Save" })).toBeNull();
    await userEvent.type(input, " draft");
    await userEvent.click(
      await canvas.findByRole("button", { name: "Discard" }),
    );
    await expect(input).toHaveValue("Oak Studio East");
  }),
};

export const Pending: Story = {
  args: {
    pending: true,
    label: "正在保存",
    saveLabel: "保存",
    discardLabel: "放弃",
  },
  globals: { locale: "zh" },
  play: testOnly(async ({ canvas }) => {
    const save = await canvas.findByRole("button", { name: "保存" });
    await expect(save).toBeDisabled();
    await expect(save).toHaveAttribute("aria-busy", "true");
    await expect(canvas.getByRole("button", { name: "放弃" })).toBeDisabled();
  }),
};

export const TanStackForm: Story = {
  name: "TanStack Form",
  render: () => <SaveBarFormExample />,
  globals: { locale: "zh" },
  parameters: { docs: { source: withExampleSource(formSource) } },
  play: testOnly(async ({ canvas }) => {
    const input = canvas.getByRole("textbox", { name: "Name" });
    const bar = () => canvas.queryByRole("region", { name: "有未保存的更改" });
    await expect(bar()).toBeNull();
    await userEvent.type(input, "X");
    await expect(bar()).toBeVisible();
    await userEvent.keyboard("{Backspace}");
    await expect(bar()).toBeNull();
    await userEvent.type(input, " West");
    const save = canvas.getByRole("button", { name: "保存" });
    const discard = canvas.getByRole("button", { name: "放弃更改" });
    await userEvent.click(save);
    await expect(save).toBeDisabled();
    await expect(discard).toBeDisabled();
    await waitFor(() => expect(bar()).toBeNull(), { timeout: 3000 });
    await expect(input).toHaveValue("Oak Studio West");
    await userEvent.type(input, " draft");
    await userEvent.click(canvas.getByRole("button", { name: "放弃更改" }));
    await expect(input).toHaveValue("Oak Studio West");
    await expect(bar()).toBeNull();
  }),
};
