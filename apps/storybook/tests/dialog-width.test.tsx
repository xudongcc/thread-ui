import { createInstance } from "i18next";
import { I18nextProvider } from "react-i18next";
import { beforeAll, expect, test } from "vitest";
import { page } from "vitest/browser";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/thread-ui/dialog";
import "../styles.css";

const i18n = createInstance();
beforeAll(async () => {
  await i18n.init({ lng: "en", resources: {} });
});

for (const [size, width] of [
  [undefined, 448],
  ["sm", 384],
  ["md", 448],
  ["lg", 576],
  ["xl", 768],
] as const) {
  test(`dialog ${size ?? "default"} switches placement at 48rem`, async () => {
    const container = document.createElement("div");
    document.body.append(container);
    const root = createRoot(container);
    try {
      await page.viewport(1280, 900);
      flushSync(() =>
        root.render(
          <I18nextProvider i18n={i18n}>
            <Dialog open>
              <DialogContent showCloseButton={false} size={size}>
                <DialogTitle>Choose a task</DialogTitle>
              </DialogContent>
            </Dialog>
          </I18nextProvider>,
        ),
      );
      const popup = page.getByRole("dialog");
      await expect.element(popup).toBeVisible();
      for (const viewport of [1280, 767, 375, 768]) {
        await page.viewport(viewport, 900);
        await expect
          .poll(() => {
            const rect = popup.element().getBoundingClientRect();
            return [
              Math.round(rect.width),
              Math.round(rect.left),
              Math.round(
                viewport < 768 ? rect.bottom : rect.top + rect.height / 2,
              ),
            ];
          })
          .toEqual(
            viewport < 768
              ? [viewport - 16, 8, 892]
              : [
                  Math.min(width, viewport - 32),
                  Math.max((viewport - width) / 2, 16),
                  450,
                ],
          );
      }
    } finally {
      flushSync(() => root.unmount());
      container.remove();
    }
  });
}
