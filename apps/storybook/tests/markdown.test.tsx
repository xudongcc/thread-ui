import { createInstance } from "i18next";
import { useState } from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { I18nextProvider } from "react-i18next";
import { expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import en from "@repo/locales/en/thread-ui.json";
import zh from "@repo/locales/zh/thread-ui.json";
import { MarkdownInput } from "@/components/thread-ui/markdown-input";
import "../styles.css";

function Draft() {
  const [value, setValue] = useState("");
  return (
    <form aria-label="Draft">
      <MarkdownInput
        dnd={false}
        label="Body"
        name="body"
        value={value}
        onValueChange={setValue}
      />
    </form>
  );
}

test.each([
  ["en", "Checklist"],
  ["zh", "待办清单"],
])(
  "inserts a checklist into a %s draft and submits Markdown",
  async (lng, command) => {
    const i18n = createInstance();
    await i18n.init({
      lng,
      resources: { en: { "thread-ui": en }, zh: { "thread-ui": zh } },
    });
    const container = document.body.appendChild(document.createElement("div"));
    const root = createRoot(container);
    try {
      flushSync(() =>
        root.render(
          <I18nextProvider i18n={i18n}>
            <Draft />
          </I18nextProvider>,
        ),
      );
      await page.getByRole("textbox", { name: "Body" }).click();
      await userEvent.keyboard("/");
      await page.getByRole("option", { name: command, exact: true }).click();
      await userEvent.keyboard("Item");
      const draft = () =>
        new FormData(container.querySelector("form")!).get("body");
      await expect.poll(draft).toBe("- [ ] Item");
      await page.getByRole("checkbox").click();
      await expect.poll(draft).toBe("- [x] Item");
    } finally {
      flushSync(() => root.unmount());
      container.remove();
    }
  },
);
