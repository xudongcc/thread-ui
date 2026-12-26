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
    userColumnHelper.column("id", { listSlot: "kicker", header: "ID" }),
    userColumnHelper.column("name", { listSlot: "primary", header: "Name" }),
    userColumnHelper.column("role", { listSlot: "inline", header: "Role" }),
    userColumnHelper.column("email", {
      listSlot: "secondary",
      header: "Contact",
    }),
  ]);
  flushSync(() =>
    root.render(
      <I18nextProvider i18n={i18n}>
        <DataTable
          columns={columns}
          data={data}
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
  await page
    .getByRole("checkbox", { name: "Select row", exact: true })
    .first()
    .click();
  await page.viewport(767, 850);
  await expect.element(page.getByRole("listitem").first()).toBeVisible();
  expect(host.querySelector("table")).toBeNull();
  expect(host.querySelector('[data-list-slot="primary"]')?.textContent).toBe(
    "Alice Johnson",
  );
  const pos = (slot: string) =>
    host.querySelector(`[data-list-slot="${slot}"]`)!.getBoundingClientRect();
  expect(pos("kicker").bottom).toBeLessThan(pos("primary").top);
  expect(pos("inline").top).toBeCloseTo(pos("primary").top, 0);
  expect(pos("secondary").top).toBeGreaterThan(pos("inline").top);
  expect(host.scrollWidth).toBe(host.clientWidth);
  await expect
    .element(
      page.getByRole("checkbox", { name: "Select row", exact: true }).first(),
    )
    .toBeChecked();
  await page.getByRole("button", { name: "Next page" }).click();
  expect(next).toHaveBeenCalledOnce();
  await page.viewport(768, 850);
  await expect.element(page.getByRole("table")).toBeVisible();
  await expect
    .element(
      page.getByRole("checkbox", { name: "Select row", exact: true }).first(),
    )
    .toBeChecked();
});
