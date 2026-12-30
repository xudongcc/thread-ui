import { expect, screen, userEvent } from "storybook/test";
import { testOnly } from "./utils/test-only";
import { registryDocs } from "./utils/registry-docs";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { StatusBadge } from "@/components/thread-ui/status-badge";

const meta = {
  title: "Display/StatusBadge",
  component: StatusBadge,
  args: { children: "Uploading", color: "blue", progress: 54 },
  argTypes: {
    progress: { control: { type: "range", min: 0, max: 100, step: 0.5 } },
  },
  parameters: {
    docs: {
      description: {
        component: registryDocs(
          "status-badge",
          "StatusBadge",
          "Omit progress to show only the status. Pass a percentage to show a ring and reveal the value on hover, focus or tap.",
        ),
      },
    },
  },
} satisfies Meta<typeof StatusBadge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: testOnly(async ({ canvas }) => {
    await expect(canvas.getByRole("progressbar")).toHaveAttribute(
      "aria-valuenow",
      "54",
    );
    await userEvent.hover(canvas.getByText("Uploading"));
    await expect(await screen.findByRole("tooltip")).toHaveTextContent("54%");
    await userEvent.keyboard("{Escape}");
  }),
};

export const States: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-3">
      <StatusBadge>Draft</StatusBadge>
      <StatusBadge progress={0}>Queued</StatusBadge>
      <StatusBadge color="blue" progress={54}>
        Uploading
      </StatusBadge>
      <StatusBadge color="green" progress={100}>
        Complete
      </StatusBadge>
    </div>
  ),
  play: testOnly(async ({ canvas }) => {
    await expect(canvas.getByText("Draft").querySelector("svg")).toBeNull();
    await expect(canvas.getAllByRole("progressbar")[0]).toHaveAttribute(
      "aria-valuenow",
      "0",
    );
  }),
};
