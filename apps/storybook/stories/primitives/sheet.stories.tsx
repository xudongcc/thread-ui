import { expect, waitFor, within } from "storybook/test";
import { testOnly } from "../utils/test-only";
import { registryDocs } from "../utils/registry-docs";
import { SheetExample } from "../examples/primitives/sheet";
import code from "../examples/primitives/sheet.tsx?raw";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Sheet } from "@/components/thread-ui/sheet";

const meta = {
  title: "Primitives/Sheet",
  component: Sheet,
  parameters: {
    docs: {
      description: {
        component: registryDocs(
          "sheet",
          "Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger",
          "Open a side panel for a task that needs more room. Pair a title and description with the trigger. Escape dismisses the panel.",
        ),
      },
    },
  },
} satisfies Meta<typeof Sheet>;
export default meta;
export const Default: StoryObj = {
  render: SheetExample,
  parameters: { docs: { source: { code, language: "tsx" } } },
  play: testOnly(async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole("button");
    await userEvent.click(trigger);
    await waitFor(() =>
      expect(
        within(document.body).getByRole("dialog", { name: "Filter projects" }),
      ).toBeVisible(),
    );
    const popup = within(document.body).getByRole("dialog");
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(popup).not.toBeInTheDocument());
    await expect(trigger).toHaveFocus();
  }),
};
