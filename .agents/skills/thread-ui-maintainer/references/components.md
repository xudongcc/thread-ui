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
