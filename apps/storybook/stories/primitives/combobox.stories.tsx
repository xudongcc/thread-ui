import { expect, waitFor, within } from "storybook/test";
import { testOnly } from "../utils/test-only";

import { registryDocs } from "../utils/registry-docs";
import { ComboboxExample } from "../examples/primitives/combobox";
import code from "../examples/primitives/combobox.tsx?raw";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Combobox } from "@/components/thread-ui/combobox";

const meta = {
  title: "Primitives/Combobox",
  component: Combobox,
  parameters: {
    docs: {
      description: {
        component: registryDocs(
          "combobox",
          "Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList",
          "Filter a collection by typing. Pass the source array to items and render the filtered items inside the list. With multiple selections, ComboboxChip names its remove button from text children. Pass removeLabel for rich content.",
        ),
      },
    },
  },
} satisfies Meta<typeof Combobox>;
export default meta;
export const Default: StoryObj = {
  render: ComboboxExample,
  parameters: { docs: { source: { code, language: "tsx" } } },
  play: testOnly(async ({ canvas, userEvent }) => {
    const input = canvas.getByRole("combobox", { name: "City" });
    await userEvent.type(input, "Lis");
    const body = within(document.body);
    const option = await body.findByRole("option", { name: "Lisbon" });
    await expect(option.offsetHeight).toBe(36);
    await userEvent.click(option);
    await waitFor(() => expect(body.queryByRole("listbox")).toBeNull());
    await expect(input).toHaveValue("Lisbon");
  }),
};
