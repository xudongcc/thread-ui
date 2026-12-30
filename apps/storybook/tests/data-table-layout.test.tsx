import { createInstance } from "i18next";
import { I18nextProvider } from "react-i18next";
import en from "@repo/locales/en/thread-ui.json";
import { expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { data, userColumnHelper } from "../stories/examples/data-table-shared";
import { DataTable } from "@/components/thread-ui/data-table";
import "../styles.css";

test("auto follows the viewport, preserving selection and pagination through a round trip", async ({
  onTestFinished,
}) => {
  await page.viewport(1024, 850);
  const host = document.createElement("div");
  host.style.width = "340px";
  document.body.append(host);
  const root = createRoot(host);
  onTestFinished(() => {
    root.unmount();
    host.remove();
  });
  const i18n = createInstance();
  await i18n.init({ lng: "en", resources: { en: { "thread-ui": en } } });
  const next = vi.fn();
  const columns = userColumnHelper.columns([
    userColumnHelper.column("id", { listSlot: "field", header: "ID" }),
    userColumnHelper.column("name", { listSlot: "title", header: "Name" }),
    userColumnHelper.column("role", { header: "Role" }),
    userColumnHelper.column("email", {
      header: "Contact",
    }),
  ]);
  flushSync(() =>
    root.render(
      <I18nextProvider i18n={i18n}>
        <DataTable
          columns={columns}
          data={data}
          getRowSelectionLabel={(row) => row.name}
          isRowSelectable={(row) => row.role !== "Admin"}
          summary={data.length + " users"}
          pagination={{
            hasNextPage: true,
            hasPreviousPage: false,
            onNextPage: next,
            onPreviousPage: () => {},
          }}
          onRowSelectionChange={() => {}}
        />
      </I18nextProvider>,
    ),
  );
  await expect.element(page.getByRole("table")).toBeVisible();
  function expectSummaryFlushWith(rows: string) {
    const footer = host.querySelector('[data-slot="data-table-footer"]')!;
    const content = host.querySelector(rows)!;
    expect(getComputedStyle(footer).borderTopWidth).toBe("0px");
    expect(footer.getBoundingClientRect().top).toBeCloseTo(
      content.getBoundingClientRect().bottom,
      0,
    );
  }
  expectSummaryFlushWith("table");
  const bob = page.getByRole("checkbox", { name: "Bob Smith" });
  const alice = page.getByRole("checkbox", { name: "Alice Johnson" });
  const bulkActions = page.getByRole("group", { name: "Bulk actions" });
  await bob.click();
  await expect
    .element(bulkActions.getByRole("checkbox", { name: "Select all rows" }))
    .toBePartiallyChecked();
  await page.viewport(767, 850);
  await expect.element(page.getByRole("listitem").first()).toBeVisible();
  expect(host.querySelector("table")).toBeNull();
  expectSummaryFlushWith("ul");
  expect(host.querySelector('[data-list-slot="title"]')?.textContent).toBe(
    "Alice Johnson",
  );
  const title = host
    .querySelector('[data-list-slot="title"]')!
    .getBoundingClientRect();
  const fields = host.querySelectorAll(
    'li:first-child [data-list-slot="field"]',
  );
  expect(fields).toHaveLength(3);
  let bottom = title.bottom;
  for (const field of fields) {
    const box = field.getBoundingClientRect();
    expect(box.top).toBeGreaterThanOrEqual(bottom);
    bottom = box.bottom;
  }
  expect(
    host.querySelector('[data-slot="data-table-summary"]')?.textContent,
  ).toBe("4 users");
  expect(host.scrollWidth).toBe(host.clientWidth);
  await expect.element(bob).toBeChecked();
  await page.getByRole("button", { name: "1 selected" }).click();
  await page.getByRole("menuitem", { name: "Select all 3 on page" }).click();
  await expect.element(alice).not.toBeChecked();
  await expect
    .element(page.getByRole("button", { name: "3 selected" }))
    .toBeVisible();
  await page.getByRole("button", { name: "Next page" }).click();
  expect(next).toHaveBeenCalledOnce();
  await page.viewport(768, 850);
  await expect.element(page.getByRole("table")).toBeVisible();
  await expect.element(bob).toBeChecked();
  await expect.element(alice).not.toBeChecked();
  await expect
    .element(bulkActions.getByRole("checkbox", { name: "Select all rows" }))
    .toBeChecked();
});
