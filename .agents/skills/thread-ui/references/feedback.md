# Feedback and recovery

Check the application root first. [AppProvider](https://github.com/xudongcc/thread-ui/blob/main/apps/storybook/stories/app-provider.stories.tsx) takes an i18n instance and supplies the alert dialog and toast providers. Reuse existing providers.

For deletion, follow the [confirmation example](https://github.com/xudongcc/thread-ui/blob/main/apps/storybook/stories/examples/alert-dialog.tsx). Await `alertDialog({ title, description })` and return on cancellation. While the write runs, prevent a second submission. Announce success with `toast.add` after the write succeeds.

If a subsequent refresh fails, offer a read retry in the page or a [toast action](https://github.com/xudongcc/thread-ui/blob/main/apps/storybook/stories/toast.stories.tsx). Keep the completed mutation out of the retry callback.

- During an initial read, show progress. During refetch, preserve usable controls and focus.
- For a failed read, show the error and an appropriate recovery action.
- On a successful zero-row result, use the table's empty state or [Empty](https://github.com/xudongcc/thread-ui/blob/main/apps/storybook/stories/empty.stories.tsx). Suggest clearing filters when criteria hid the results.

Test cancellation with zero writes, then confirmation followed by a failed refresh and retry with one write total.
