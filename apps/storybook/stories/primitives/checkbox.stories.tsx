import { expect } from "storybook/test";
import { testOnly } from "../utils/test-only";

import { registryDocs } from "../utils/registry-docs";
import { CheckboxExample } from "../examples/primitives/checkbox";
import code from "../examples/primitives/checkbox.tsx?raw";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Checkbox } from "@/components/thread-ui/checkbox";

const meta = {
  title: "Primitives/Checkbox",
  component: Checkbox,
  parameters: {
    docs: {
      description: {
        component: registryDocs(
          "checkbox",
          "Checkbox",
          "Wrap the control in a label. Use checked and onCheckedChange for a controlled value. Space toggles a focused control.",
        ),
      },
    },
  },
} satisfies Meta<typeof Checkbox>;
export default meta;
export const Default: StoryObj = {
  render: CheckboxExample,
  parameters: { docs: { source: { code, language: "tsx" } } },
  play: testOnly(async ({ canvas, userEvent }) => {
    const input = canvas.getByRole("checkbox", { name: "Email updates" });
    await userEvent.click(input);
    await expect(input).toBeChecked();
    await userEvent.keyboard(" ");
    await expect(input).not.toBeChecked();
  }),
};
