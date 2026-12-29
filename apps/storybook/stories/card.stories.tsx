import { Plus } from "lucide-react";
import { expect, waitFor, within } from "storybook/test";
import { testOnly } from "./utils/test-only";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "@/components/thread-ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/thread-ui/popover";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/thread-ui/card";

const meta = {
  id: "components-card",
  title: "Layout/Card",
  component: Card,
  render: (args) => (
    <Card
      {...args}
      aria-labelledby="workspace-title"
      className="w-full max-w-md"
      role="region"
    >
      <CardHeader>
        <CardTitle id="workspace-title">Workspace</CardTitle>
        <CardDescription>Regional preferences</CardDescription>
        <CardAction>Active</CardAction>
      </CardHeader>
      <CardContent>Language: English</CardContent>
      <CardFooter>Time zone: UTC</CardFooter>
    </Card>
  ),
} satisfies Meta<typeof Card>;
export default meta;

export const Default: StoryObj<typeof meta> = {
  play: testOnly(async ({ canvas }) => {
    const card = canvas.getByRole("region", { name: "Workspace" });
    await expect(card).not.toHaveAttribute("data-size");
    const title = canvas.getByText("Workspace").getBoundingClientRect();
    const action = canvas.getByText("Active").getBoundingClientRect();
    const description = canvas
      .getByText("Regional preferences")
      .getBoundingClientRect();
    await expect(action.top + action.height / 2).toBe(
      title.top + title.height / 2,
    );
    await expect(description.top - title.bottom).toBe(6);
    await expect(description.left).toBe(title.left);
    await expect(description.right).toBe(action.right);
    for (const slot of [
      "card-header",
      "card-title",
      "card-description",
      "card-action",
      "card-content",
      "card-footer",
    ]) {
      await expect(card.querySelector(`[data-slot="${slot}"]`)).toBeVisible();
    }
  }),
};

export const HeaderOnly: StoryObj<typeof meta> = {
  render: () => (
    <Card aria-label="Labels" className="w-72" role="region">
      <CardHeader>
        <CardTitle>Labels</CardTitle>
        <CardAction>
          <Button aria-label="Add label" size="icon-sm">
            <Plus aria-hidden />
          </Button>
        </CardAction>
      </CardHeader>
    </Card>
  ),
  play: testOnly(async ({ canvas }) => {
    const card = canvas
      .getByRole("region", { name: "Labels" })
      .getBoundingClientRect();
    const button = canvas
      .getByRole("button", { name: "Add label" })
      .getBoundingClientRect();
    await expect(canvas.getByRole("button", { name: "Add label" })).toHaveStyle(
      { backgroundColor: "rgba(0, 0, 0, 0)" },
    );
    const title = canvas.getByText("Labels").getBoundingClientRect();
    await expect(button.top - card.top).toBe(card.bottom - button.bottom);
    await expect(title.top + title.height / 2).toBe(
      button.top + button.height / 2,
    );
  }),
};

export const ActionVariants: StoryObj<typeof meta> = {
  render: () => (
    <Card>
      <CardHeader>
        <CardTitle>Labels</CardTitle>
        <CardAction>
          <Popover>
            <PopoverTrigger render={<Button size="sm" />}>
              Options
            </PopoverTrigger>
            <PopoverContent aria-label="Label options">
              <Button>Apply</Button>
            </PopoverContent>
          </Popover>
          <Button size="sm" variant="default">
            Save
          </Button>
        </CardAction>
      </CardHeader>
    </Card>
  ),
  play: testOnly(async ({ canvas, canvasElement, userEvent }) => {
    const trigger = canvas.getByRole("button", { name: "Options" });
    const primary = canvas.getByRole("button", { name: "Save" });
    await expect(trigger).toHaveStyle({ backgroundColor: "rgba(0, 0, 0, 0)" });
    const background = getComputedStyle(primary).backgroundColor;
    await expect(background).not.toBe("rgba(0, 0, 0, 0)");
    await userEvent.click(trigger);
    const apply = await within(canvasElement.ownerDocument.body).findByRole(
      "button",
      { name: "Apply" },
    );
    await expect(getComputedStyle(apply).backgroundColor).toBe(background);
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(apply).not.toBeInTheDocument());
  }),
};

export const NarrowHeader: StoryObj<typeof meta> = {
  render: () => (
    <Card className="w-64">
      <CardHeader>
        <CardTitle>Sub-issues</CardTitle>
        <CardAction>
          <Button size="sm" variant="outline">
            Add sub-issue
          </Button>
        </CardAction>
        <CardDescription>
          Track progress across all sub-issues assigned to this project.
        </CardDescription>
      </CardHeader>
    </Card>
  ),
  play: testOnly(async ({ canvas }) => {
    const title = canvas.getByText("Sub-issues").getBoundingClientRect();
    const action = canvas
      .getByRole("button", { name: "Add sub-issue" })
      .getBoundingClientRect();
    await expect(
      canvas.getByRole("button", { name: "Add sub-issue" }),
    ).toHaveClass("border-input", "bg-card", "shadow-xs");
    const description = canvas
      .getByText(/Track progress/)
      .getBoundingClientRect();
    await expect(action.top + action.height / 2).toBe(
      title.top + title.height / 2,
    );
    await expect(description.top - action.bottom).toBe(6);
    await expect(description.left).toBe(title.left);
    await expect(description.right).toBeCloseTo(action.right, 0);
    await expect(description.height).toBeGreaterThan(20);
  }),
};
