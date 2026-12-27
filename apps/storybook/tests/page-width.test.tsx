import { expect, test } from "vitest";
import { page } from "vitest/browser";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { Page } from "@/components/thread-ui/page";
import {
  PageLayout,
  PageLayoutSection,
} from "@/components/thread-ui/page-layout";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import "../styles.css";

for (const [variant, maximum, left, right, ratio] of [
  ["compact", 672, "2/3", "1/3", 2],
  ["default", 1024, "2/3", "1/3", 2],
  ["default", 1024, "1/2", "1/2", 1],
  ["full", Infinity, "1/3", "2/3", 0.5],
] as const) {
  test(`${variant} pages center and stack ${left} + ${right} by available width`, async ({
    onTestFinished,
  }) => {
    await page.viewport(1440, 900);
    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);
    onTestFinished(() => {
      root.unmount();
      host.remove();
    });
    flushSync(() =>
      root.render(
        <Page variant={variant}>
          <PageLayout data-testid="grid">
            <PageLayoutSection data-testid="first" span={left} title="Primary">
              Details
            </PageLayoutSection>
            <PageLayoutSection
              data-testid="second"
              span={right}
              title="Secondary"
            >
              Options
            </PageLayoutSection>
          </PageLayout>
        </Page>,
      ),
    );

    for (const width of [1280, 800, 799, 390]) {
      host.style.width = `${width}px`;
      const grid = page.getByTestId("grid").element().getBoundingClientRect();
      const first = page.getByTestId("first").element().getBoundingClientRect();
      const second = page
        .getByTestId("second")
        .element()
        .getBoundingClientRect();
      expect(grid.width).toBe(Math.min(width - 32, maximum));
      expect(grid.left - host.getBoundingClientRect().left).toBe(
        (width - grid.width) / 2,
      );
      if (grid.width >= 768) {
        expect(second.top).toBe(first.top);
        const gap = second.left - first.right;
        expect(gap).toBeGreaterThan(0);
        expect((first.width + gap) / (second.width + gap)).toBeCloseTo(
          ratio,
          2,
        );
        expect(second.right).toBeCloseTo(grid.right, 1);
      } else {
        expect(second.top - first.bottom).toBe(32);
        expect(first.width).toBe(grid.width);
        expect(second.width).toBe(grid.width);
      }
    }
  });
}

test("stacked sections and flattened cards keep one gap between visible blocks", async ({
  onTestFinished,
}) => {
  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);
  onTestFinished(() => {
    root.unmount();
    host.remove();
  });
  flushSync(() =>
    root.render(
      <PageLayout>
        <PageLayoutSection className="@max-3xl/page-layout:contents">
          <div className="col-span-full">Description</div>
          <div className="col-span-full">Comments</div>
          <div hidden>Editor</div>
        </PageLayoutSection>
        <PageLayoutSection>Other details</PageLayoutSection>
      </PageLayout>,
    ),
  );
  for (const width of [1024, 390]) {
    host.style.width = `${width}px`;
    const grid = host.firstElementChild!;
    const [first, second] = grid.children;
    const [description, comments] = first.children;
    const gap = parseFloat(getComputedStyle(grid).rowGap);
    const box = (item: Element) => item.getBoundingClientRect();
    expect(gap).toBeGreaterThan(0);
    expect(box(comments).top - box(description).bottom).toBe(gap);
    expect(box(second).top - box(comments).bottom).toBe(gap);
  }
});

test("Page owns the h1 and only titled sections render h2 headings", async ({
  onTestFinished,
}) => {
  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);
  onTestFinished(() => {
    root.unmount();
    host.remove();
  });
  flushSync(() =>
    root.render(
      <Page title="Settings">
        <PageLayout>
          <PageLayoutSection
            description="Your details"
            title={<span>Profile</span>}
          >
            Name
          </PageLayoutSection>
          <PageLayoutSection title="Notifications">Email</PageLayoutSection>
          <PageLayoutSection description="Additional options">
            Language
          </PageLayoutSection>
        </PageLayout>
      </Page>,
    ),
  );
  expect(
    Array.from(host.querySelectorAll("h1,h2"), (el) => [
      el.tagName,
      el.textContent,
    ]),
  ).toEqual([
    ["H1", "Settings"],
    ["H2", "Profile"],
    ["H2", "Notifications"],
  ]);
  for (const [width, size] of [
    [390, "14px"],
    [768, "16px"],
  ] as const) {
    await page.viewport(width, 800);
    const section = page.getByRole("heading", { name: "Profile", level: 2 });
    await expect
      .element(section)
      .toHaveStyle({ fontSize: size, fontWeight: "500" });
  }
  await expect.element(page.getByText("Your details")).toBeVisible();
  await expect.element(page.getByText("Additional options")).toBeVisible();
});

test("section headings align with cards and stacked groups use responsive spacing", async ({
  onTestFinished,
}) => {
  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);
  onTestFinished(() => {
    root.unmount();
    host.remove();
  });
  flushSync(() =>
    root.render(
      <>
        <PageLayout>
          <PageLayoutSection
            description="Choose your language"
            title="Workspace"
          >
            <Card>
              <CardContent>Language</CardContent>
            </Card>
          </PageLayoutSection>
          <PageLayoutSection title="Issues">
            <Card size="sm">
              <CardContent>Labels</CardContent>
            </Card>
          </PageLayoutSection>
          <PageLayoutSection>More settings</PageLayoutSection>
        </PageLayout>
        <Card>
          <CardHeader>Standalone</CardHeader>
          <CardContent>Content</CardContent>
          <CardFooter>Actions</CardFooter>
        </Card>
      </>,
    ),
  );
  const grid = host.firstElementChild!;
  const [first, second, plain] = grid.children;
  const box = (el: Element) => el.getBoundingClientRect();
  for (const [width, padding, gap] of [
    [390, 12, 28],
    [768, 16, 32],
  ] as const) {
    await page.viewport(width, 800);
    const standalone = host.lastElementChild!;
    expect(getComputedStyle(standalone).paddingBlockStart).toBe(padding + "px");
    for (const child of standalone.children) {
      expect(getComputedStyle(child).paddingInlineStart).toBe(padding + "px");
    }
    const title = box(first.querySelector("h2")!);
    const description = box(first.querySelector("h2")!.nextElementSibling!);
    expect(title.top).toBe(box(grid).top);
    expect(description.top - title.bottom).toBe(2);
    expect(description.left).toBe(title.left);
    expect(box(second).top - box(first).bottom).toBe(gap);
    expect(box(plain).top - box(second).bottom).toBe(16);
    for (const section of [first, second]) {
      const card = section.querySelector('[data-slot="card"]')!;
      expect(box(card).left).toBe(box(section.querySelector("h2")!).left);
      expect(box(card).top - box(section.firstElementChild!).bottom).toBe(12);
      expect(getComputedStyle(card).paddingBlockStart).toBe(padding + "px");
      expect(getComputedStyle(card.firstElementChild!).paddingInlineStart).toBe(
        padding + "px",
      );
    }
  }
});
