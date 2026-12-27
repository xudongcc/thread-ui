import { expect, waitFor, within } from "storybook/test";
import { testOnly } from "../utils/test-only";
import { registryDocs } from "../utils/registry-docs";
import { PopoverExample } from "../examples/primitives/popover";
import code from "../examples/primitives/popover.tsx?raw";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Popover } from "@/components/thread-ui/popover";

const meta = {
  title: "Primitives/Popover",
  component: Popover,
  parameters: {
    docs: {
      description: {
        component: registryDocs(
          "popover",
          "Popover, PopoverContent, PopoverDescription, PopoverHeader, PopoverTitle, PopoverTrigger",
          "Use a popover for related content anchored to a trigger. Include a title to name the dialog.",
        ),
      },
    },
  },
} satisfies Meta<typeof Popover>;
export default meta;
export const Default: StoryObj = {
  render: PopoverExample,
  parameters: { docs: { source: { code, language: "tsx" } } },
  play: testOnly(async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole("button");
    await userEvent.click(trigger);
    await waitFor(() =>
      expect(
        within(document.body).getByRole("dialog", { name: "Project access" }),
      ).toBeVisible(),
    );
    const popup = within(document.body).getByRole("dialog");
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(popup).not.toBeInTheDocument());
    await expect(trigger).toHaveFocus();
  }),
};
