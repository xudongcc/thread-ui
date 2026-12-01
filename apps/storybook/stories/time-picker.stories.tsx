import { expect, waitFor, within } from "storybook/test";
import { TimePanelExample } from "./examples/time-panel";
import panelImplementation from "./examples/time-panel.tsx?raw";
import { TimePickerExample } from "./examples/time-picker";
import implementation from "./examples/time-picker.tsx?raw";
import { withExampleSource } from "./utils/example-source";
import { testOnly } from "./utils/test-only";
import type { Meta, StoryObj } from "@storybook/react-vite";

import { TimePicker } from "@/components/thread-ui/time-picker";

const meta = {
  id: "components-timepicker",
  title: "Forms/TimePicker",
  component: TimePicker,
  args: { value: "09:30:15" },
  argTypes: { value: { control: false }, render: { control: false } },
  render: (args) => <TimePickerExample {...args} />,
  parameters: {
    docs: {
      source: withExampleSource(implementation),
      description: {
        component:
          "An hour, minute, and second time picker in a popover, paired with the standalone TimePanel for inline selection.",
      },
    },
  },
} satisfies Meta<typeof TimePicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Props API",
};

export const StandalonePanel: Story = {
  parameters: {
    docs: {
      source: withExampleSource(panelImplementation),
    },
  },
  render: (args) => <TimePanelExample {...args} />,
};

export const WithoutSeconds: Story = {
  args: { value: "14:45", showSeconds: false },
};

export const TwelveHourClock: Story = {
  args: { value: "14:30:00", use12Hours: true, minuteStep: 5 },
};

export const Empty: Story = {
  args: { value: undefined },
};

export const TimeRange: Story = {
  globals: { locale: "en" },
  args: {
    value: "12:00:00",
    min: "09:30:00",
    max: "18:15:30",
  },
  play: testOnly(async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "12:00:00" }));
    const body = within(canvasElement.ownerDocument.body);

    const hoursGroup = await body.findByRole("group", { name: "Hours" });
    const minutesGroup = body.getByRole("group", { name: "Minutes" });

    await expect(
      within(hoursGroup).getByRole("button", { name: "08" }),
    ).toBeDisabled();
    await expect(
      within(hoursGroup).getByRole("button", { name: "19" }),
    ).toBeDisabled();

    // Selecting boundary hour 09 clamps minutes up to minTime (09:30:00).
    await userEvent.click(
      within(hoursGroup).getByRole("button", { name: "09" }),
    );
    await expect(canvas.getByLabelText("Selected time")).toHaveTextContent(
      "09:30:00",
    );
    await expect(
      within(minutesGroup).getByRole("button", { name: "29" }),
    ).toBeDisabled();

    // Selecting boundary hour 18 clamps minutes down to maxTime (18:15:30).
    await userEvent.click(
      within(hoursGroup).getByRole("button", { name: "18" }),
    );
    await expect(canvas.getByLabelText("Selected time")).toHaveTextContent(
      "18:15:30",
    );

    await userEvent.click(body.getByRole("button", { name: "OK" }));
    await waitFor(() =>
      expect(body.queryByRole("dialog")).not.toBeInTheDocument(),
    );
  }),
};

export const SelectTime: Story = {
  globals: { locale: "en" },
  args: { value: "09:30:15" },
  play: testOnly(async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "09:30:15" }));
    const body = within(canvasElement.ownerDocument.body);

    const hoursGroup = await body.findByRole("group", { name: "Hours" });
    const minutesGroup = body.getByRole("group", { name: "Minutes" });
    const secondsGroup = body.getByRole("group", { name: "Seconds" });

    await userEvent.click(
      within(hoursGroup).getByRole("button", { name: "14" }),
    );
    await userEvent.click(
      within(minutesGroup).getByRole("button", { name: "05" }),
    );
    await userEvent.click(
      within(secondsGroup).getByRole("button", { name: "42" }),
    );

    await expect(canvas.getByLabelText("Selected time")).toHaveTextContent(
      "14:05:42",
    );

    await userEvent.click(body.getByRole("button", { name: "OK" }));
    await waitFor(() =>
      expect(body.queryByRole("dialog")).not.toBeInTheDocument(),
    );
  }),
};

export const SelectTwelveHourTime: Story = {
  globals: { locale: "en" },
  args: {
    value: "09:15:00",
    use12Hours: true,
    showSeconds: false,
    minuteStep: 5,
  },
  play: testOnly(async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "09:15:00" }));
    const body = within(canvasElement.ownerDocument.body);

    const hoursGroup = await body.findByRole("group", { name: "Hours" });
    const periodGroup = body.getByRole("group", { name: "Period" });

    await userEvent.click(
      within(hoursGroup).getByRole("button", { name: "03" }),
    );
    await userEvent.click(
      within(periodGroup).getByRole("button", { name: "PM" }),
    );

    await expect(canvas.getByLabelText("Selected time")).toHaveTextContent(
      "15:15",
    );

    await userEvent.click(body.getByRole("button", { name: "OK" }));
    await waitFor(() =>
      expect(body.queryByRole("dialog")).not.toBeInTheDocument(),
    );
  }),
};
