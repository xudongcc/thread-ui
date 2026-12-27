import { expect } from "storybook/test";
import { testOnly } from "../utils/test-only";

import { registryDocs } from "../utils/registry-docs";
import { AvatarExample } from "../examples/primitives/avatar";
import code from "../examples/primitives/avatar.tsx?raw";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Avatar } from "@/components/thread-ui/avatar";

const meta = {
  title: "Primitives/Avatar",
  component: Avatar,
  parameters: {
    docs: {
      description: {
        component: registryDocs(
          "avatar",
          "Avatar, AvatarFallback, AvatarGroup, AvatarGroupCount",
          "Use initials as a fallback when there is no profile image. Group related people and show a count for hidden members.",
        ),
      },
    },
  },
} satisfies Meta<typeof Avatar>;
export default meta;
export const Default: StoryObj = {
  render: AvatarExample,
  parameters: { docs: { source: { code, language: "tsx" } } },
  play: testOnly(async ({ canvas }) => {
    await expect(canvas.getByText("AL")).toBeVisible();
    await expect(canvas.getByText("+2")).toBeVisible();
  }),
};
