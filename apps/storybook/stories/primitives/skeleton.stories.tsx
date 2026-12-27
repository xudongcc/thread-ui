import { expect } from "storybook/test";
import { testOnly } from "../utils/test-only";

import { registryDocs } from "../utils/registry-docs";
import { SkeletonExample } from "../examples/primitives/skeleton";
import code from "../examples/primitives/skeleton.tsx?raw";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Skeleton } from "@/components/thread-ui/skeleton";

const meta = {
  title: "Primitives/Skeleton",
  component: Skeleton,
  parameters: {
    docs: {
      description: {
        component: registryDocs(
          "skeleton",
          "Skeleton",
          "Reserve space while content loads. Give the group a single status name and hide decorative placeholders.",
        ),
      },
    },
  },
} satisfies Meta<typeof Skeleton>;
export default meta;
export const Default: StoryObj = {
  render: SkeletonExample,
  parameters: { docs: { source: { code, language: "tsx" } } },
  play: testOnly(async ({ canvas }) => {
    await expect(
      canvas.getByRole("status", { name: "Loading profile" }),
    ).toBeVisible();
  }),
};
