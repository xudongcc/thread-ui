import { useState } from "react";
import type {
  DataFilterValue,
  DataFilterView,
} from "@/components/thread-ui/data-filter";
import { DataFilter } from "@/components/thread-ui/data-filter";
import {
  DataTable,
  createDataTableColumnHelper,
} from "@/components/thread-ui/data-table";
import { useDataView } from "@/hooks/use-data-view";

const projects = [
  { name: "Launch plan", owner: "Alex", status: "active" },
  { name: "Website", owner: "Kai", status: "archived" },
];
const helper = createDataTableColumnHelper<(typeof projects)[number]>();
const columns = helper.columns([
  helper.column("name", { header: "Name", listSlot: "title" }),
  helper.column("owner", { header: "Owner" }),
  helper.column("status", { header: "Status" }),
]);

const all: DataFilterView = {
  id: "all",
  name: "All",
  value: { query: "", filter: {} },
};
const active: DataFilterView = {
  id: "active",
  name: "Active",
  value: { query: "", filter: { status: { $in: ["active"] } } },
};
const shared: DataFilterView = {
  id: "shared",
  name: "Launch",
  value: { query: "Launch", filter: {} },
  shared: true,
  readOnly: true,
};

export function SavedViewsExample() {
  const [items, setItems] = useState([active, shared]);
  const [selectedId, setSelectedId] = useState(all.id);
  const [value, setValue] = useState<DataFilterValue>(all.value);
  function select(view: DataFilterView) {
    setSelectedId(view.id);
    setValue(view.value);
  }
  function update(id: string, patch: Partial<DataFilterView>) {
    setItems((current) =>
      current.map((view) => (view.id === id ? { ...view, ...patch } : view)),
    );
  }
  const view = useDataView({
    columns,
    search: { placeholder: "Search projects..." },
    value,
    filters: [
      {
        field: "status",
        label: "Status",
        type: "select",
        options: [
          { label: "Active", value: "active" },
          { label: "Archived", value: "archived" },
        ],
      },
    ],
    sort: {
      options: [
        {
          field: "NAME",
          direction: "ASC",
          fieldLabel: "Name",
          directionLabel: "A–Z",
        },
        {
          field: "NAME",
          direction: "DESC",
          fieldLabel: "Name",
          directionLabel: "Z–A",
        },
      ],
    },
    views: {
      presets: [all],
      items,
      selectedId,
      onSelect: select,
      onClear: (retained) =>
        setValue({ ...value, query: "", filter: retained }),
      onCreate: (name, value) => {
        const view = { id: crypto.randomUUID(), name, value };
        setItems((current) => [...current, view]);
        select(view);
      },
      onUpdate: (id, value) => update(id, { value }),
      onRename: (id, name) => update(id, { name }),
      onShare: (id, shared) => update(id, { shared }),
      onDelete: (id) => {
        setItems((current) => current.filter((view) => view.id !== id));
        select(all);
      },
    },
    onChange: setValue,
    request: async ({ query, filter, orderBy }) => {
      const status = filter.status as
        { $in?: string[]; $nin?: string[] } | undefined;
      const data = projects.filter(
        (project) =>
          project.name.toLowerCase().includes(query.toLowerCase()) &&
          (!status?.$in || status.$in.includes(project.status)) &&
          !status?.$nin?.includes(project.status),
      );
      if (orderBy)
        data.sort(
          (a, b) =>
            a.name.localeCompare(b.name) *
            (orderBy.direction === "ASC" ? 1 : -1),
        );
      return {
        data,
        pageInfo: { hasNextPage: false },
        count: { count: data.length, precision: "EXACT" },
      };
    },
  });
  return (
    <>
      <DataFilter {...view.filterProps} />
      <DataTable
        {...view.tableProps}
        summary={view.count && <>{view.count.count} projects</>}
      />
    </>
  );
}
