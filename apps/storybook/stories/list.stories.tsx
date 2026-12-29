import { Languages, UserRound } from "lucide-react";
import { useState } from "react";
import { expect, waitFor, within } from "storybook/test";
import { testOnly } from "./utils/test-only";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  List,
  ListItem,
  ListItemValue,
  ListSelect,
} from "@/components/thread-ui/list";
import { Card, CardContent } from "@/components/thread-ui/card";
import { Switch } from "@/components/thread-ui/switch";

const meta = {
  id: "components-list",
  title: "Display/List",
  component: List,
} satisfies Meta<typeof List>;
export default meta;
type Story = StoryObj;

const languages = [
  { value: "en", label: "English" },
  { value: "zh", label: "中文" },
];

function Preferences() {
  const [language, setLanguage] = useState("en");
  return (
    <Card flush className="w-80 max-w-full">
      <List aria-label="Preferences">
        <ListItem
          actions={<ListItemValue>Alex</ListItemValue>}
          icon={<UserRound />}
          render={<a href="#profile" />}
        >
          Profile
        </ListItem>
        <ListSelect
          description="Choose a display language."
          icon={<Languages />}
          items={languages}
          label="Language"
          value={language}
          onValueChange={(next) => {
            if (next !== null) setLanguage(next);
          }}
        />
        <ListSelect
          disabled
          items={languages}
          label="Default language"
          value="en"
        />
        <ListItem actions={<Switch aria-label="Notifications" />}>
          Notifications
        </ListItem>
      </List>
    </Card>
  );
}

export const Settings: Story = {
  render: () => <Preferences />,
  play: testOnly(async ({ canvas, canvasElement, userEvent }) => {
    const body = within(canvasElement.ownerDocument.body);
    const list = canvas.getByRole("list", { name: "Preferences" });
    const card = list.parentElement!;
    await expect(card).toHaveAttribute("data-slot", "card");
    await expect(list.getBoundingClientRect().height).toBe(
      card.getBoundingClientRect().height,
    );
    await expect(canvas.getAllByRole("listitem")).toHaveLength(4);
    await expect(canvas.getByRole("link", { name: /Profile/ })).toHaveAttribute(
      "href",
      "#profile",
    );
    const row = canvas.getByRole("combobox", { name: "Language" });
    await expect(row).toHaveAccessibleDescription("Choose a display language.");
    await expect(
      canvas.getByRole("combobox", { name: "Default language" }),
    ).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(canvas.getByText("Choose a display language."));
    await body.findByRole("listbox");
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(row).toHaveFocus());
    await userEvent.keyboard("{Enter}");
    const current = await body.findByRole("option", { name: "English" });
    await waitFor(() => expect(current).toHaveFocus());
    await expect(current.offsetHeight).toBe(36);
    const options = current.parentElement!;
    await expect(options).toHaveStyle({ padding: "4px" });
    await expect(options.offsetHeight).toBe(2 * 36 + 8);
    await userEvent.keyboard("{ArrowDown}{Enter}");
    await waitFor(() => expect(row).toHaveTextContent("中文"));
    await waitFor(() => expect(row).toHaveFocus());
    const toggle = canvas.getByRole("switch");
    await userEvent.click(toggle);
    await expect(toggle).toBeChecked();
  }),
};

export const DataRows: Story = {
  render: () => (
    <List
      aria-label="People"
      className="w-72"
      items={[
        {
          id: "owner",
          title: "Alexandria@example.long-domain-name.test",
          description:
            "Manage access to this workspace and review the current owner's permissions for all existing projects.",
          actions: <ListItemValue>Owner</ListItemValue>,
          render: <a href="#owner" />,
        },
        { id: "team", title: "Product team", description: "6 people" },
      ]}
    />
  ),
  play: testOnly(async ({ canvas }) => {
    const list = canvas.getByRole("list");
    await expect(canvas.getAllByRole("listitem")).toHaveLength(2);
    const title = canvas.getByText(/Alexandria/);
    const hint = canvas.getByText(/Manage access/);
    await expect(title.scrollWidth).toBeGreaterThan(title.clientWidth);
    await expect(hint.scrollWidth).toBeGreaterThan(hint.clientWidth);
    await expect(list).toHaveAttribute("data-slot", "list");
    await expect(list.closest('[data-slot="card"]')).toBeNull();
    await expect(list.scrollWidth).toBeLessThanOrEqual(list.clientWidth);
  }),
};

export const LongMenu: Story = {
  render: () => (
    <List aria-label="Regional preferences" className="w-72">
      <ListSelect
        label="Time zone"
        value="UTC"
        items={["UTC", ...Intl.supportedValuesOf("timeZone")].map((value) => ({
          value,
          label: value,
        }))}
      />
    </List>
  ),
  play: testOnly(async ({ canvas, canvasElement, userEvent }) => {
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.click(canvas.getByRole("combobox"));
    const list = await body.findByRole("listbox");
    const popup = list.closest('[data-slot="select-content"]')!;
    const checkArrow = async (direction: "up" | "down") => {
      await waitFor(async () => {
        const arrow = popup.querySelector(
          `[data-slot="select-scroll-${direction}-button"]`,
        );
        await expect(arrow).toBeVisible();
        const edge = direction === "up" ? "top" : "bottom";
        const offset =
          arrow!.getBoundingClientRect()[edge] -
          popup.getBoundingClientRect()[edge];
        await expect(Math.abs(offset)).toBeLessThan(1);
      });
    };
    await checkArrow("down");
    list.scrollTop = list.scrollHeight;
    await checkArrow("up");
    await userEvent.keyboard("{Escape}");
  }),
};

export const Plain: Story = {
  render: () => (
    <Card className="w-80 max-w-full">
      <CardContent>
        <List aria-label="Alerts" className="[--list-inset:0px]">
          <ListItem actions={<Switch aria-label="Mentions" />}>
            Mentions
          </ListItem>
          <ListItem actions={<Switch aria-label="Replies" />}>Replies</ListItem>
        </List>
      </CardContent>
    </Card>
  ),
  play: testOnly(async ({ canvas, canvasElement, userEvent }) => {
    await expect(
      canvasElement.querySelectorAll('[data-slot="card"]'),
    ).toHaveLength(1);
    const toggle = canvas.getByRole("switch", { name: "Replies" });
    await userEvent.click(toggle);
    await expect(toggle).toBeChecked();
  }),
};
