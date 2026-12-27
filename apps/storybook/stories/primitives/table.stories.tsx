import { expect } from "storybook/test";
import { testOnly } from "../utils/test-only";

import { registryDocs } from "../utils/registry-docs";
import { TableExample } from "../examples/primitives/table";
import code from "../examples/primitives/table.tsx?raw";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Table } from "@/components/thread-ui/table";

const meta = {
  title: "Primitives/Table",
  component: Table,
  parameters: {
    docs: {
      description: {
        component: registryDocs(
          "table",
          "Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow",
          "Use a caption for the accessible table name and column headers for structured values. For sorting and selection use DataTable.",
        ),
      },
    },
  },
} satisfies Meta<typeof Table>;
export default meta;
export const Default: StoryObj = {
  render: TableExample,
  parameters: { docs: { source: { code, language: "tsx" } } },
  play: testOnly(async ({ canvas }) => {
    await expect(
      canvas.getByRole("table", { name: "Active projects" }),
    ).toBeVisible();
    await expect(canvas.getAllByRole("columnheader")).toHaveLength(2);
  }),
};
