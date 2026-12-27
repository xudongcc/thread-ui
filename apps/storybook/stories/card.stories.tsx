import { expect } from "storybook/test";
import { testOnly } from "./utils/test-only";
import type { Meta, StoryObj } from "@storybook/react-vite";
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
