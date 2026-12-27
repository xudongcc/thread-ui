import { expect } from "storybook/test";
import { testOnly } from "../utils/test-only";

import { registryDocs } from "../utils/registry-docs";
import { SidebarExample } from "../examples/primitives/sidebar";
import code from "../examples/primitives/sidebar.tsx?raw";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Sidebar } from "@/components/thread-ui/sidebar";

const meta = {
  title: "Primitives/Sidebar",
  component: Sidebar,
  parameters: {
    docs: {
      description: {
        component: registryDocs(
          "sidebar",
          "Sidebar, SidebarContent, SidebarGroup, SidebarGroupLabel, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider",
          'Place Sidebar inside SidebarProvider. Use `collapsible="none"` for a fixed panel. See Layout for responsive navigation and mobile toggling.',
        ),
      },
    },
  },
} satisfies Meta<typeof Sidebar>;
export default meta;
export const Default: StoryObj = {
  render: SidebarExample,
  parameters: { docs: { source: { code, language: "tsx" } } },
  play: testOnly(async ({ canvas, userEvent }) => {
    await expect(
      canvas.getByRole("button", { name: "Projects" }),
    ).toHaveAttribute("data-active");
    await userEvent.tab();
    await expect(
      canvas.getByRole("button", { name: "Projects" }),
    ).toHaveFocus();
  }),
};
