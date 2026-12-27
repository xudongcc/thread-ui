---
name: thread-ui-maintainer
description: Maintain xudongcc/thread-ui upstream. Use when changing shared React component APIs, Base UI primitives, translations, Storybook examples and browser tests, shadcn registry packaging, search, hooks, libraries or themes. For building a screen with installed Thread UI components, use thread-ui.
---

# Maintain Thread UI

Start with the affected consumer interaction or installed file. Read the checkout's `CONTRIBUTING.md`, then choose a path.

- [Component and Storybook changes](references/components.md) for public props, composition, keyboard interaction, localization and visual states.
- [Registry and installation](references/registry.md) for item discovery, dependency mapping, targets, themes and consumer checks.

When implementing or reviewing shared components, use `cva()` from `class-variance-authority` for every component and styled subcomponent, including those with no variants. See [component styles](references/components.md#component-styles).

Trace one representative case through the source and its test before generalizing. If an app can express the requirement with an existing slot, show that usage. Extend the shared contract when the same behavior needs coordinated changes across internal surfaces.

Keep API examples, exported types and runtime behavior consistent. Update the application skill when a change alters its advice. Report what changes for existing consumers, how you verified it and any steps that require reinstalling an item.
