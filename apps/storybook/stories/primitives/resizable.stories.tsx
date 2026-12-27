import { expect, waitFor } from "storybook/test";
import { testOnly } from "../utils/test-only";

import { registryDocs } from "../utils/registry-docs";
import { ResizablePanelGroupExample } from "../examples/primitives/resizable";
import code from "../examples/primitives/resizable.tsx?raw";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { ResizablePanelGroup } from "@/components/thread-ui/resizable";

const meta = {
  title: "Primitives/Resizable",
  component: ResizablePanelGroup,
  parameters: {
    docs: {
      description: {
        component: registryDocs(
          "resizable",
          "ResizableHandle, ResizablePanel, ResizablePanelGroup",
          "Put a handle between panels. Adjust the split with the pointer or arrow keys when the separator has focus.",
        ),
      },
    },
  },
} satisfies Meta<typeof ResizablePanelGroup>;
export default meta;
export const Default: StoryObj = {
  render: ResizablePanelGroupExample,
  parameters: { docs: { source: { code, language: "tsx" } } },
  play: testOnly(async ({ canvas, userEvent }) => {
    const handle = canvas.getByRole("separator");
    handle.focus();
    const before = handle.getBoundingClientRect().x;
    await userEvent.keyboard("{ArrowRight}");
    await waitFor(() =>
      expect(handle.getBoundingClientRect().x).toBeGreaterThan(before),
    );
  }),
};
