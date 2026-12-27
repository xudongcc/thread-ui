import { expect, waitFor } from "storybook/test";
import { testOnly } from "../utils/test-only";

import { registryDocs } from "../utils/registry-docs";
import { MessageScrollerExample } from "../examples/primitives/message-scroller";
import code from "../examples/primitives/message-scroller.tsx?raw";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { MessageScroller } from "@/components/thread-ui/message-scroller";

const meta = {
  title: "Primitives/MessageScroller",
  component: MessageScroller,
  parameters: {
    docs: {
      description: {
        component: registryDocs(
          "message-scroller",
          "MessageScrollerProvider, MessageScroller, MessageScrollerViewport, MessageScrollerContent, MessageScrollerItem, MessageScrollerButton",
          "Thread UI styles the unstyled @shadcn/react message scroller. Put one viewport and one content element inside a bounded container. Keep message keys stable. Enable autoScroll to follow replies until the reader scrolls up. Earlier history preserves the reading position. Mark prompts with scrollAnchor for the last-anchor initial position, which leaves up to 64px of context above the prompt. Scroll buttons use smooth scrolling by default. Label each scroll button.",
        ),
      },
    },
  },
} satisfies Meta<typeof MessageScroller>;
export default meta;
export const Default: StoryObj = {
  render: MessageScrollerExample,
  parameters: { docs: { source: { code, language: "tsx" } } },
  play: testOnly(async ({ canvas, userEvent }) => {
    const viewport = canvas.getByRole("log").parentElement!;
    await expect(viewport.scrollTop).toBeGreaterThan(0);
    await userEvent.click(
      await canvas.findByRole("button", { name: "First update" }),
    );
    await waitFor(() => expect(viewport.scrollTop).toBe(0), { timeout: 3000 });
    await userEvent.click(
      await canvas.findByRole("button", { name: "Latest update" }),
    );
    await waitFor(
      () =>
        expect(
          viewport.scrollTop + viewport.clientHeight,
        ).toBeGreaterThanOrEqual(viewport.scrollHeight - 1),
      { timeout: 3000 },
    );
  }),
};
