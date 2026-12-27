import { expect } from "storybook/test";
import { testOnly } from "../utils/test-only";

import { registryDocs } from "../utils/registry-docs";
import { ScrollAreaExample } from "../examples/primitives/scroll-area";
import code from "../examples/primitives/scroll-area.tsx?raw";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { ScrollArea } from "@/components/thread-ui/scroll-area";

const meta = {
  title: "Primitives/ScrollArea",
  component: ScrollArea,
  parameters: {
    docs: {
      description: {
        component: registryDocs(
          "scroll-area",
          "ScrollArea",
          "Constrain the height of the root to scroll long content while the page stays in place.",
        ),
      },
    },
  },
} satisfies Meta<typeof ScrollArea>;
export default meta;
export const Default: StoryObj = {
  render: ScrollAreaExample,
  parameters: { docs: { source: { code, language: "tsx" } } },
  play: testOnly(async ({ canvas }) => {
    const viewport = canvas
      .getByRole("list")
      .closest<HTMLElement>('[data-slot="scroll-area-viewport"]')!;
    viewport.scrollTop = viewport.scrollHeight;
    await expect(viewport.scrollTop).toBeGreaterThan(0);
  }),
};
