import { afterEach, beforeAll, expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { StrictMode, createRef } from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { createInstance } from "i18next";
import { I18nextProvider } from "react-i18next";
import type { Root } from "react-dom/client";
import {
  Layout,
  LayoutContent,
  LayoutSidebar,
  LayoutSidebarHeader,
  LayoutSidebarLogo,
  LayoutSidebarTitle,
} from "@/components/thread-ui/layout";
import { SidebarContent } from "@/components/thread-ui/sidebar";
import { Page } from "@/components/thread-ui/page";
import { SaveBar } from "@/components/thread-ui/save-bar";
import "../styles.css";

const i18n = createInstance();
beforeAll(async () => {
  await i18n.init({ lng: "en", resources: {} });
});
let root: Root | undefined;
let container: HTMLDivElement;
afterEach(() => {
  if (root) flushSync(() => root!.unmount());
  root = undefined;
  container?.remove();
});
function Navigation({ fixed = false }: { fixed?: boolean }) {
  return (
    <LayoutSidebar collapsible={fixed ? "none" : "icon"}>
      <SidebarContent>Navigation links</SidebarContent>
    </LayoutSidebar>
  );
}
function render(showSidebar: boolean, fixed = false) {
  if (!root) {
    container = document.createElement("div");
    document.body.append(container);
    root = createRoot(container);
  }
  flushSync(() =>
    root!.render(
      <StrictMode>
        <I18nextProvider i18n={i18n}>
          <Layout>
            {showSidebar && <Navigation fixed={fixed} />}
            <LayoutContent>
              <div className="h-500 shrink-0">Long content</div>
            </LayoutContent>
          </Layout>
        </I18nextProvider>
      </StrictMode>,
    ),
  );
}
const contentPadding = () =>
  getComputedStyle(
    container.querySelector('[data-slot="layout-content-body"]')!,
  ).paddingBottom;

test.each([true, false])(
  "sidebar header forwards native props with logo=%s",
  async (showLogo) => {
    await page.viewport(1280, 900);
    render(false);
    const headerRef = createRef<HTMLDivElement>();
    const logoRef = createRef<HTMLSpanElement>();
    const titleRef = createRef<HTMLSpanElement>();
    flushSync(() =>
      root!.render(
        <I18nextProvider i18n={i18n}>
          <Layout>
            <LayoutSidebar collapsible="icon">
              <LayoutSidebarHeader ref={headerRef} aria-label="Brand header">
                {showLogo && (
                  <LayoutSidebarLogo ref={logoRef} data-testid="brand-logo">
                    T
                  </LayoutSidebarLogo>
                )}
                <LayoutSidebarTitle ref={titleRef} title="Thread UI">
                  Thread UI
                </LayoutSidebarTitle>
              </LayoutSidebarHeader>
            </LayoutSidebar>
            <LayoutContent>Content</LayoutContent>
          </Layout>
        </I18nextProvider>,
      ),
    );
    expect(headerRef.current).toHaveAttribute("aria-label", "Brand header");
    expect(titleRef.current).toHaveAttribute("title", "Thread UI");
    if (showLogo)
      expect(logoRef.current).toHaveAttribute(
        "data-slot",
        "layout-sidebar-logo",
      );
    await page.getByRole("button", { name: "Collapse navigation" }).click();
    await expect
      .poll(() => getComputedStyle(titleRef.current!).display)
      .toBe("none");
    const expand = page.getByRole("button", { name: "Expand navigation" });
    if (!showLogo)
      expect(getComputedStyle(expand.element().parentElement!).opacity).toBe(
        "1",
      );
    await expand.click();
    await expect
      .poll(() => getComputedStyle(titleRef.current!).display)
      .not.toBe("none");
  },
);

test.each([375, 1280])(
  "fixed sidebar header has no toggle at %s px",
  async (width) => {
    await page.viewport(width, 900);
    render(false);
    flushSync(() =>
      root!.render(
        <I18nextProvider i18n={i18n}>
          <Layout>
            <LayoutSidebar collapsible="none">
              <LayoutSidebarHeader>
                <LayoutSidebarTitle>Thread UI</LayoutSidebarTitle>
              </LayoutSidebarHeader>
            </LayoutSidebar>
            <LayoutContent>Content</LayoutContent>
          </Layout>
        </I18nextProvider>,
      ),
    );
    await expect.element(page.getByText("Thread UI")).toBeVisible();
    expect(container.querySelector('[data-slot="sidebar-trigger"]')).toBeNull();
  },
);

test("mobile navigation floats at the bottom and cleans up when removed", async () => {
  await page.viewport(375, 812);
  render(false);
  expect(contentPadding()).toBe("0px");
  await expect
    .element(page.getByRole("button", { name: "Toggle navigation" }))
    .not.toBeInTheDocument();
  render(true);
  const trigger = page.getByRole("button", { name: "Toggle navigation" });
  await expect.element(trigger).toBeVisible();
  expect(contentPadding()).toBe("60px");
  const viewport = container.querySelector(
    '[data-slot="layout-content-viewport"]',
  )!;
  expect(trigger.element().getBoundingClientRect().bottom).toBe(796);
  expect(viewport.getBoundingClientRect().top).toBe(0);
  expect(viewport.getBoundingClientRect().bottom).toBe(812);
  expect(viewport.parentElement!.getBoundingClientRect().top).toBe(
    viewport.getBoundingClientRect().top,
  );
  const y = trigger.element().getBoundingClientRect().y;
  viewport.scrollTop = 300;
  expect(viewport.scrollTop).toBe(300);
  expect(trigger.element().getBoundingClientRect().y).toBe(y);
  await trigger.click();
  await expect.element(page.getByRole("dialog")).toBeVisible();
  await userEvent.keyboard("{Escape}");
  await expect.element(page.getByRole("dialog")).not.toBeInTheDocument();
  await expect.element(trigger).toHaveFocus();
  render(false);
  await expect.element(trigger).not.toBeInTheDocument();
  await expect.poll(contentPadding).toBe("0px");
});

test("desktop has no mobile navigation or reserved padding", async () => {
  await page.viewport(1280, 900);
  render(true);
  await expect
    .element(page.getByRole("button", { name: "Toggle navigation" }))
    .not.toBeInTheDocument();
  expect(
    container
      .querySelector('[data-slot="layout-content-viewport"]')
      ?.getBoundingClientRect().height,
  ).toBe(900);
  expect(contentPadding()).toBe("0px");
  expect(container.querySelector('[data-slot="sidebar"]')).not.toBeNull();
});

test("non-collapsible sidebar does not add a drawer trigger or padding", async () => {
  await page.viewport(375, 812);
  render(true, true);
  await expect
    .element(page.getByRole("button", { name: "Toggle navigation" }))
    .not.toBeInTheDocument();
  expect(contentPadding()).toBe("0px");
});

test("toolbar keeps the final row clear, with a drawer trigger only on phones", async () => {
  await page.viewport(390, 620);
  render(false);
  flushSync(() =>
    root!.render(
      <I18nextProvider i18n={i18n}>
        <Layout>
          <Navigation />
          <LayoutContent toolbarAction={<button type="button">Help</button>}>
            <div className="h-500 shrink-0">Long content</div>
            <button type="button">Final row</button>
          </LayoutContent>
        </Layout>
      </I18nextProvider>,
    ),
  );
  const toggle = page.getByRole("button", { name: "Toggle navigation" });
  const help = page.getByRole("button", { name: "Help" });
  await expect.element(toggle).toBeVisible();
  expect(toggle.element().getBoundingClientRect().left).toBe(16);
  await toggle.click();
  await expect.element(page.getByRole("dialog")).toBeVisible();
  await userEvent.keyboard("{Escape}");
  await expect.element(toggle).toHaveFocus();
  const viewport = container.querySelector(
    '[data-slot="layout-content-viewport"]',
  )!;
  for (const width of [390, 1280]) {
    await page.viewport(width, 620);
    await expect.poll(contentPadding).toBe("60px");
    expect(getComputedStyle(viewport).scrollPaddingBottom).toBe("60px");
    viewport.scrollTop = viewport.scrollHeight;
    const box = help.element().getBoundingClientRect();
    expect(box.width).toBe(44);
    expect(box.right).toBe(width - 16);
    expect(box.bottom).toBe(604);
    expect(
      page
        .getByRole("button", { name: "Final row" })
        .element()
        .getBoundingClientRect().bottom,
    ).toBeLessThanOrEqual(box.top);
  }
  await expect.element(toggle).not.toBeInTheDocument();
});

test("mobile header stays pinned and only shows a divider after scrolling", async () => {
  await page.viewport(390, 620);
  render(false);
  flushSync(() =>
    root!.render(
      <I18nextProvider i18n={i18n}>
        <Layout>
          <LayoutContent>
            <Page title="Projects">
              <div className="h-500">Details</div>
            </Page>
          </LayoutContent>
        </Layout>
      </I18nextProvider>,
    ),
  );
  const viewport = container.querySelector(
    '[data-slot="layout-content-viewport"]',
  )!;
  const header = container.querySelector('[data-slot="page-header"]')!;
  const shadow = () => getComputedStyle(header).boxShadow;
  expect(header.getBoundingClientRect().top).toBe(0);
  expect(shadow()).toBe("none");
  expect(getComputedStyle(viewport).scrollPaddingTop).toBe("64px");
  viewport.scrollTop = 300;
  await expect.poll(shadow).not.toBe("none");
  expect(header.getBoundingClientRect().top).toBe(0);
  viewport.scrollTop = viewport.scrollHeight;
  expect(header.getBoundingClientRect().top).toBe(0);
  viewport.scrollTop = 0;
  await expect.poll(shadow).toBe("none");

  for (const width of [767, 768, 1280]) {
    await page.viewport(width, 620);
    viewport.scrollTop = 200;
    expect(viewport.scrollTop).toBe(200);
    const top = header.getBoundingClientRect().top;
    if (width < 768) {
      expect(top).toBe(0);
    } else {
      expect(top).toBeLessThan(0);
      expect(getComputedStyle(header).position).toBe("static");
    }
    viewport.scrollTop = 0;
  }
});

test.each([390, 1200])(
  "SaveBar stays over the current pane at %ipx",
  async (width) => {
    await page.viewport(width, 840);
    render(false);
    const bar = (
      <SaveBar
        discardLabel="Discard"
        form="profile"
        label="Unsaved changes"
        pending={false}
        saveLabel="Save"
        onDiscard={() => {}}
      />
    );
    const update = (dirty: boolean) =>
      flushSync(() =>
        root!.render(
          <I18nextProvider i18n={i18n}>
            <Layout>
              {width >= 768 && <Navigation fixed />}
              <LayoutContent>
                <Page title="Profile">
                  <form className="h-500" id="profile" />
                  {dirty && bar}
                </Page>
              </LayoutContent>
            </Layout>
          </I18nextProvider>,
        ),
      );
    update(false);
    const viewport = container.querySelector<HTMLElement>(
      '[data-slot="layout-content-viewport"]',
    )!;
    const header = container.querySelector('[data-slot="page-header"]')!;
    const form = container.querySelector("form")!;
    const top = form.getBoundingClientRect().top;
    const padding = getComputedStyle(viewport).scrollPaddingTop;
    update(true);
    const controls = container.querySelector('[data-slot="save-bar"]')!;
    expect(viewport.contains(controls)).toBe(false);
    expect(form.getBoundingClientRect().top).toBe(top);
    const rect = controls.getBoundingClientRect();
    const pane = viewport.getBoundingClientRect();
    expect(rect.left + rect.width / 2).toBeCloseTo(
      pane.left + pane.width / 2,
      0,
    );
    expect(getComputedStyle(viewport).scrollPaddingTop).toBe(
      width < 768 ? "64px" : "56px",
    );
    expect(getComputedStyle(header).visibility).toBe(
      width < 768 ? "hidden" : "visible",
    );
    if (width < 768) {
      expect(rect.width).toBe(pane.width);
      expect(rect.height).toBe(64);
    }
    viewport.scrollTop = 500;
    expect(viewport.scrollTop).toBeGreaterThan(0);
    expect(controls.getBoundingClientRect().top).toBe(rect.top);
    update(false);
    expect(getComputedStyle(header).visibility).toBe("visible");
    expect(getComputedStyle(viewport).scrollPaddingTop).toBe(padding);
  },
);

test("SaveBar renders inline without LayoutContent", async () => {
  await page.viewport(1024, 840);
  render(false);
  flushSync(() =>
    root!.render(
      <I18nextProvider i18n={i18n}>
        <SaveBar
          destructive
          discardLabel="Discard"
          form="profile"
          label="Unsaved changes"
          pending={false}
          saveLabel="Delete"
          onDiscard={() => {}}
        />
      </I18nextProvider>,
    ),
  );
  expect(container.firstElementChild?.getAttribute("data-slot")).toBe(
    "save-bar",
  );
  expect(
    container
      .querySelector('button[type="submit"]')
      ?.classList.contains("bg-destructive"),
  ).toBe(true);
});
