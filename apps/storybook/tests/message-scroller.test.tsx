import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import type { Root } from "react-dom/client";
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from "@/components/thread-ui/message-scroller";
import "../styles.css";

let host: HTMLDivElement;
let root: Root;
beforeEach(() => {
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
});
afterEach(() => {
  root.unmount();
  host.remove();
});
async function render({
  first = 1,
  count = 12,
  height = 48,
  autoScroll = true,
  initial = "end",
}: {
  first?: number;
  count?: number;
  height?: number;
  autoScroll?: boolean;
  initial?: "start" | "end" | "last-anchor";
} = {}) {
  flushSync(() =>
    root.render(
      <div style={{ height: 240 }}>
        <MessageScrollerProvider
          autoScroll={autoScroll}
          defaultScrollPosition={initial}
        >
          <MessageScroller>
            <MessageScrollerViewport>
              <MessageScrollerContent aria-label="Chat" role="log">
                {Array.from({ length: count }, (_, i) => (
                  <MessageScrollerItem
                    key={i + first}
                    messageId={String(i + first)}
                    scrollAnchor={i + first === 6}
                    style={{ height: i === count - 1 ? height : 48 }}
                  >
                    Message {i + first}
                  </MessageScrollerItem>
                ))}
              </MessageScrollerContent>
            </MessageScrollerViewport>
            <MessageScrollerButton aria-label="Jump to latest" />
          </MessageScroller>
        </MessageScrollerProvider>
      </div>,
    ),
  );
  await frames();
  return page.getByRole("log").element().parentElement!;
}

async function frames() {
  await new Promise<void>((resolve) =>
    requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
  );
}

async function scrollUp(viewport: HTMLElement, top: number) {
  // Signal user intent before moving the viewport during a programmatic jump.
  viewport.dispatchEvent(
    new WheelEvent("wheel", {
      bubbles: true,
      deltaY: top - viewport.scrollTop,
    }),
  );
  viewport.scrollTop = top;
  await frames();
  expect(viewport.scrollTop).toBe(top);
}

function atBottom(node: HTMLElement) {
  return node.scrollHeight - node.scrollTop - node.clientHeight <= 1;
}

test("follows streamed text only while the reader stays at the end", async () => {
  const viewport = await render();
  expect(atBottom(viewport)).toBe(true);
  await render({ height: 156 });
  expect(atBottom(viewport)).toBe(true);
  await scrollUp(viewport, 100);
  await render({ height: 300 });
  await render({ count: 13 });
  expect(viewport.scrollTop).toBe(100);
  const scrollTo = vi.spyOn(viewport, "scrollTo");
  await page.getByRole("button", { name: "Jump to latest" }).click();
  expect(scrollTo).toHaveBeenCalledWith(
    expect.objectContaining({ behavior: "smooth" }),
  );
  await expect.poll(() => atBottom(viewport)).toBe(true);
  await render({ count: 14 });
  expect(atBottom(viewport)).toBe(true);
});
test("keeps the same item in place when prepending a history page", async () => {
  const viewport = await render();
  await scrollUp(viewport, 280);
  const message = page.getByText("Message 5", { exact: true }).element();
  const offset = () =>
    message.getBoundingClientRect().top - viewport.getBoundingClientRect().top;
  const top = offset();
  // Loading history can also remove a status banner above the viewport.
  host.style.paddingTop = "32px";
  await render({ first: -4, count: 17 });
  expect(offset()).toBeCloseTo(top);
});
test("keeps the default 64px peek above the latest prompt and lets the keyboard move through history", async () => {
  const viewport = await render({ initial: "last-anchor" });
  const prompt = page.getByText("Message 6").element();
  expect(prompt.getBoundingClientRect().top).toBeCloseTo(
    viewport.getBoundingClientRect().top + 64,
  );
  await userEvent.tab();
  expect(document.activeElement).toBe(viewport);
  await userEvent.keyboard("{Home}");
  await expect.poll(() => viewport.scrollTop).toBe(0);
});
test("applies the initial position when data arrives and honors disabled following", async () => {
  await render({ count: 0, autoScroll: false });
  const viewport = await render({ autoScroll: false });
  expect(atBottom(viewport)).toBe(true);
  const top = viewport.scrollTop;
  await render({ autoScroll: false, count: 13 });
  expect(viewport.scrollTop).toBe(top);
});

test("initializes and follows replies when the log mounts after its viewport", async () => {
  flushSync(() =>
    root.render(
      <div style={{ height: 240 }}>
        <MessageScrollerProvider autoScroll>
          <MessageScroller>
            <MessageScrollerViewport />
            <MessageScrollerButton aria-label="Jump to latest" />
          </MessageScroller>
        </MessageScrollerProvider>
      </div>,
    ),
  );
  const viewport = await render();
  expect(atBottom(viewport)).toBe(true);
  await render({ height: 156 });
  expect(atBottom(viewport)).toBe(true);
});
