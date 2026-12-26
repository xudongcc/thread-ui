# Form layout and values

[Contact details](https://github.com/xudongcc/thread-ui/blob/main/apps/storybook/stories/form-layout.stories.tsx) uses two `FormLayoutItem` children with `span="1/2"` for names, then full-width email and notes. `FormLayout` stacks items in source order as the container narrows. Keep a real form around it for submission.

- Bind labels, descriptions and validation messages to the corresponding fields. Reuse the app's form library and submit handler.
- Read the [Input event](https://github.com/xudongcc/thread-ui/blob/main/apps/storybook/stories/examples/input.tsx) from `event.target.value`. The [multiple Select](https://github.com/xudongcc/thread-ui/blob/main/apps/storybook/stories/examples/select-multiple.tsx) uses `multiple`, an array value and `onValueChange`. Use [CheckboxGroup](https://github.com/xudongcc/thread-ui/blob/main/apps/storybook/stories/examples/checkbox-group.tsx) for a short visible set of choices.
- Keep IDs separate from translated labels. Normalize values at the form boundary and send only editable fields. Disable repeat submission while saving.

Try submitting by keyboard, fixing a validation error and retrying a failed save. Retain input on failure. After success update the saved baseline so unchanged fields no longer appear dirty.
