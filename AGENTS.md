# Thread UI

Thread UI distributes React components built with shadcn/ui and Base UI, hooks, libraries and themes through a shadcn registry.

## Choose the task

- Changing this repository's packages, Storybook, docs or registry? Follow [thread-ui-maintainer](.agents/skills/thread-ui-maintainer/SKILL.md) and [CONTRIBUTING.md](CONTRIBUTING.md).
- Building an application with installed components? Use [thread-ui](.agents/skills/thread-ui/SKILL.md). It is independently installable.

## Find the source

- `components/` contains shared UI. `packages/shadcn-ui/` provides the base primitives.
- `hooks/`, `libs/` and `themes/` share the component registry namespace.
- `locales/` supplies English and Chinese strings. `themes/default-theme/theme.css` supplies shared tokens.
- `apps/storybook/stories/` contains interactive examples and browser checks.
- `apps/docs/content/docs/` documents usage. `apps/docs/lib/` builds and searches registry items.

Keep changes scoped to the owning layer. Verify the affected consumer behavior and report the checks run.
