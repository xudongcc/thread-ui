import { expect } from "storybook/test";
import { testOnly } from "../utils/test-only";

import { registryDocs } from "../utils/registry-docs";
import { AccordionExample } from "../examples/primitives/accordion";
import code from "../examples/primitives/accordion.tsx?raw";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Accordion } from "@/components/thread-ui/accordion";

const meta = {
  title: "Primitives/Accordion",
  component: Accordion,
  parameters: {
    docs: {
      description: {
        component: registryDocs(
          "accordion",
          "Accordion, AccordionContent, AccordionItem, AccordionTrigger",
          "Group expandable sections. Give each item a stable value and a short trigger label.",
        ),
      },
    },
  },
} satisfies Meta<typeof Accordion>;
export default meta;
export const Default: StoryObj = {
  render: AccordionExample,
  parameters: { docs: { source: { code, language: "tsx" } } },
  play: testOnly(async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole("button");
    await userEvent.click(trigger);
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await expect(canvas.getByText("Workspace members")).toBeVisible();
  }),
};
