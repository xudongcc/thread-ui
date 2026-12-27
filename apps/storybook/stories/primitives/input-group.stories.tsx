import { expect } from "storybook/test";
import { testOnly } from "../utils/test-only";

import { registryDocs } from "../utils/registry-docs";
import { InputGroupExample } from "../examples/primitives/input-group";
import code from "../examples/primitives/input-group.tsx?raw";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { InputGroup } from "@/components/thread-ui/input-group";

const meta = {
  title: "Primitives/InputGroup",
  component: InputGroup,
  parameters: {
    docs: {
      description: {
        component: registryDocs(
          "input-group",
          "InputGroup, InputGroupAddon, InputGroupInput, InputGroupText",
          "Pair an input with a unit or action. Label the input itself so the add-on stays separate from the field name.",
        ),
      },
    },
  },
} satisfies Meta<typeof InputGroup>;
export default meta;
export const Default: StoryObj = {
  render: InputGroupExample,
  parameters: { docs: { source: { code, language: "tsx" } } },
  play: testOnly(async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByText("days"));
    const input = canvas.getByRole("textbox");
    await expect(input).toHaveFocus();
    await userEvent.keyboard("12");
    await expect(input).toHaveValue("12");
  }),
};
