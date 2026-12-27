import { expect } from "storybook/test";
import { testOnly } from "../utils/test-only";

import { registryDocs } from "../utils/registry-docs";
import { SwitchExample } from "../examples/primitives/switch";
import code from "../examples/primitives/switch.tsx?raw";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Switch } from "@/components/thread-ui/switch";

const meta = {
  title: "Primitives/Switch",
  component: Switch,
  parameters: {
    docs: {
      description: {
        component: registryDocs(
          "switch",
          "Switch",
          "Wrap the control in a label. Use checked and onCheckedChange for a controlled value. Space toggles a focused control.",
        ),
      },
    },
  },
} satisfies Meta<typeof Switch>;
export default meta;
export const Default: StoryObj = {
  render: SwitchExample,
  parameters: { docs: { source: { code, language: "tsx" } } },
  play: testOnly(async ({ canvas, userEvent }) => {
    const input = canvas.getByRole("switch", { name: "Email updates" });
    await userEvent.click(input);
    await expect(input).toBeChecked();
    await expect(input).toHaveClass("ring-2");
    await userEvent.keyboard(" ");
    await expect(input).not.toBeChecked();
    await expect(input).not.toHaveClass("ring-2");
  }),
};
