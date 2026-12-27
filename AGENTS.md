# Thread UI

Thread UI distributes React components built with Base UI, React and Tailwind Variants, hooks, libraries and themes through a shadcn registry.

## Choose the task

- Changing this repository's packages, Storybook, docs or registry? Follow [thread-ui-maintainer](.agents/skills/thread-ui-maintainer/SKILL.md) and [CONTRIBUTING.md](CONTRIBUTING.md).
- Building an application with installed components? Use [thread-ui](.agents/skills/thread-ui/SKILL.md). It is independently installable.

## Find the source

- `components/` owns the base primitives and composed UI. The excluded `packages/shadcn-ui/` snapshot is a design reference only.
- `hooks/`, `libs/` and `themes/` share the component registry namespace.
- `locales/` supplies English and Chinese strings. `themes/default-theme/theme.css` supplies shared tokens.
- `apps/storybook/stories/` contains interactive examples and browser checks.
- `apps/docs/content/docs/` documents usage. `apps/docs/lib/` builds and searches registry items.

Keep changes scoped to the owning layer. Verify the affected consumer behavior and report the checks run.
