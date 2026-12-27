import { expect } from "storybook/test";
import { testOnly } from "../utils/test-only";

import { registryDocs } from "../utils/registry-docs";
import { TabsExample } from "../examples/primitives/tabs";
import code from "../examples/primitives/tabs.tsx?raw";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Tabs } from "@/components/thread-ui/tabs";

const meta = {
  title: "Primitives/Tabs",
  component: Tabs,
  parameters: {
    docs: {
      description: {
        component: registryDocs(
          "tabs",
          "Tabs, TabsContent, TabsList, TabsTrigger",
          "Match trigger and panel values. Label the list and use arrow keys to move between tabs.",
        ),
      },
    },
  },
} satisfies Meta<typeof Tabs>;
export default meta;
export const Default: StoryObj = {
  render: TabsExample,
  parameters: { docs: { source: { code, language: "tsx" } } },
  play: testOnly(async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("tab", { name: "Code" }));
    await expect(
      canvas.getByRole("tabpanel", { name: "Code" }),
    ).toHaveTextContent("Source");
  }),
};
