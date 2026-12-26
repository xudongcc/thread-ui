# Maintaining Thread UI

Use the Node version in `.nvmrc` and pnpm version in `package.json`. Run `pnpm install --frozen-lockfile` from the repository root. When adding dependencies, update the owning package and lockfile together.

## Change a public behavior

1. Describe the user action and expected result. Find a nearby example in `apps/storybook/stories/` and read the corresponding package's exports. Reproduce a defect before fixing it.
2. Choose the smallest change that serves consumers. Keep app policy in the caller. For optional props, exercise both the new value and the existing default. Keep fixtures and tests under `__tests__/` so they stay out of the registry.
3. Update the relevant story and consumer docs when usage changes. Check editable and read-only states, translations and keyboard behavior where affected. See the [Storybook guide](apps/storybook/README.md) for Chromium setup, source examples and accessibility checks.
4. If an install changes, verify both the catalog and the installed files in a disposable app. Include dependency, alias and migration implications in the review.

## Verify the change

Choose checks based on what changed. For example, run the following for table behavior and its story.

```sh
pnpm --filter @repo/data-table test
pnpm --filter @repo/data-table check-types
pnpm --filter @repo/storybook test stories/data-table.stories.tsx
```

For registry changes run `node --test apps/docs/lib/__tests__/*.test.mjs`. For shared Storybook changes run `pnpm --filter @repo/storybook check-types` and `pnpm storybook:test`. Check [CI](.github/workflows/ci.yml) for the current repository gates, including `pnpm lint` and `pnpm build`. Use `pnpm exec prettier --check` with the edited paths for formatting.

## Maintain the skills

The [application skill](.agents/skills/thread-ui/SKILL.md) travels to consumer projects. The [maintainer skill](.agents/skills/thread-ui-maintainer/SKILL.md) guides work on this repository. Keep examples linked to real source and each skill usable on its own.

When changing guidance, add a realistic prompt and observable expectations to its `evals/evals.json`. Try the prompt in a fresh session with and without the candidate, including a request intended for the other skill. Compare the chosen skill and proposed behavior. A valid JSON file alone cannot verify routing.

Before distributing an update, run `npx skills add . --list` here. In a disposable project install only the intended skill from the checkout's absolute path, inspect the files, then repeat from GitHub after publishing. Update downstream copies through the CLI.
