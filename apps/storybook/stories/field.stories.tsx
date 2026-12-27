import { expect } from "storybook/test";
import { testOnly } from "./utils/test-only";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
} from "@/components/thread-ui/field";
import { Label } from "@/components/thread-ui/label";
import { Separator } from "@/components/thread-ui/separator";

const meta = {
  id: "components-field",
  title: "Forms/Field",
  component: Field,
} satisfies Meta<typeof Field>;
export default meta;
export const Grouped: StoryObj<typeof meta> = {
  render: () => (
    <FieldSet>
      <FieldLegend>Contact</FieldLegend>
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="name">Name</FieldLabel>
          <input id="name" />
        </Field>
        <FieldSeparator>or</FieldSeparator>
        <Field orientation="horizontal">
          <Label htmlFor="email">Email</Label>
          <Separator orientation="vertical" />
          <input id="email" />
        </Field>
      </FieldGroup>
    </FieldSet>
  ),
  play: testOnly(async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByText("Name"));
    await expect(canvas.getByRole("textbox", { name: "Name" })).toHaveFocus();
    await expect(canvas.getAllByRole("separator")).toHaveLength(2);
  }),
};
export const Errors: StoryObj<typeof meta> = {
  render: () => (
    <FieldError
      errors={[
        { message: "Required" },
        { message: "Required" },
        undefined,
        { message: "Choose a value" },
      ]}
    />
  ),
  play: testOnly(async ({ canvas }) => {
    await expect(canvas.getAllByRole("listitem")).toHaveLength(2);
  }),
};
