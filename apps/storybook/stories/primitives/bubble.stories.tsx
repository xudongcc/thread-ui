import { expect } from "storybook/test";
import { testOnly } from "../utils/test-only";

import { registryDocs } from "../utils/registry-docs";
import { BubbleExample } from "../examples/primitives/bubble";
import code from "../examples/primitives/bubble.tsx?raw";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Bubble } from "@/components/thread-ui/bubble";

const meta = {
  title: "Primitives/Bubble",
  component: Bubble,
  parameters: {
    docs: {
      description: {
        component: registryDocs(
          "bubble",
          "Bubble, BubbleGroup, BubbleContent, BubbleReactions",
          "Choose a variant for each speaker. Use render on BubbleContent for a link or button and keep reactions outside the interactive content.",
        ),
      },
    },
  },
} satisfies Meta<typeof Bubble>;
export default meta;
export const Default: StoryObj = {
  render: BubbleExample,
  parameters: { docs: { source: { code, language: "tsx" } } },
  play: testOnly(async ({ canvas, userEvent }) => {
    const action = canvas.getByRole("button", { name: "Like reply" });
    await userEvent.click(action);
    await expect(action).toHaveAttribute("aria-pressed", "true");
    await expect(
      canvas.getByText("Is the release ready?").parentElement,
    ).toHaveAttribute("data-align", "end");
  }),
};
