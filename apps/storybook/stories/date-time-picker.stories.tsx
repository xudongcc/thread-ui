import { expect, waitFor, within } from "storybook/test";
import { DateTimePanelExample } from "./examples/date-time-panel";
import panelImplementation from "./examples/date-time-panel.tsx?raw";
import { DateTimePickerExample } from "./examples/date-time-picker";
import implementation from "./examples/date-time-picker.tsx?raw";
import { withExampleSource } from "./utils/example-source";
import { testOnly } from "./utils/test-only";
import type { Meta, StoryObj } from "@storybook/react-vite";

import { DateTimePicker } from "@/components/thread-ui/date-time-picker";

const referenceDate = new Date(2026, 8, 21, 14, 30, 15);

const meta = {
  id: "components-datetimepicker",
  title: "Forms/DateTimePicker",
  component: DateTimePicker,
  args: {
    selected: referenceDate,
    today: referenceDate,
  },
  argTypes: { selected: { control: false }, render: { control: false } },
  render: (args) => <DateTimePickerExample {...args} />,
  parameters: {
    docs: {
      source: withExampleSource(implementation),
      description: {
        component:
          "A date and time picker combining a localized Calendar with an hour, minute, and second TimePanel in a popover.",
      },
    },
  },
} satisfies Meta<typeof DateTimePicker>;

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
  render: (args) => <DateTimePanelExample {...args} />,
};

export const WithoutSeconds: Story = {
  args: { showSeconds: false },
};

export const TwelveHourClock: Story = {
  args: { use12Hours: true, minuteStep: 5 },
};

export const Empty: Story = {
  args: { selected: undefined },
};

export const TimeRange: Story = {
  globals: { locale: "en" },
  args: {
    selected: new Date(2026, 8, 21, 12, 0, 0),
    min: new Date(2026, 8, 21, 9, 30, 0),
    max: new Date(2026, 8, 23, 18, 15, 30),
  },
  play: testOnly(async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: "2026-09-21 12:00:00" }),
    );
    const body = within(canvasElement.ownerDocument.body);

    // Dates outside [min, max] are disabled on the calendar.
    await expect(
      await body.findByRole("button", { name: /September 20, 2026/ }),
    ).toBeDisabled();
    await expect(
      body.getByRole("button", { name: /September 24, 2026/ }),
    ).toBeDisabled();

    // On min boundary date (Sep 21), hours before 09 are disabled.
    const hoursGroup = body.getByRole("group", { name: "Hours" });
    await expect(
      within(hoursGroup).getByRole("button", { name: "08" }),
    ).toBeDisabled();
    await expect(
      within(hoursGroup).getByRole("button", { name: "19" }),
    ).toBeEnabled();

    await userEvent.click(
      within(hoursGroup).getByRole("button", { name: "09" }),
    );
    await expect(
      canvas.getByLabelText("Selected date and time"),
    ).toHaveTextContent("2026-09-21 09:30:00");

    // Moving to a middle date (Sep 22) unlocks all 24 hours.
    await userEvent.click(
      body.getByRole("button", { name: /September 22, 2026/ }),
    );
    await expect(
      within(hoursGroup).getByRole("button", { name: "08" }),
    ).toBeEnabled();

    // Moving to max boundary date (Sep 23) disables hours after 18.
    await userEvent.click(
      body.getByRole("button", { name: /September 23, 2026/ }),
    );
    await expect(
      within(hoursGroup).getByRole("button", { name: "19" }),
    ).toBeDisabled();

    await userEvent.click(body.getByRole("button", { name: "OK" }));
    await waitFor(() =>
      expect(body.queryByRole("dialog")).not.toBeInTheDocument(),
    );
  }),
};

export const SelectDateAndTime: Story = {
  globals: { locale: "en" },
  play: testOnly(async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: "2026-09-21 14:30:15" }),
    );
    const body = within(canvasElement.ownerDocument.body);

    await userEvent.click(
      await body.findByRole("button", { name: /September 22, 2026/ }),
    );

    // Selecting a new date preserves the existing time.
    await expect(
      canvas.getByLabelText("Selected date and time"),
    ).toHaveTextContent("2026-09-22 14:30:15");

    const hoursGroup = body.getByRole("group", { name: "Hours" });
    const minutesGroup = body.getByRole("group", { name: "Minutes" });
    const secondsGroup = body.getByRole("group", { name: "Seconds" });

    await userEvent.click(
      within(hoursGroup).getByRole("button", { name: "08" }),
    );
    await userEvent.click(
      within(minutesGroup).getByRole("button", { name: "45" }),
    );
    await userEvent.click(
      within(secondsGroup).getByRole("button", { name: "09" }),
    );

    await expect(
      canvas.getByLabelText("Selected date and time"),
    ).toHaveTextContent("2026-09-22 08:45:09");

    await userEvent.click(body.getByRole("button", { name: "OK" }));
    await waitFor(() =>
      expect(body.queryByRole("dialog")).not.toBeInTheDocument(),
    );
  }),
};
