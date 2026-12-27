import { expect, waitFor, within } from "storybook/test";
import { testOnly } from "../utils/test-only";
import { registryDocs } from "../utils/registry-docs";
import { TooltipExample } from "../examples/primitives/tooltip";
import code from "../examples/primitives/tooltip.tsx?raw";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Tooltip } from "@/components/thread-ui/tooltip";

const meta = {
  title: "Primitives/Tooltip",
  component: Tooltip,
  parameters: {
    docs: {
      description: {
        component: registryDocs(
          "tooltip",
          "Tooltip, TooltipContent, TooltipProvider, TooltipTrigger",
          "Provide a short hint on focus or hover. Keep the button accessible without the hint. Use TooltipProvider to set a shared delay across a group of triggers.",
        ),
      },
    },
  },
} satisfies Meta<typeof Tooltip>;
export default meta;
export const Default: StoryObj = {
  render: TooltipExample,
  parameters: { docs: { source: { code, language: "tsx" } } },
  play: testOnly(async ({ canvas, userEvent }) => {
    await userEvent.tab();
    await expect(canvas.getByRole("button")).toHaveFocus();
    await waitFor(() =>
      expect(within(document.body).getByText("Save this draft")).toBeVisible(),
    );
    await userEvent.keyboard("{Escape}");
    await waitFor(() =>
      expect(within(document.body).queryByText("Save this draft")).toBeNull(),
    );
  }),
};
