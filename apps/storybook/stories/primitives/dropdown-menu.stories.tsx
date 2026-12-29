import { expect, waitFor, within } from "storybook/test";
import { testOnly } from "../utils/test-only";
import { registryDocs } from "../utils/registry-docs";
import { DropdownMenuExample } from "../examples/primitives/dropdown-menu";
import code from "../examples/primitives/dropdown-menu.tsx?raw";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { DropdownMenu } from "@/components/thread-ui/dropdown-menu";

const meta = {
  title: "Primitives/DropdownMenu",
  component: DropdownMenu,
  parameters: {
    docs: {
      description: {
        component: registryDocs(
          "dropdown-menu",
          "DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger",
          "Use a menu for commands. Give the trigger a visible name. Arrow keys can focus disabled items. Enter runs enabled commands. Escape returns focus to the trigger.",
        ),
      },
    },
  },
} satisfies Meta<typeof DropdownMenu>;
export default meta;
export const Default: StoryObj = {
  render: DropdownMenuExample,
  parameters: { docs: { source: { code, language: "tsx" } } },
  play: testOnly(async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole("button", { name: "Actions" });
    trigger.focus();
    await userEvent.keyboard("{ArrowDown}");
    const body = within(document.body);
    await waitFor(() => {
      expect(body.getByRole("menu")).toBeVisible();
      expect(body.getByRole("menuitem", { name: "Rename" })).toHaveFocus();
    });
    await userEvent.keyboard("{ArrowDown}");
    const disabled = body.getByRole("menuitem", { name: "Duplicate" });
    await expect(disabled).toHaveFocus();
    await expect(disabled.offsetHeight).toBe(36);
    await expect(disabled).toHaveAttribute("aria-disabled", "true");
    await userEvent.keyboard("{Enter}");
    await expect(body.getByRole("menu")).toBeVisible();
    await userEvent.keyboard("{ArrowDown}");
    await waitFor(() =>
      expect(body.getByRole("menuitem", { name: "Archive" })).toHaveFocus(),
    );
    const popup = body.getByRole("menu");
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(popup).not.toBeInTheDocument());
    await expect(trigger).toHaveFocus();
  }),
};
