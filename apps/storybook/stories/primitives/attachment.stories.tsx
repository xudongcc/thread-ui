import { expect } from "storybook/test";
import { testOnly } from "../utils/test-only";

import { registryDocs } from "../utils/registry-docs";
import { AttachmentExample } from "../examples/primitives/attachment";
import code from "../examples/primitives/attachment.tsx?raw";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Attachment } from "@/components/thread-ui/attachment";

const meta = {
  title: "Primitives/Attachment",
  component: Attachment,
  parameters: {
    docs: {
      description: {
        component: registryDocs(
          "attachment",
          "Attachment, AttachmentContent, AttachmentDescription, AttachmentTitle",
          "Use AttachmentContent for the file name and size. Add AttachmentActions when the row provides a download or remove command.",
        ),
      },
    },
  },
} satisfies Meta<typeof Attachment>;
export default meta;
export const Default: StoryObj = {
  render: AttachmentExample,
  parameters: { docs: { source: { code, language: "tsx" } } },
  play: testOnly(async ({ canvas }) => {
    await expect(canvas.getByText("Brief.pdf")).toBeVisible();
    await expect(canvas.getByText("240 KB")).toBeVisible();
  }),
};
