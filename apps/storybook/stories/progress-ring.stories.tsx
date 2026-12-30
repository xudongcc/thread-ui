import { expect } from "storybook/test";
import { testOnly } from "./utils/test-only";
import { registryDocs } from "./utils/registry-docs";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { ProgressRing } from "@/components/thread-ui/progress-ring";

const meta = {
  title: "Feedback/ProgressRing",
  component: ProgressRing,
  args: { value: 54, "aria-label": "Upload progress" },
  argTypes: {
    value: { control: { type: "range", min: 0, max: 100, step: 0.5 } },
    size: { control: "select", options: ["sm", "default", "lg"] },
  },
  parameters: {
    docs: {
      description: {
        component: registryDocs(
          "progress-ring",
          "ProgressRing",
          "Pass a percentage from 0 to 100. Use null for unknown progress. Give the ring an accessible name that identifies the task.",
        ),
      },
    },
  },
} satisfies Meta<typeof ProgressRing>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: testOnly(async ({ canvas }) => {
    const ring = canvas.getByRole("progressbar", { name: "Upload progress" });
    await expect(ring).toHaveAttribute("aria-valuenow", "54");
    await expect(ring).toHaveStyle({ width: "16px" });
  }),
};

export const States: Story = {
  render: () => (
    <div className="flex items-center gap-4">
      <ProgressRing aria-label="Queued" color="gray" size="sm" value={0} />
      <ProgressRing aria-label="Uploading" color="blue" value={54.5} />
      <ProgressRing aria-label="Complete" color="green" size="lg" value={100} />
      <ProgressRing aria-label="Preparing" value={null} />
    </div>
  ),
  play: testOnly(async ({ canvas }) => {
    const ring = (name: string) => canvas.getByRole("progressbar", { name });
    await expect(ring("Queued")).toHaveAttribute("aria-valuenow", "0");
    await expect(ring("Uploading")).toHaveAttribute("aria-valuenow", "54.5");
    await expect(
      ring("Uploading").querySelector("circle:last-child"),
    ).toHaveAttribute("stroke-dasharray", "54.5 100");
    await expect(ring("Complete")).toHaveAttribute("aria-valuenow", "100");
    await expect(ring("Preparing")).not.toHaveAttribute("aria-valuenow");
  }),
};
