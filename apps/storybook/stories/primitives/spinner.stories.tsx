import { expect } from "storybook/test";
import { testOnly } from "../utils/test-only";

import { registryDocs } from "../utils/registry-docs";
import { SpinnerExample } from "../examples/primitives/spinner";
import code from "../examples/primitives/spinner.tsx?raw";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Spinner } from "@/components/thread-ui/spinner";

const meta = {
  title: "Primitives/Spinner",
  component: Spinner,
  parameters: {
    docs: {
      description: {
        component: registryDocs(
          "spinner",
          "Spinner",
          "Give a standalone progress indicator a status name. Hide decorative spinners next to visible progress text.",
        ),
      },
    },
  },
} satisfies Meta<typeof Spinner>;
export default meta;
export const Default: StoryObj = {
  render: SpinnerExample,
  parameters: { docs: { source: { code, language: "tsx" } } },
  play: testOnly(async ({ canvas }) => {
    await expect(
      canvas.getByRole("status", { name: "Loading projects" }),
    ).toBeVisible();
  }),
};
