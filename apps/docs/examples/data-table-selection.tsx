"use client";

import { useState } from "react";

import {
  DataTable,
  createDataTableColumnHelper,
} from "@/components/thread-ui/data-table";
import { Button } from "@/components/thread-ui/button";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
}

const userColumnHelper = createDataTableColumnHelper<User>();
const columns = userColumnHelper.columns([
  userColumnHelper.column("name", { header: "Name" }),
  userColumnHelper.column("email", { header: "Email" }),
  userColumnHelper.column("role", { header: "Role" }),
]);

const data: Array<User> = [
  { id: "1", name: "Alice Johnson", email: "alice@example.com", role: "Admin" },
  { id: "2", name: "Bob Smith", email: "bob@example.com", role: "User" },
  {
    id: "3",
    name: "Charlie Brown",
    email: "charlie@example.com",
    role: "User",
  },
  { id: "4", name: "Diana Prince", email: "diana@example.com", role: "Editor" },
];

const Example = () => {
  const [selectedRows, setSelectedRows] = useState<Array<User>>([]);

  return (
    <div className="space-y-4">
      <DataTable
        columns={columns}
        data={data}
        getRowSelectionLabel={(row) => row.name}
        isRowSelectable={(row) => row.role !== "Admin"}
        selectedRowIds={selectedRows.map((row) => row.id)}
        bulkActions={({ clearSelection, isListLayout }) => (
          <Button
            size={isListLayout ? "lg" : "sm"}
            variant="secondary"
            onClick={clearSelection}
          >
            Clear selection
          </Button>
        )}
        onRowSelectionChange={setSelectedRows}
      />
      {selectedRows.length > 0 && (
        <p className="text-muted-foreground text-sm">
          Selected: {selectedRows.map((row) => row.name).join(", ")}
        </p>
      )}
    </div>
  );
};

export default Example;
