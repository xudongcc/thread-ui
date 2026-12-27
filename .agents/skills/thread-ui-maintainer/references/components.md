# Change a shared component

## Example task: custom boolean labels

Suppose callers want “In use” and “Unused” in a filter. Start at `components/data-filter/types/data-filter-item-checkbox-props.ts`. Trace `components/data-filter-default-field.tsx` to the checkbox editor and `components/data-filter-tag-item.tsx` to `utils/get-data-filter-default-render-value.ts` inside that package.

A tag-only formatter leaves the editor unchanged. If both surfaces need the same labels, expose optional field-level labels, resolve them consistently and preserve translated defaults. Keep the business strings in the caller. Test true, false and clearing separately. Check the unchanged field too.

Use `components/data-filter/__tests__/data-filter.component.test.tsx` for interaction coverage and `data-filter.test-d.tsx` beside it for type contracts. Reuse the [DataFilter stories](https://github.com/xudongcc/thread-ui/blob/main/apps/storybook/stories/data-filter.stories.tsx) for a visible scenario.

## Demonstrate and verify

- Follow nearby stories and preserve existing IDs. Put reusable examples in `apps/storybook/stories/examples/`. When a story shows source, keep the displayed snippet tied to its implementation.
- Add a `play` interaction using `storybook/test` for the changed behavior. Query portalled content from the document when it lives outside the canvas. Exercise keyboard activation and focus return for menus and dialogs.
- Check English and Chinese with the language toolbar and light and dark themes including overlays. Put shared strings in `locales/en/thread-ui.json` and `locales/zh/thread-ui.json`.
- Run `pnpm --filter @repo/storybook test stories/data-filter.stories.tsx` for this example. Keep accessibility checks active. For new dependencies or registry-visible files also follow the registry guide.

## Reproduce layout and table failures

- For an overlay that covers content, inspect the shared scroll container first. [Layout browser tests](https://github.com/xudongcc/thread-ui/blob/main/apps/storybook/tests/layout.test.tsx) check the mobile trigger against the viewport, scrolling, focus return and full height without a collapsible sidebar. Bottom padding alone leaves intermediate rows under a floating control.
- For a row interaction, start on a nested cell. [DataTable tests](https://github.com/xudongcc/thread-ui/blob/main/components/data-table/__tests__/data-table.component.test.tsx) check the DOM row and public row passed to drop handlers. Preserve default behavior when handlers are absent. Keep ordering rules, permission checks and persistence in the consumer.
- For [Page width tests](https://github.com/xudongcc/thread-ui/blob/main/apps/storybook/tests/page-width.test.tsx), resize the host at a fixed viewport. Measure the centered content after wrapper padding and the point at which the section grid stacks. Check the installed variant and consumer constraints before changing shared width tokens. Test both orders of the unequal spans and a pair of halves. Include the grid gap in width ratios and check that each section fills the row in source order just below the threshold.

- For responsive tables, test the viewport and the host independently. At a 767px viewport expect list items. At 768px expect rows, even in a 375px host. Verify selection, hidden fields, menus, pinned scrolling, empty states, pagination and keyboard controls. Check that the registry ships `list.tsx` with the column types and renderer.

- For doubled gaps between Cards, check the grid and the section separately in [the width tests](https://github.com/xudongcc/thread-ui/blob/main/apps/storybook/tests/page-width.test.tsx). Measure visible siblings with a hidden last child and a narrow `display: contents` section. Use the section's flex gap so only the active layout adds space. Keep Card ownership in the consuming feature and check both themes before changing color tokens.

- For [PageTitle](https://github.com/xudongcc/thread-ui/blob/main/components/page/page-title.tsx), measure the rendered label after navigation and actions take their space. In [browser tests](https://github.com/xudongcc/thread-ui/blob/main/apps/storybook/tests/breadcrumb-actions.test.tsx), change both the container width and the title. Only clipped strings get a trigger. Check hover, keyboard dismissal and focus, custom JSX, and the registry's `popover` dependency. Check that the title prop and composed `PageTitle` each render one level-one heading, including custom inline JSX. In the narrow case verify the full accessible name remains on that heading when its button opens the popover.

## Component styles

Define each component’s base classes once at module scope with `tv()`. Apply this to primitives, composite components and their styled parts. For one appearance, use `tv({ base })` and pass caller overrides to the recipe as `{ className }`. Use slots when one variant changes multiple parts. Prefer Base UI data attributes for interactive states. For a state callback, defer merging with `mergeClassName` from Thread UI common until Base UI supplies the current state.

```tsx
import { tv } from "tailwind-variants";
import type { ComponentProps } from "react";

const bodyVariants = tv({ base: "min-w-0 px-3 md:px-4" });

function Body({ className, ...props }: ComponentProps<"div">) {
  return <div className={bodyVariants({ className })} {...props} />;
}
```

For existing nullable variants, wrap the recipe with `allowNullVariants` from Thread UI common so explicit `null` skips the default. For real options such as Button’s `variant` and `size`, use `variants`, `defaultVariants` and `VariantProps<typeof buttonVariants>`. Keep responsive and state selectors in the class strings. Preserve existing public props and defaults. A single appearance needs no empty configuration, artificial variant or extra prop.

Declare `tailwind-variants` in the owning component package’s runtime dependencies. Update the lockfile and verify the generated registry item includes it.
