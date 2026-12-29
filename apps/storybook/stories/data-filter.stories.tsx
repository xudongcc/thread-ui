import { expect, waitFor, within } from "storybook/test";
import { testOnly } from "./utils/test-only";
import { SavedViewsExample } from "./examples/data-filter-views";
import viewsSource from "./examples/data-filter-views.tsx?raw";
import { FilterExample } from "./examples/data-filter-shared";
import { filters } from "./examples/data-filter";
import { noFilters } from "./examples/data-filter-search";
import { asyncFilters } from "./examples/data-filter-async";
import { customFilters } from "./examples/data-filter-custom-value";
import { FilterItemExample } from "./examples/data-filter-item";
import { CustomFilterItemExample } from "./examples/data-filter-custom-item";
import sharedSource from "./examples/data-filter-shared.tsx?raw";
import searchSource from "./examples/data-filter-search.tsx?raw";
import asyncSource from "./examples/data-filter-async.tsx?raw";
import customValueSource from "./examples/data-filter-custom-value.tsx?raw";
import itemSource from "./examples/data-filter-item.tsx?raw";
import customItemSource from "./examples/data-filter-custom-item.tsx?raw";
import implementation from "./examples/data-filter.tsx?raw";
import {
  withExampleParameters,
  withExampleSource,
} from "./utils/example-source";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { DataFilter } from "@/components/thread-ui/data-filter";

function filterParameters(source: string) {
  return withExampleParameters(
    source,
    { filters, asyncFilters, customFilters, noFilters },
    ["filters"],
    { "./data-filter-shared": sharedSource },
  );
}
const exampleParameters = filterParameters(implementation);

const meta = {
  id: "components-datafilter",
  title: "Data/DataFilter",
  component: DataFilter,
  args: { filters, search: { placeholder: "Search projects..." } },
  // Custom editor/filter functions are fixed fixtures; other props remain editable.
  argTypes: { value: { control: false }, filters: { control: false } },
  parameters: {
    ...exampleParameters,
    layout: "padded",
    docs: {
      ...exampleParameters.docs,
      description: {
        component:
          "Search, typed filter chips, and sorting in one toolbar. Search updates after 500 ms of inactivity. Enter, blur, and clearing the input apply immediately. These examples show the resulting query object below the controls.",
      },
    },
  },
  render: (args) => <FilterExample {...args} />,
} satisfies Meta<typeof DataFilter>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {
  name: "Props API",
};
export const SavedViews: Story = {
  parameters: { docs: { source: withExampleSource(viewsSource) } },
  render: () => <SavedViewsExample />,
  play: testOnly(async ({ canvas, canvasElement, userEvent }) => {
    const body = within(canvasElement.ownerDocument.body);
    const picker = canvas.getByRole("button", { name: "View: All" });
    await userEvent.click(picker);
    const view = await body.findByRole("menuitemradio", { name: /Launch/ });
    await expect(view.offsetHeight).toBe(36);
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(picker).toHaveFocus());
    await userEvent.keyboard("{Enter}");
    await userEvent.click(
      await body.findByRole("menuitemradio", { name: /Launch/ }),
    );
    const search = canvas.getByPlaceholderText("Search projects...");
    await expect(search).toHaveValue("Launch");
    await userEvent.type(search, " plan{Enter}");
    await userEvent.click(
      canvas.getByRole("button", { name: "Display options" }),
    );
    await userEvent.click(await body.findByRole("tab", { name: "Columns" }));
    const move = await body.findByRole("button", { name: "Move Status" });
    move.focus();
    await userEvent.keyboard("{ArrowUp}");
    await expect(body.getAllByRole("checkbox")[0]).toHaveAccessibleName(
      "Status",
    );
    await userEvent.click(body.getByRole("checkbox", { name: "Owner" }));
    await userEvent.keyboard("{Escape}");
    await waitFor(() =>
      expect(canvas.queryByText("Alex")).not.toBeInTheDocument(),
    );
    await userEvent.click(await canvas.findByRole("button", { name: "Save" }));
    await userEvent.click(
      await body.findByRole("menuitem", { name: "Save as new view" }),
    );
    const dialog = within(await body.findByRole("dialog"));
    await userEvent.type(
      dialog.getByRole("textbox", { name: "View name" }),
      "Planning",
    );
    await userEvent.click(dialog.getByRole("button", { name: "Save" }));
    await expect(
      await canvas.findByRole("button", { name: "View: Planning" }),
    ).toBeVisible();
    await userEvent.click(
      canvas.getByRole("button", { name: "Display options" }),
    );
    await userEvent.click(await body.findByRole("tab", { name: "Columns" }));
    await userEvent.click(await body.findByRole("checkbox", { name: "Owner" }));
    await userEvent.keyboard("{Escape}");
    await canvas.findByText("Alex");
    await userEvent.clear(canvas.getByPlaceholderText("Search projects..."));
    await userEvent.keyboard("{Enter}");
    await userEvent.click(canvas.getByRole("button", { name: "Reset view" }));
    await waitFor(() =>
      expect(canvas.queryByText("Alex")).not.toBeInTheDocument(),
    );
    await expect(canvas.getByPlaceholderText("Search projects...")).toHaveValue(
      "Launch plan",
    );
    await userEvent.click(
      canvas.getByRole("button", { name: "View: Planning" }),
    );
    await userEvent.click(
      await body.findByRole("menuitemradio", { name: "Active" }),
    );
    const status = () =>
      canvas.queryByRole("button", { name: "Status contains Active" });
    await expect(status()).not.toBeInTheDocument();
    await userEvent.click(
      canvas.getByRole("button", { name: "Show view filters" }),
    );
    await expect(status()).toBeVisible();
    await userEvent.click(
      canvas.getByRole("button", { name: "Hide view filters" }),
    );
    await expect(status()).not.toBeInTheDocument();
    await expect(
      canvas.queryByRole("button", { name: "Reset view" }),
    ).not.toBeInTheDocument();
    await userEvent.click(
      canvas.getByRole("button", { name: "Show view filters" }),
    );
    await userEvent.click(
      canvas.getByRole("combobox", { name: "Search projects..." }),
    );
    await userEvent.click(
      canvas.getByRole("button", { name: "Clear filters" }),
    );
    await waitFor(() =>
      expect(
        canvas.queryByRole("button", { name: /^Status/ }),
      ).not.toBeInTheDocument(),
    );
    await userEvent.click(canvas.getByRole("button", { name: "Reset view" }));
    await expect(
      canvas.getByRole("button", { name: "Show view filters" }),
    ).toBeVisible();
    const input = canvas.getByRole("combobox", { name: "Search projects..." });
    await userEvent.click(input);
    await userEvent.keyboard("{Backspace}");
    await expect(body.queryByRole("dialog")).not.toBeInTheDocument();
    await userEvent.click(
      canvas.getByRole("button", { name: "Show view filters" }),
    );
    await userEvent.click(input);
    await userEvent.keyboard("{Backspace}");
    await body.findByRole("dialog", { name: "Status" });
    await userEvent.keyboard("{Backspace}");
    await waitFor(() => expect(status()).not.toBeInTheDocument());
    await waitFor(() => expect(input).toHaveFocus());
    await userEvent.click(canvas.getByRole("button", { name: "Reset view" }));
    await expect(
      canvas.getByRole("button", { name: "Show view filters" }),
    ).toBeVisible();
  }),
};

export const DateTime: Story = {
  args: {
    value: {
      query: "",
      filter: {
        scheduledAt: {
          $between: [
            new Date(2026, 8, 12, 9, 15).toISOString(),
            new Date(2026, 8, 12, 12, 45).toISOString(),
          ],
        },
      },
    },
  },
  play: testOnly(async ({ canvas, canvasElement, userEvent }) => {
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.click(
      canvas.getByRole("button", { name: /Scheduled at .*09:15:00/ }),
    );
    await userEvent.click(
      await body.findByRole("button", { name: "Start time 09:15:00" }),
    );
    const start = within(
      await body.findByRole("dialog", { name: "Start time" }),
    );
    const hours = within(await start.findByRole("group", { name: "Hours" }));
    await expect(hours.getByRole("button", { name: "13" })).toBeDisabled();
    await userEvent.click(hours.getByRole("button", { name: "10" }));
    await userEvent.click(body.getByRole("button", { name: "OK" }));
    await userEvent.click(
      await body.findByRole("button", { name: "End time 12:45:00" }),
    );
    const minutes = within(await body.findByRole("group", { name: "Minutes" }));
    await userEvent.click(minutes.getByRole("button", { name: "35" }));
    await userEvent.keyboard("{Escape}");
    await expect(canvas.getByLabelText("Filter value")).toHaveTextContent(
      new Date(2026, 8, 12, 10, 15).toISOString(),
    );
    await expect(canvas.getByLabelText("Filter value")).toHaveTextContent(
      new Date(2026, 8, 12, 12, 35).toISOString(),
    );
    await waitFor(() =>
      expect(body.queryByRole("dialog", { name: "End time" })).toBeNull(),
    );
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(body.queryByRole("dialog")).toBeNull());
  }),
};

export const Populated: Story = {
  args: {
    value: {
      query: "Thread{Enter}",
      filter: {
        name: { $fulltext: "Thread" },
        amount: { $between: [10, 100] },
        status: { $in: ["active"] },
        published: { $eq: true },
        createdAt: {
          $between: ["2026-09-01", "2026-09-21"],
        },
      },
    },
  },
};
export const Search: Story = {
  parameters: filterParameters(searchSource),
  args: { filters: noFilters },
  play: testOnly(async ({ canvas, userEvent }) => {
    await userEvent.type(
      canvas.getByPlaceholderText("Search projects..."),
      "Thread",
    );
    await waitFor(() =>
      expect(canvas.getByLabelText("Filter value")).toHaveTextContent(
        '"query": "Thread"',
      ),
    );
  }),
};
export const Small: Story = {
  parameters: filterParameters(searchSource),
  args: { size: "sm", filters: noFilters },
  play: testOnly(async ({ canvas, userEvent }) => {
    const input = canvas.getByRole("combobox", { name: "Search projects..." });
    await userEvent.click(input);
    await expect(input).toHaveFocus();
    await expect(input).toHaveStyle({ fontSize: "14px" });
    const root = input.closest('[data-slot="data-filter"]');
    await expect(root?.getBoundingClientRect().height).toBe(32);
    await userEvent.type(input, "Launch{Enter}");
    await expect(canvas.getByLabelText("Filter value")).toHaveTextContent(
      '"query": "Launch"',
    );
  }),
};
export const Sort: Story = {
  args: {
    sort: {
      options: [
        {
          field: "createdAt",
          fieldLabel: "Created at",
          direction: "DESC",
          directionLabel: "Newest first",
        },
        {
          field: "createdAt",
          fieldLabel: "Created at",
          direction: "ASC",
          directionLabel: "Oldest first",
        },
      ],
    },
  },
};
export const Loading: Story = {
  args: { loading: true },
  play: testOnly(async ({ canvas }) => {
    const input = canvas.getByPlaceholderText("Search projects...");
    const spinner = canvas.getByRole("status");
    await expect(input).toBeEnabled();
    await expect(spinner.getBoundingClientRect().left).toBeGreaterThan(
      input.getBoundingClientRect().left,
    );
  }),
};
export const FiltersOnly: Story = { args: { search: false } };
export const AsyncOptions: Story = {
  parameters: filterParameters(asyncSource),
  args: {
    filters: asyncFilters,
    value: { query: "", filter: { status: { $in: ["active"] } } },
  },
};
export const CustomValue: Story = {
  parameters: filterParameters(customValueSource),
  args: {
    filters: customFilters,
    value: { query: "", filter: { name: { $eq: "Thread UI" } } },
  },
  play: testOnly(async ({ canvas }) => {
    const trigger = canvas.getByRole("button", { name: "Name is Thread UI" });
    await expect(trigger.querySelector("strong")).toHaveTextContent(
      "Thread UI",
    );
  }),
};

export const StandaloneItem: Story = {
  parameters: { docs: { source: withExampleSource(itemSource) } },
  render: () => <FilterItemExample />,
  play: testOnly(async ({ canvas, canvasElement, userEvent }) => {
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.click(canvas.getByRole("button", { name: /Name/ }));
    await userEvent.type(
      await body.findByRole("textbox", { name: "Name" }),
      "Thread{Enter}",
    );
    await userEvent.click(body.getByRole("button", { name: "Remove filter" }));
    await expect(canvas.getByRole("button", { name: /Name/ })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: /Name/ }));
    await expect(
      await body.findByRole("textbox", { name: "Name" }),
    ).toHaveValue("");
    await userEvent.keyboard("{Escape}");
    await waitFor(() => {
      expect(
        canvasElement.ownerDocument.querySelector(
          '[data-slot="data-filter-popover-content"]',
        ),
      ).toBeNull();
    });
  }),
};

export const CustomItem: Story = {
  parameters: { docs: { source: withExampleSource(customItemSource) } },
  render: () => <CustomFilterItemExample />,
};
