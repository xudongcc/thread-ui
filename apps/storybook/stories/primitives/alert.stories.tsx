import { expect } from "storybook/test";
import { testOnly } from "../utils/test-only";

import { registryDocs } from "../utils/registry-docs";
import { AlertExample } from "../examples/primitives/alert";
import code from "../examples/primitives/alert.tsx?raw";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Alert } from "@/components/thread-ui/alert";

const meta = {
  title: "Primitives/Alert",
  component: Alert,
  parameters: {
    docs: {
      description: {
        component: registryDocs(
          "alert",
          "Alert, AlertTitle, AlertDescription, AlertAction",
          "Use an alert for important feedback. Provide a clear next step and a descriptive title. Use role=status for non-urgent notices.",
        ),
      },
    },
  },
} satisfies Meta<typeof Alert>;
export default meta;
export const Default: StoryObj = {
  render: AlertExample,
  parameters: { docs: { source: { code, language: "tsx" } } },
  play: testOnly(async ({ canvas, userEvent }) => {
    await expect(canvas.getByRole("alert")).toHaveTextContent("Unable to save");
    await userEvent.click(canvas.getByRole("button", { name: "Retry" }));
    await expect(canvas.getByRole("alert")).toHaveTextContent("Saved");
  }),
};
