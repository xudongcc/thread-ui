import { expect } from "storybook/test";
import { testOnly } from "../utils/test-only";

import { registryDocs } from "../utils/registry-docs";
import { MessageExample } from "../examples/primitives/message";
import code from "../examples/primitives/message.tsx?raw";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Message } from "@/components/thread-ui/message";

const meta = {
  title: "Primitives/Message",
  component: Message,
  parameters: {
    docs: {
      description: {
        component: registryDocs(
          "message",
          "Message, MessageGroup, MessageAvatar, MessageContent, MessageHeader, MessageFooter",
          "Group messages in reading order. Set align to end for outgoing messages and identify each speaker in text.",
        ),
      },
    },
  },
} satisfies Meta<typeof Message>;
export default meta;
export const Default: StoryObj = {
  render: MessageExample,
  parameters: { docs: { source: { code, language: "tsx" } } },
  play: testOnly(async ({ canvas }) => {
    await expect(canvas.getByText("Alex Chen")).toBeVisible();
    await expect(
      canvas.getByText("Approved.").closest('[data-slot="message"]'),
    ).toHaveAttribute("data-align", "end");
  }),
};
