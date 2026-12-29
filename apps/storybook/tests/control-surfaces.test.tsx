import { createInstance } from "i18next";
import { I18nextProvider } from "react-i18next";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { expect, test } from "vitest";
import { Button } from "@/components/thread-ui/button";
import { CardAction } from "@/components/thread-ui/card";
import {
  Combobox,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxInput,
} from "@/components/thread-ui/combobox";
import { DataFilter } from "@/components/thread-ui/data-filter";
import { InputControl } from "@/components/thread-ui/input";
import {
  InputGroup,
  InputGroupTextarea,
} from "@/components/thread-ui/input-group";
import { MarkdownInput } from "@/components/thread-ui/markdown-input";
import { SelectRoot, SelectTrigger } from "@/components/thread-ui/select";
import { TextareaControl } from "@/components/thread-ui/textarea";
import "../styles.css";

test.for(["light", "dark"])(
  "standalone controls in %s mode share one visible surface",
  async (theme, { onTestFinished }) => {
    const i18n = createInstance();
    await i18n.init({ lng: "en", resources: {} });
    const host = document.body.appendChild(document.createElement("div"));
    const root = createRoot(host);
    host.className = theme;
    onTestFinished(() => {
      root.unmount();
      host.remove();
    });
    flushSync(() =>
      root.render(
        <I18nextProvider i18n={i18n}>
          <InputControl aria-label="Title" />
          <InputControl aria-invalid aria-label="Invalid" />
          <DataFilter filters={[]} />
          <DataFilter filters={[]} size="sm" />
          <TextareaControl aria-label="Notes" />
          <MarkdownInput label="Body" value="" onValueChange={() => {}} />
          <SelectRoot>
            <SelectTrigger>Choose</SelectTrigger>
          </SelectRoot>
          <InputGroup>
            <InputGroupTextarea aria-label="Message" />
          </InputGroup>
          <Combobox>
            <ComboboxInput aria-label="Search" />
          </Combobox>
          <Combobox multiple>
            <ComboboxChips>
              <ComboboxChipsInput aria-label="Tags" />
            </ComboboxChips>
          </Combobox>
          <Button data-testid="outline" variant="outline">
            Preview
          </Button>
          <Button data-testid="save">Save</Button>
          <Button data-testid="secondary" variant="secondary">
            Link issues
          </Button>
          <Button data-testid="ghost" variant="ghost">
            Cancel
          </Button>
          <CardAction>
            <Button>Add</Button>
          </CardAction>
        </I18nextProvider>,
      ),
    );
    const surface = (selector: string) =>
      getComputedStyle(host.querySelector(selector)!);
    const reference = document.createElement("div");
    reference.style.cssText =
      "background: var(--card); border: 1px solid var(--input)";
    host.append(reference);
    const expected = getComputedStyle(reference);
    await expect
      .poll(
        () =>
          host.querySelector('[data-slot="markdown-editor"] [role="textbox"]'),
        { timeout: 5000 },
      )
      .toBeTruthy();
    const shadow = "0px 1px 2px";
    const fields = [
      '[data-slot="textarea"]',
      '[data-slot="markdown-editor"] [role="textbox"]',
      '[data-slot="select-trigger"]',
      '[data-slot="input-group"]:has(textarea)',
      '[data-slot="input-group"]:has(input)',
      '[data-slot="combobox-chips"]',
    ];
    for (const selector of [
      '[data-slot="input"]',
      ...fields,
      '[data-testid="outline"]',
    ]) {
      const style = surface(selector);
      expect(style.backgroundColor, selector).toBe(expected.backgroundColor);
      expect(style.borderTopColor, selector).toBe(expected.borderTopColor);
      expect(style.borderTopWidth, selector).toBe("1px");
      expect(style.boxShadow, selector).toContain(shadow);
    }
    const nested = host.querySelectorAll('[data-slot="input-group-control"]');
    expect(nested).toHaveLength(2);
    for (const inner of nested) {
      expect(getComputedStyle(inner).borderTopWidth).toBe("0px");
      expect(getComputedStyle(inner).boxShadow).not.toContain(shadow);
    }
    const outline = surface('[data-testid="outline"]');
    for (const selector of [
      '[data-testid="save"]',
      '[data-testid="secondary"]',
    ]) {
      const style = surface(selector);
      expect(style.backgroundClip, selector).toBe("border-box");
      expect(style.height, selector).toBe(outline.height);
      expect(style.boxShadow, selector).toContain(shadow);
    }
    expect(surface('[data-testid="ghost"]').boxShadow).not.toContain(shadow);
    expect(surface('[data-slot="card-action"] button').boxShadow).not.toContain(
      shadow,
    );

    const input = host.querySelector<HTMLInputElement>('[data-slot="input"]')!;
    const appearance = (element: Element) => {
      const { backgroundColor, borderColor, boxShadow } =
        getComputedStyle(element);
      return { backgroundColor, borderColor, boxShadow };
    };
    const idle = appearance(input);
    input.focus();
    await expect
      .poll(() => appearance(input).boxShadow)
      .toContain("0px 0px 0px 2px");
    const focused = appearance(input);
    reference.style.color =
      theme === "dark"
        ? "color-mix(in oklab, var(--primary) 56%, white)"
        : "color-mix(in srgb, var(--primary) 75%, white)";
    expect(focused.borderColor).toBe(expected.color);
    expect(focused.boxShadow).toContain(
      theme === "dark" ? " / 0.18)" : " / 0.07)",
    );
    expect(focused.boxShadow).toContain(shadow);
    for (const selector of fields) {
      const field = host.querySelector<HTMLElement>(selector)!;
      const control =
        field.querySelector<HTMLElement>("input, textarea") ?? field;
      control.focus();
      await expect
        .poll(() => appearance(field), { message: selector })
        .toEqual(focused);
    }
    for (const size of ["default", "sm"]) {
      const bar = host.querySelector(
        `[data-size="${size}"] [data-slot="data-filter-views"] > div`,
      )!;
      expect(appearance(bar), size).toEqual(idle);
      bar.querySelector("input")!.focus();
      await expect.poll(() => appearance(bar)).toEqual(focused);
    }
    const invalid = host.querySelector<HTMLInputElement>(
      '[aria-label="Invalid"]',
    )!;
    const error = appearance(invalid);
    expect(error.borderColor).not.toBe(idle.borderColor);
    invalid.focus();
    await Promise.all(
      invalid.getAnimations().map((animation) => animation.finished),
    );
    expect(appearance(invalid)).toEqual(error);
  },
);
