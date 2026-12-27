import { afterEach, beforeAll, expect, expectTypeOf, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { createRef } from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { createInstance } from "i18next";
import { I18nextProvider } from "react-i18next";
import en from "@repo/locales/en/thread-ui.json";
import zh from "@repo/locales/zh/thread-ui.json";
import type { ReactNode } from "react";
import type { Root } from "react-dom/client";
import type { ButtonProps } from "@/components/thread-ui/button";
import {
  Sidebar,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "@/components/thread-ui/sidebar";
import { Card, CardContent } from "@/components/thread-ui/card";
import { Button } from "@/components/thread-ui/button";
import { Checkbox } from "@/components/thread-ui/checkbox";
import { Switch } from "@/components/thread-ui/switch";
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
} from "@/components/thread-ui/combobox";
import "../styles.css";

const i18n = createInstance();
beforeAll(async () => {
  await i18n.init({
    lng: "en",
    resources: { en: { "thread-ui": en }, zh: { "thread-ui": zh } },
  });
});
let root: Root;
let host: HTMLDivElement;
function mount(node: ReactNode) {
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
  flushSync(() =>
    root.render(<I18nextProvider i18n={i18n}>{node}</I18nextProvider>),
  );
}
afterEach(() => {
  root?.unmount();
  host?.remove();
  document.cookie = "sidebar_state=; path=/; max-age=0";
});
function Status() {
  const { state } = useSidebar();
  return <output>{state}</output>;
}
test("uncontrolled sidebar updates its state and also notifies observers", async () => {
  await page.viewport(1024, 800);
  const changed = vi.fn();
  mount(
    <SidebarProvider onOpenChange={changed}>
      <SidebarTrigger />
      <Status />
    </SidebarProvider>,
  );
  const trigger = page.getByRole("button");
  await trigger.click();
  await expect.element(page.getByRole("status")).toHaveTextContent("collapsed");
  expect(document.cookie).toContain("sidebar_state=false");
  await trigger.click();
  await expect.element(page.getByRole("status")).toHaveTextContent("expanded");
  expect(changed.mock.calls).toEqual([[false], [true]]);
});
test("controlled sidebar waits for the parent to accept a change", async () => {
  await page.viewport(1024, 800);
  const changed = vi.fn();
  mount(
    <SidebarProvider open onOpenChange={changed}>
      <SidebarTrigger />
      <Status />
    </SidebarProvider>,
  );
  await page.getByRole("button").click();
  expect(changed).toHaveBeenCalledWith(false);
  await expect.element(page.getByRole("status")).toHaveTextContent("expanded");
  expect(document.cookie).not.toContain("sidebar_state=false");
});
test.each([390, 1024])(
  "sidebar forwards DOM props to the panel at %ipx",
  async (width) => {
    await page.viewport(width, 800);
    const ref = createRef<HTMLDivElement>();
    const clicked = vi.fn();
    mount(
      <SidebarProvider>
        <SidebarTrigger />
        <Sidebar
          ref={ref}
          aria-label="Project navigation"
          className="panel-marker"
          data-project="studio"
          id="projects"
          style={{ paddingTop: 14 }}
          onClick={clicked}
        >
          Browse projects
        </Sidebar>
      </SidebarProvider>,
    );
    if (width < 768) await page.getByRole("button").click();
    await expect.element(page.getByText("Browse projects")).toBeVisible();
    const panel = document.getElementById("projects");
    expect(panel).not.toBeNull();
    expect(ref.current).toBe(panel);
    expect(panel).toHaveClass("panel-marker");
    expect(panel).toHaveAttribute("aria-label", "Project navigation");
    expect(panel).toHaveAttribute("data-project", "studio");
    expect(panel?.style.paddingTop).toBe("14px");
    if (width < 768) {
      expect(panel?.style.getPropertyValue("--sidebar-width")).toBe("18rem");
      await expect
        .element(page.getByRole("dialog", { name: "Project navigation" }))
        .toBeVisible();
    }
    await page.getByText("Browse projects").click();
    expect(clicked).toHaveBeenCalledOnce();
    if (width < 768) await userEvent.keyboard("{Escape}");
  },
);
test.each(["checkbox", "switch"] as const)(
  "resolves %s classes from live state and keeps base styles",
  async (role) => {
    const Control = role === "checkbox" ? Checkbox : Switch;
    mount(
      <Control
        aria-label="Notify"
        className={({ checked }: { checked: boolean }) =>
          checked ? "checked-marker" : "unchecked-marker"
        }
      />,
    );
    const control = page.getByRole(role);
    await expect.element(control).toHaveClass("unchecked-marker");
    await control.click();
    await expect.element(control).toHaveClass("checked-marker");
    await expect.element(control).not.toHaveClass("unchecked-marker");
    await expect.element(control).toHaveClass("shrink-0");
  },
);
test.each([
  ["en", "Remove London"],
  ["zh", "移除 London"],
])("combobox exposes a localized removal action in %s", async (lang, label) => {
  await i18n.changeLanguage(lang);
  const changed = vi.fn();
  mount(
    <Combobox
      multiple
      defaultValue={["London", "Paris"]}
      onValueChange={changed}
    >
      <ComboboxChips>
        <ComboboxChip>London</ComboboxChip>
        <ComboboxChip>Paris</ComboboxChip>
        <ComboboxChipsInput aria-label="Cities" />
      </ComboboxChips>
    </Combobox>,
  );
  const remove = page.getByRole("button", { name: label });
  expect(remove.query()).not.toBeNull();
  await remove.click();
  expect(changed.mock.calls[0]?.[0]).toEqual(["Paris"]);
});

test("rich chips accept a specific removal label", () => {
  mount(
    <Combobox multiple defaultValue={["London"]}>
      <ComboboxChips>
        <ComboboxChip removeLabel="Delete London">
          <span>London</span>
        </ComboboxChip>
        <ComboboxChipsInput aria-label="Cities" />
      </ComboboxChips>
    </Combobox>,
  );
  expect(
    page.getByRole("button", { name: "Delete London" }).query(),
  ).not.toBeNull();
});

test("Card slots merge caller classes independently", () => {
  mount(
    <Card className="gap-0">
      <CardContent className="px-0">Body</CardContent>
    </Card>,
  );
  const body = page.getByText("Body").element();
  expect(body).toHaveClass("px-0");
  expect(body).not.toHaveClass("px-(--card-spacing)");
  expect(body.parentElement).toHaveClass("gap-0", "flex");
  expect(body.parentElement).not.toHaveClass("gap-(--card-spacing)");
});

test("Button resolves state overrides after size variants", () => {
  mount(
    <Button
      disabled
      className={({ disabled }) => (disabled ? "h-10" : undefined)}
      size="sm"
    >
      Save
    </Button>,
  );
  const button = page.getByRole("button").element();
  expect(button).toHaveClass("h-10");
  expect(button).not.toHaveClass("h-7");
});

test.each([
  ["sm", 24, 16, 12],
  ["default", 32, 20, 16],
] as const)("Switch %s sizes both slots", (size, width, height, diameter) => {
  mount(<Switch aria-label="Updates" size={size} />);
  const root = page.getByRole("switch").element();
  const thumb = root.querySelector('[data-slot="switch-thumb"]');
  expect(root.getBoundingClientRect()).toMatchObject({ width, height });
  expect(thumb?.getBoundingClientRect()).toMatchObject({
    width: diameter,
    height: diameter,
  });
});

test("Button uses the default size when omitted and accepts only declared sizes", () => {
  expectTypeOf<null>().not.toMatchTypeOf<ButtonProps["size"]>();
  mount(<Button>Save</Button>);
  expect(page.getByRole("button").element()).toHaveClass("h-8");
});
