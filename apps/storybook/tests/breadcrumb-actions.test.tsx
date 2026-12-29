import { afterEach, beforeAll, expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { Suspense, createRef, lazy } from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { createInstance } from "i18next";
import { I18nextProvider } from "react-i18next";
import type { ComponentProps, ReactNode } from "react";
import type { Root } from "react-dom/client";
import type { BreadcrumbActionProps } from "@/components/thread-ui/page";
import {
  BreadcrumbAction,
  BreadcrumbActions,
  Page,
  PageActions,
  PageContent,
  PageDescription,
  PageHeader,
  PageNextAction,
  PagePagination,
  PagePreviousAction,
  PagePrimaryAction,
  PageSecondaryAction,
  PageTitle,
} from "@/components/thread-ui/page";
import "../styles.css";

const i18n = createInstance();
beforeAll(async () => {
  await i18n.init({ lng: "en", resources: {} });
});
let root: Root | undefined;
let container: HTMLDivElement;
function mount(children: ReactNode) {
  if (!root) {
    container = document.createElement("div");
    document.body.append(container);
    root = createRoot(container);
  }
  flushSync(() =>
    root!.render(<I18nextProvider i18n={i18n}>{children}</I18nextProvider>),
  );
}
afterEach(() => {
  if (root) flushSync(() => root!.unmount());
  root = undefined;
  container?.remove();
  document.documentElement.classList.remove("dark");
});

// Mirrors a framework Link that forwards attributes, events and its ref.
function Link({ to, ...props }: ComponentProps<"a"> & { to: string }) {
  return <a {...props} href={to} />;
}

for (const count of [1, 2]) {
  for (const mode of ["element", "function"] as const) {
    test(`${count} ancestors preserve ${mode} Link rendering, ref and events`, async () => {
      const ref = createRef<HTMLAnchorElement>();
      const onClick = vi.fn((event) => event.preventDefault());
      const render: BreadcrumbActionProps["render"] =
        mode === "element" ? (
          <Link to="/products" />
        ) : (
          (props, state) => (
            <Link {...props} data-disabled={state.disabled} to="/products" />
          )
        );
      mount(
        <BreadcrumbActions>
          <BreadcrumbAction ref={ref} render={render} onClick={onClick}>
            Products
          </BreadcrumbAction>
          {count === 2 && <BreadcrumbAction>Acme Widget</BreadcrumbAction>}
        </BreadcrumbActions>,
      );
      if (count === 2)
        await page.getByRole("button", { name: "Parent pages" }).click();
      const item = page.getByRole(count === 1 ? "link" : "menuitem", {
        name: "Products",
      });
      await expect.element(item).toHaveAttribute("href", "/products");
      expect(item.element().tagName).toBe("A");
      expect(ref.current).toBe(item.element());
      await item.click();
      expect(onClick).toHaveBeenCalledOnce();
      if (count === 2) {
        await expect.element(page.getByRole("menu")).not.toBeInTheDocument();
        await expect
          .element(page.getByRole("button", { name: "Parent pages" }))
          .toHaveFocus();
      }
    });
  }
}

test("fragments and conditional items switch between menu, back button and no navigation", async () => {
  const onClick = vi.fn();
  const view = (count: number) => (
    <BreadcrumbActions>
      <>
        {count > 0 && (
          <BreadcrumbAction onClick={onClick}>Products</BreadcrumbAction>
        )}
        <>{count > 1 && <BreadcrumbAction>Acme Widget</BreadcrumbAction>}</>
      </>
    </BreadcrumbActions>
  );
  mount(view(2));
  await expect
    .element(page.getByRole("button", { name: "Parent pages" }))
    .toBeVisible();
  mount(view(1));
  await expect
    .element(page.getByRole("button", { name: "Parent pages" }))
    .not.toBeInTheDocument();
  await page.getByRole("button", { name: "Products" }).click();
  expect(onClick).toHaveBeenCalledOnce();
  mount(view(0));
  await expect.element(page.getByRole("navigation")).not.toBeInTheDocument();
});

test("ancestor menu supports keyboard selection, disabled items and Escape focus restoration", async () => {
  const onClick = vi.fn();
  const disabledClick = vi.fn();
  mount(
    <BreadcrumbActions menuLabel="Choose parent">
      <BreadcrumbAction onClick={onClick}>Products</BreadcrumbAction>
      <BreadcrumbAction disabled onClick={disabledClick}>
        Archived product
      </BreadcrumbAction>
      <BreadcrumbAction onClick={onClick}>Acme Widget</BreadcrumbAction>
    </BreadcrumbActions>,
  );
  const trigger = page.getByRole("button", { name: "Choose parent" });
  await trigger.click();
  await expect
    .element(page.getByRole("menuitem", { name: "Archived product" }))
    .toHaveAttribute("aria-disabled", "true");
  await userEvent.keyboard("{Escape}");
  await expect.element(trigger).toHaveFocus();
  await userEvent.keyboard("{ArrowDown}");
  await expect
    .element(page.getByRole("menuitem", { name: "Products" }))
    .toHaveFocus();
  await userEvent.keyboard("{End}{Enter}");
  expect(onClick).toHaveBeenCalledOnce();
  expect(disabledClick).not.toHaveBeenCalled();
  await expect.element(trigger).toHaveFocus();
});

test("disabled single ancestor stays inactive and uses a non-submit button", async () => {
  const onSubmit = vi.fn((event) => event.preventDefault());
  const onClick = vi.fn();
  mount(
    <form onSubmit={onSubmit}>
      <BreadcrumbActions>
        <BreadcrumbAction disabled onClick={onClick}>
          Products
        </BreadcrumbAction>
      </BreadcrumbActions>
    </form>,
  );
  const trigger = page.getByRole("button", { name: "Products" });
  await expect.element(trigger).toBeDisabled();
  await expect.element(trigger).toHaveAttribute("type", "button");
  (trigger.element() as HTMLButtonElement).click();
  expect(onSubmit).not.toHaveBeenCalled();
  expect(onClick).not.toHaveBeenCalled();
});

for (const width of [320, 1024]) {
  test(`breadcrumb header fits at ${width}px with actions and long ancestor labels`, async () => {
    await page.viewport(width, 800);
    mount(
      <Page variant="full">
        <PageHeader>
          <BreadcrumbActions data-testid="ancestors">
            <BreadcrumbAction>Products</BreadcrumbAction>
            <BreadcrumbAction>
              {"A very long product name ".repeat(8)}
            </BreadcrumbAction>
          </BreadcrumbActions>
          <PageTitle>Edit product</PageTitle>
          <PageDescription>Manage product details.</PageDescription>
          <PageActions>
            <PagePrimaryAction>Save</PagePrimaryAction>
          </PageActions>
        </PageHeader>
      </Page>,
    );
    const nav = page.getByTestId("ancestors").element().getBoundingClientRect();
    const title = page
      .getByRole("heading", { name: "Edit product" })
      .element()
      .getBoundingClientRect();
    expect(title.left).toBeGreaterThanOrEqual(nav.right);
    expect(
      Math.abs((title.top + title.bottom) / 2 - (nav.top + nav.bottom) / 2),
    ).toBeLessThan(2);
    await page.getByRole("button", { name: "Parent pages" }).click();
    const popup = page.getByRole("menu").element();
    const bounds = popup.getBoundingClientRect();
    expect(bounds.left).toBeGreaterThanOrEqual(0);
    expect(bounds.right).toBeLessThanOrEqual(width);
    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(width);
    document.documentElement.classList.add("dark");
    await expect
      .element(page.getByRole("menuitem", { name: "Products" }))
      .toBeVisible();
  });
}

test("lazy action references are counted without relying on component identity", async () => {
  const LazyAction = lazy(async () => ({ default: BreadcrumbAction }));
  mount(
    <Suspense fallback="Loading ancestors">
      <BreadcrumbActions>
        <LazyAction>Products</LazyAction>
        <LazyAction>Acme Widget</LazyAction>
      </BreadcrumbActions>
    </Suspense>,
  );
  await page.getByRole("button", { name: "Parent pages" }).click();
  await expect
    .element(page.getByRole("menuitem", { name: "Products" }))
    .toBeVisible();
  await expect
    .element(page.getByRole("menuitem", { name: "Acme Widget" }))
    .toBeVisible();
});

for (const width of [320, 1024]) {
  for (const ancestors of [0, 1, 2]) {
    for (const actions of [false, true]) {
      for (const description of [false, true]) {
        test(`page header at ${width}px: ${ancestors} ancestors, actions=${actions}, description=${description}`, async () => {
          await page.viewport(width, 800);
          const longTitle =
            "编辑商品：秋季限定系列 — " + "UnbrokenProductIdentifier".repeat(6);
          const longDescription =
            "Manage product details and availability. " +
            "UnbrokenDescription".repeat(12);
          mount(
            <Page variant="full">
              <PageHeader data-testid="header">
                <BreadcrumbActions>
                  {Array.from({ length: ancestors }, (_, index) => (
                    <BreadcrumbAction key={index}>
                      Parent {index + 1}
                    </BreadcrumbAction>
                  ))}
                </BreadcrumbActions>
                <PageTitle>{longTitle}</PageTitle>
                {description && (
                  <PageDescription data-testid="description">
                    {longDescription}
                  </PageDescription>
                )}
                {actions && (
                  <PageActions data-testid="actions">
                    <PagePrimaryAction>Save</PagePrimaryAction>
                    <PageSecondaryAction>Preview</PageSecondaryAction>
                  </PageActions>
                )}
              </PageHeader>
            </Page>,
          );
          const heading = page.getByRole("heading", { name: longTitle });
          await expect.element(heading).toBeVisible();
          const element = heading.element();
          const title = element.getBoundingClientRect();
          const header = page
            .getByTestId("header")
            .element()
            .getBoundingClientRect();
          expect(title.width).toBeGreaterThan(20);
          const trigger = heading.getByRole("button", { name: longTitle });
          await expect.element(trigger).toBeVisible();
          const label = trigger.getByText(longTitle).element();
          expect(label.scrollWidth).toBeGreaterThan(label.clientWidth);
          expect(getComputedStyle(label).textOverflow).toBe("ellipsis");
          expect(getComputedStyle(label).whiteSpace).toBe("nowrap");
          expect(getComputedStyle(element).fontSize).toBe(
            width === 320 ? "16px" : "20px",
          );
          expect(getComputedStyle(element).fontWeight).toBe("600");
          if (ancestors === 0)
            expect(title.left).toBeCloseTo(
              header.left + (width === 320 ? 16 : 0),
            );
          else {
            const nav = page
              .getByRole("navigation")
              .element()
              .getBoundingClientRect();
            expect(title.left - nav.right).toBe(width === 320 ? 12 : 8);
            expect(
              Math.abs(title.top + title.height / 2 - nav.top - nav.height / 2),
            ).toBeLessThan(2);
          }
          if (actions) {
            const buttons = page
              .getByTestId("actions")
              .element()
              .getBoundingClientRect();
            expect(title.right).toBeLessThanOrEqual(buttons.left);
            expect(buttons.right).toBeCloseTo(
              header.right - (width === 320 ? 16 : 0),
            );
            expect(
              Math.abs(
                title.top + title.height / 2 - buttons.top - buttons.height / 2,
              ),
            ).toBeLessThan(2);
            await expect
              .element(
                page.getByRole("button", {
                  name: width === 320 ? "More actions" : "Save",
                }),
              )
              .toBeVisible();
          } else
            expect(title.right).toBeCloseTo(
              header.right - (width === 320 ? 16 : 0),
            );
          if (width === 320) {
            expect(header.height).toBe(64);
            if (description)
              await expect
                .element(page.getByTestId("description"))
                .not.toBeVisible();
          } else if (description) {
            const paragraph = page.getByTestId("description");
            await expect.element(paragraph).toBeVisible();
            const bounds = paragraph.element().getBoundingClientRect();
            expect(bounds.top).toBeGreaterThanOrEqual(title.bottom);
            expect(bounds.left).toBeCloseTo(
              header.width >= 672 ? title.left : header.left,
            );
            expect(bounds.right).toBeCloseTo(header.right);
            expect(bounds.height).toBeGreaterThan(20);
          } else {
            expect(header.height).toBeCloseTo(
              Math.max(title.height, actions || ancestors ? 32 : 0) + 16,
            );
          }
          expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(
            width,
          );
        });
      }
    }
  }
}

for (const width of [375, 1024]) {
  test(`page pagination is ordered and keyboard accessible only in wide pages (${width}px)`, async () => {
    await page.viewport(width, 800);
    const previousClick = vi.fn();
    const nextClick = vi.fn();
    const submit = vi.fn((event) => event.preventDefault());
    mount(
      <form onSubmit={submit}>
        <Page variant="full">
          <PageHeader>
            <PageTitle>Product details</PageTitle>
            <PageActions>
              <PageSecondaryAction>Preview</PageSecondaryAction>
              <PagePrimaryAction type="button">Save</PagePrimaryAction>
              <PagePagination>
                <PagePreviousAction disabled onClick={previousClick} />
                <PageNextAction onClick={nextClick} />
              </PagePagination>
            </PageActions>
          </PageHeader>
          <button type="button">After header</button>
        </Page>
      </form>,
    );
    const save = page.getByRole("button", {
      name: width === 375 ? "More actions" : "Save",
    });
    await expect.element(save).toBeVisible();
    if (width === 375) {
      // Wait for the primary action to move into More before tabbing.
      await expect
        .element(page.getByRole("button", { name: "Save" }))
        .not.toBeInTheDocument();
      await expect
        .poll(() => save.element().getBoundingClientRect().width)
        .toBe(40);
    }
    const next = page.getByRole("button", { name: "Next item" });
    (save.element() as HTMLElement).focus();
    await userEvent.keyboard("{Tab}");
    if (width === 375) {
      await expect
        .element(
          container.querySelector<HTMLDivElement>(
            '[data-slot="page-pagination"]',
          ),
        )
        .not.toBeVisible();
      await expect
        .element(page.getByRole("button", { name: "After header" }))
        .toHaveFocus();
      const header = container
        .querySelector('[data-slot="page-actions"]')!
        .getBoundingClientRect();
      expect(save.element().getBoundingClientRect().right).toBeCloseTo(
        header.right,
      );
    } else {
      const group = page.getByRole("group", { name: "Item navigation" });
      await expect.element(group).toBeVisible();
      const before = save.element().getBoundingClientRect();
      const after = group.element().getBoundingClientRect();
      expect(after.left).toBeGreaterThan(before.right);
      await expect.element(next).toHaveFocus();
      const previous = page.getByRole("button", { name: "Previous item" });
      await expect.element(previous).toBeDisabled();
      (previous.element() as HTMLButtonElement).click();
      await userEvent.keyboard("{Enter}");
      expect(previousClick).not.toHaveBeenCalled();
      expect(nextClick).toHaveBeenCalledOnce();
      expect(submit).not.toHaveBeenCalled();
      const prevRadius = getComputedStyle(previous.element());
      const nextRadius = getComputedStyle(next.element());
      expect(prevRadius.borderTopRightRadius).toBe("0px");
      expect(nextRadius.borderTopLeftRadius).toBe("0px");
      await page.viewport(375, 800);
      await expect
        .element(
          container.querySelector<HTMLDivElement>(
            '[data-slot="page-pagination"]',
          ),
        )
        .not.toBeVisible();
    }
    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(width);
  });
}

for (const mode of ["element", "function"] as const) {
  test(`pagination preserves ${mode} framework Link rendering`, async () => {
    await page.viewport(1024, 800);
    const click = vi.fn((event) => event.preventDefault());
    mount(
      <Page>
        <PageActions>
          <PagePagination aria-label="Products">
            <PagePreviousAction
              aria-label="Previous product"
              render={
                mode === "element" ? (
                  <Link to="/products/1" />
                ) : (
                  (props) => <Link {...props} to="/products/1" />
                )
              }
              onClick={click}
            />
            <PageNextAction disabled render={<Link to="/products/3" />} />
          </PagePagination>
        </PageActions>
      </Page>,
    );
    const previous = page.getByRole("link", { name: "Previous product" });
    await expect.element(previous).toHaveAttribute("href", "/products/1");
    await previous.click();
    expect(click).toHaveBeenCalledOnce();
    await expect
      .element(page.getByRole("link", { name: "Next item" }))
      .toHaveAttribute("aria-disabled", "true");
  });
}

for (const variant of ["full", "compact"] as const) {
  for (const contentWidth of [671, 672]) {
    test(`${variant} page header breakpoints follow ${contentWidth}px content inside a wide viewport`, async () => {
      await page.viewport(1440, 800);
      mount(
        <Page variant={variant}>
          <PageHeader data-testid="header">
            <BreadcrumbActions>
              <BreadcrumbAction>Products</BreadcrumbAction>
            </BreadcrumbActions>
            <PageTitle>Product details</PageTitle>
            <PageDescription data-testid="description">
              Manage product details.
            </PageDescription>
            <PageActions>
              <PageSecondaryAction>Preview</PageSecondaryAction>
              <PagePrimaryAction>Save</PagePrimaryAction>
              <PagePagination>
                <PagePreviousAction />
                <PageNextAction />
              </PagePagination>
            </PageActions>
          </PageHeader>
        </Page>,
      );
      // The outer wrapper adds 16px per side; the inner content owns the query.
      container.style.width = `${contentWidth + 32}px`;
      const expanded = contentWidth >= 672;
      const heading = page
        .getByRole("heading", { name: "Product details" })
        .element();
      const title = heading.getBoundingClientRect();
      const header = page
        .getByTestId("header")
        .element()
        .getBoundingClientRect();
      const description = page
        .getByTestId("description")
        .element()
        .getBoundingClientRect();
      expect(header.width).toBe(contentWidth);
      expect(getComputedStyle(heading).fontSize).toBe(
        expanded ? "20px" : "18px",
      );
      expect(description.left).toBeCloseTo(expanded ? title.left : header.left);
      const pagination = container.querySelector<HTMLDivElement>(
        '[data-slot="page-pagination"]',
      );
      if (expanded) {
        await expect.element(pagination).toBeVisible();
        await expect
          .element(page.getByRole("button", { name: "Preview" }))
          .toBeVisible();
        await expect
          .element(page.getByRole("button", { name: "More actions" }))
          .not.toBeInTheDocument();
      } else {
        await expect.element(pagination).not.toBeVisible();
        await expect
          .element(page.getByRole("button", { name: "Preview" }))
          .not.toBeInTheDocument();
        await expect
          .element(page.getByRole("button", { name: "More actions" }))
          .toBeVisible();
      }
    });
  }
}

for (const width of [375, 1440]) {
  for (const variant of ["compact", "default", "full"] as const) {
    test(`${variant} Page measures content separately from padding at ${width}px`, async () => {
      await page.viewport(width, 800);
      const ref = createRef<HTMLDivElement>();
      mount(
        <Page
          ref={ref}
          aria-label="Product page"
          className="custom-page"
          id="product-page"
          variant={variant}
        >
          <PageHeader>
            <PageTitle>Product details</PageTitle>
          </PageHeader>
          <PageContent>Product content</PageContent>
        </Page>,
      );
      const inner = ref.current!;
      const outer = inner.parentElement!;
      const content = inner.getBoundingClientRect();
      const wrapper = outer.getBoundingClientRect();
      const maxWidth =
        variant === "compact" ? 672 : variant === "default" ? 1024 : Infinity;
      expect(content.width).toBe(Math.min(width - 32, maxWidth));
      expect(wrapper.width).toBe(width);
      expect((content.left + content.right) / 2).toBeCloseTo(width / 2);
      expect(getComputedStyle(outer).paddingLeft).toBe("16px");
      expect(getComputedStyle(inner).paddingLeft).toBe("0px");
      expect(getComputedStyle(inner).containerName).toBe("page");
      expect(inner.id).toBe("product-page");
      expect(inner.classList.contains("custom-page")).toBe(true);
      expect(inner.getAttribute("aria-label")).toBe("Product page");
      expect(document.documentElement.scrollWidth).toBe(width);
    });
  }
}

test("Page wrapper preserves flex height for PageContent", async () => {
  await page.viewport(1024, 800);
  mount(
    <div className="flex h-96 flex-col" data-testid="frame">
      <Page>
        <PageHeader>
          <PageTitle>Product details</PageTitle>
        </PageHeader>
        <PageContent data-testid="content">Details</PageContent>
      </Page>
    </div>,
  );
  const frame = page.getByTestId("frame").element().getBoundingClientRect();
  const content = page.getByTestId("content").element().getBoundingClientRect();
  expect(content.bottom).toBeCloseTo(frame.bottom - 16);
  expect(content.height).toBeGreaterThan(200);
});

for (const mode of ["element", "function"] as const) {
  for (const width of [420, 1200]) {
    test(`Props API preserves ${mode} secondary links and disabled/loading actions at ${width}px`, async () => {
      await page.viewport(width, 800);
      const click = vi.fn();
      const blocked = vi.fn();
      const link = (props: ComponentProps<"a"> = {}) => (
        <Link
          {...props}
          to="#activity"
          onClick={(event) => {
            event.preventDefault();
            props.onClick?.(event);
          }}
        />
      );
      mount(
        <Page
          primaryAction={{ label: "Save", loading: true, onAction: blocked }}
          title={<strong>Settings</strong>}
          description={
            <>
              Manage <a href="#team">your team</a>.
            </>
          }
          paginationActions={{
            previous: { disabled: true },
            next: { onAction: click },
          }}
          secondaryActions={[
            {
              label: "Activity",
              render: mode === "element" ? link() : (props) => link(props),
              onAction: click,
            },
            {
              label: "Disabled",
              disabled: true,
              render: <Link to="#disabled" />,
              onAction: blocked,
            },
            {
              label: "Loading",
              loading: true,
              render: <Link to="#loading" />,
              onAction: blocked,
            },
          ]}
        >
          Content
        </Page>,
      );
      if (width < 768) {
        await page.getByRole("button", { name: "More actions" }).click();
        await expect
          .element(page.getByRole("menuitem", { name: "Save" }))
          .toHaveAttribute("aria-disabled", "true");
      } else {
        await expect
          .element(page.getByRole("button", { name: "Save" }))
          .toBeDisabled();
      }
      const role = width < 704 ? "menuitem" : "link";
      const activity = page.getByRole(role, { name: "Activity" });
      await expect.element(activity).toHaveAttribute("href", "#activity");
      for (const name of ["Disabled", "Loading"]) {
        const item = page.getByRole(role, { name });
        await expect.element(item).toHaveAttribute("aria-disabled", "true");
        // Dispatch directly because browser automation correctly refuses disabled actions.
        (item.element() as HTMLElement).click();
      }
      expect(blocked).not.toHaveBeenCalled();
      await activity.click();
      expect(click).toHaveBeenCalledOnce();
      const next = container.querySelector('[data-slot="page-pagination"]');
      expect(next).not.toBeNull();
      if (width >= 704) {
        await page.getByRole("button", { name: "Next item" }).click();
        expect(click).toHaveBeenCalledTimes(2);
      }
    });
  }
}

test("Props API keeps rendered secondary links in desktop overflow", async () => {
  await page.viewport(1200, 800);
  const click = vi.fn();
  mount(
    <Page
      title="Settings"
      secondaryActions={[
        { label: "First" },
        { label: "Second" },
        { label: "Activity", render: <Link to="#activity" />, onAction: click },
        { label: "Fourth" },
      ]}
    >
      Content
    </Page>,
  );
  await page.getByRole("button", { name: "More actions" }).click();
  const activity = page.getByRole("menuitem", { name: "Activity" });
  await expect.element(activity).toHaveAttribute("href", "#activity");
  await activity.click();
  expect(click).toHaveBeenCalledOnce();
});

for (const mode of ["element", "function"] as const) {
  test(`Props API forwards ${mode} primary and pagination links, refs and callbacks`, async () => {
    await page.viewport(1200, 800);
    const primaryRef = createRef<HTMLElement>();
    const nextRef = createRef<HTMLElement>();
    const primaryClick = vi.fn();
    const nextClick = vi.fn();
    const render: BreadcrumbActionProps["render"] =
      mode === "element" ? (
        <Link to="#destination" />
      ) : (
        (props) => <Link {...props} to="#destination" />
      );
    mount(
      <Page
        title="Settings"
        paginationActions={{
          previous: { disabled: true, render },
          next: {
            render,
            ref: (node) => {
              nextRef.current = node;
            },
            onAction: nextClick,
          },
        }}
        primaryAction={{
          label: "Edit",
          render,
          ref: (node) => {
            primaryRef.current = node;
          },
          onAction: primaryClick,
        }}
      >
        Content
      </Page>,
    );
    for (const [name, ref] of [
      ["Edit", primaryRef],
      ["Next item", nextRef],
    ] as const) {
      const action = page.getByRole("link", { name });
      await expect.element(action).toHaveAttribute("href", "#destination");
      expect(action.element()).toBe(ref.current);
      await action.click();
    }
    expect(primaryClick).toHaveBeenCalledOnce();
    expect(nextClick).toHaveBeenCalledOnce();
    await expect
      .element(page.getByRole("link", { name: "Previous item" }))
      .toHaveAttribute("aria-disabled", "true");
  });
}

test("only clipped titles offer the full text as the page and its title change", async () => {
  await page.viewport(1440, 900);
  const render = (title: string) =>
    mount(<Page primaryAction={{ label: "Save" }} title={title} />);
  const title = "Project settings for all international storefronts";
  render(title);
  const heading = page.getByRole("heading", { name: title, level: 1 });
  const trigger = heading.getByRole("button");
  const popup = page.getByRole("dialog");
  await expect.element(heading).toHaveTextContent(title);
  await expect.element(trigger).not.toBeInTheDocument();

  container.style.width = "360px";
  await expect.element(trigger).toBeVisible();
  await trigger.hover();
  await expect.element(popup).toHaveTextContent(title);
  await page.getByRole("button", { name: "Save" }).hover();
  await expect.element(popup).not.toBeInTheDocument();
  (trigger.element() as HTMLElement).focus();
  await userEvent.keyboard("{Enter}");
  await expect.element(popup).toHaveTextContent(title);
  await userEvent.keyboard("{Escape}");
  await expect.element(trigger).toHaveFocus();
  await expect.element(popup).not.toBeInTheDocument();
  container.style.width = "920px";
  await expect.element(trigger).not.toBeInTheDocument();
  const token = "ABC123".repeat(38);
  render(token);
  await page.getByRole("button", { name: token }).click();
  await expect.element(popup).toHaveTextContent(token);
  expect(popup.element().scrollWidth).toBeLessThanOrEqual(
    popup.element().clientWidth,
  );
  render("Overview");
  await expect
    .element(page.getByRole("heading", { name: "Overview" }))
    .toBeVisible();
  await expect
    .element(page.getByRole("heading").getByRole("button"))
    .not.toBeInTheDocument();
  await expect.element(popup).not.toBeInTheDocument();
});

test("compact header keeps one menu and preserves links and form submission across resizing", async () => {
  await page.viewport(740, 620);
  const save = vi.fn();
  mount(
    <div style={{ width: 360 }}>
      <Page
        breadcrumbActions={[{ label: "Back", render: <a href="#back" /> }]}
        description="Edit details"

        primaryAction={{ label: "Save", type: "submit", form: "profile" }}
        title="Profile"
        secondaryActions={[
          { label: "Help", render: <a href="#help" /> },
          { label: "Copy", loading: true },
        ]}
      >
        <form
          id="profile"
          onSubmit={(event) => {
            event.preventDefault();
            save();
          }}
        >
          <input aria-label="Name" defaultValue="Alex" />
        </form>
      </Page>
    </div>,
  );
  const menu = page.getByRole("button", { name: "More actions" });
  await expect.element(menu).toBeVisible();
  const header = container.querySelector('[data-slot="page-header"]')!;
  await expect.poll(() => header.getBoundingClientRect().height).toBe(64);
  expect(header.getBoundingClientRect().width).toBe(360);
  await expect
    .poll(() => menu.element().getBoundingClientRect().width)
    .toBe(40);
  await expect
    .poll(
      () =>
        page
          .getByRole("link", { name: "Back" })
          .element()
          .getBoundingClientRect().width,
    )
    .toBe(40);
  await expect.element(page.getByText("Edit details")).not.toBeVisible();
  await menu.click();
  await expect
    .element(page.getByRole("menuitem", { name: "Help" }))
    .toHaveAttribute("href", "#help");
  await expect
    .element(page.getByRole("menuitem", { name: "Copy" }))
    .toHaveAttribute("aria-disabled", "true");
  await userEvent.keyboard("{Escape}");
  await expect.element(menu).toHaveFocus();
  await userEvent.keyboard("{Enter}");
  await page.getByRole("menuitem", { name: "Save" }).click();
  expect(save).toHaveBeenCalledOnce();
  await page.getByLabelText("Name").fill("Jordan");
  await page.viewport(768, 620);
  await expect.element(page.getByText("Edit details")).toBeVisible();
  await expect
    .element(page.getByRole("button", { name: "Save" }))
    .toBeVisible();
  await expect.element(page.getByLabelText("Name")).toHaveValue("Jordan");
});

test("a single primary link stays in More on wide phones and returns inline on desktop", async () => {
  await page.viewport(740, 600);
  const action = vi.fn();
  mount(
    <Page
      title="Team"
      primaryAction={{
        label: "Invite",
        render: <Link to="#invite" />,
        onAction: action,
      }}
    />,
  );
  const menu = page.getByRole("button", { name: "More actions" });
  await expect.element(menu).toBeVisible();
  await menu.click();
  const invite = page.getByRole("menuitem", { name: "Invite" });
  await expect.element(invite).toHaveAttribute("href", "#invite");
  await invite.click();
  expect(action).toHaveBeenCalledOnce();
  await menu.click();
  await page.viewport(1024, 600);
  await expect.element(invite).not.toBeInTheDocument();
  await expect
    .element(page.getByRole("link", { name: "Invite" }))
    .toBeVisible();
  await expect.element(menu).not.toBeInTheDocument();
});
