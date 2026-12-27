import { expect } from "storybook/test";
import { testOnly } from "../utils/test-only";
import { registryDocs } from "../utils/registry-docs";
import { ButtonGroupExample } from "../examples/primitives/button-group";
import code from "../examples/primitives/button-group.tsx?raw";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { ButtonGroup } from "@/components/thread-ui/button-group";

const meta = {
  title: "Primitives/ButtonGroup",
  component: ButtonGroup,
  parameters: {
    docs: {
      description: {
        component: registryDocs(
          "button-group",
          "ButtonGroup, ButtonGroupSeparator",
          "Group related actions with an accessible name. Use a separator between commands and set orientation on the group.",
        ),
      },
    },
  },
} satisfies Meta<typeof ButtonGroup>;
export default meta;
export const Default: StoryObj = {
  render: ButtonGroupExample,
  parameters: { docs: { source: { code, language: "tsx" } } },
  play: testOnly(async ({ canvas }) => {
    await expect(canvas.getByRole("group", { name: "History" })).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Redo" })).toBeDisabled();
  }),
};
