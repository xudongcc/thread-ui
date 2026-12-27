"use client";

import * as React from "react";
import { DayPicker, getDefaultClassNames } from "react-day-picker";

import {
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from "lucide-react";
import { cva } from "class-variance-authority";
import type { CustomComponents, DayButton, Locale } from "react-day-picker";
import { Button, buttonVariants } from "@/components/thread-ui/button";
import { cn } from "@/lib/utils";

const calendarVariants = cva([
  "group/calendar bg-background p-3 [--cell-radius:var(--radius-2xl)] [--cell-size:--spacing(8)] in-data-[slot=card-content]:bg-transparent in-data-[slot=popover-content]:bg-transparent",
  String.raw`rtl:**:[.rdp-button\_next>svg]:rotate-180`,
  String.raw`rtl:**:[.rdp-button\_previous>svg]:rotate-180`,
]);
const navigationButtonVariants = cva(
  "size-(--cell-size) p-0 select-none aria-disabled:opacity-50",
);
const rootVariants = cva("w-fit");
const monthsVariants = cva("relative flex flex-col gap-4 md:flex-row");
const monthVariants = cva("flex w-full flex-col gap-4");
const navVariants = cva(
  "absolute inset-x-0 top-0 flex w-full items-center justify-between gap-1",
);
const monthCaptionVariants = cva(
  "flex h-(--cell-size) w-full items-center justify-center px-(--cell-size)",
);
const dropdownsVariants = cva(
  "flex h-(--cell-size) w-full items-center justify-center gap-1.5 text-sm font-medium",
);
const dropdownRootVariants = cva("relative rounded-(--cell-radius)");
const dropdownVariants = cva("absolute inset-0 bg-popover opacity-0");
const captionLabelVariants = cva("font-medium select-none", {
  variants: {
    plain: {
      true: "text-sm",
      false:
        "flex items-center gap-1 rounded-(--cell-radius) text-sm [&>svg]:size-3.5 [&>svg]:text-muted-foreground",
    },
  },
  defaultVariants: { plain: false },
});
const monthGridVariants = cva("w-full border-collapse");
const weekdaysVariants = cva("flex");
const weekdayVariants = cva(
  "flex-1 rounded-(--cell-radius) text-[0.8rem] font-normal text-muted-foreground select-none",
);
const weekVariants = cva("mt-2 flex w-full");
const weekNumberHeaderVariants = cva("w-(--cell-size) select-none");
const weekNumberVariants = cva(
  "text-[0.8rem] text-muted-foreground select-none",
);
const dayVariants = cva(
  "group/day relative aspect-square h-full w-full rounded-(--cell-radius) p-0 text-center select-none [&:last-child[data-selected=true]_button]:rounded-r-(--cell-radius)",
  {
    variants: {
      weekNumber: {
        true: "[&:nth-child(2)[data-selected=true]_button]:rounded-l-(--cell-radius)",
        false:
          "[&:first-child[data-selected=true]_button]:rounded-l-(--cell-radius)",
      },
    },
    defaultVariants: { weekNumber: false },
  },
);
const rangeStartVariants = cva(
  "relative isolate z-0 rounded-l-(--cell-radius) bg-muted after:absolute after:inset-y-0 after:right-0 after:w-4 after:bg-muted",
);
const rangeMiddleVariants = cva("rounded-none");
const rangeEndVariants = cva(
  "relative isolate z-0 rounded-r-(--cell-radius) bg-muted after:absolute after:inset-y-0 after:left-0 after:w-4 after:bg-muted",
);
const todayVariants = cva(
  "rounded-(--cell-radius) bg-muted text-foreground data-[selected=true]:rounded-none",
);
const outsideVariants = cva(
  "text-muted-foreground aria-selected:text-muted-foreground",
);
const disabledVariants = cva("text-muted-foreground opacity-50");
const hiddenVariants = cva("invisible");
const chevronVariants = cva("size-4");
const weekNumberContainerVariants = cva(
  "flex size-(--cell-size) items-center justify-center text-center",
);
const calendarDayButtonVariants = cva(
  "relative isolate z-10 flex aspect-square size-auto w-full min-w-(--cell-size) flex-col gap-1 border-0 leading-none font-normal group-data-[focused=true]/day:relative group-data-[focused=true]/day:z-10 group-data-[focused=true]/day:border-ring group-data-[focused=true]/day:ring-[3px] group-data-[focused=true]/day:ring-ring/50 data-[range-end=true]:rounded-(--cell-radius) data-[range-end=true]:rounded-r-(--cell-radius) data-[range-end=true]:bg-primary data-[range-end=true]:text-primary-foreground data-[range-middle=true]:rounded-none data-[range-middle=true]:bg-muted data-[range-middle=true]:text-foreground data-[range-start=true]:rounded-(--cell-radius) data-[range-start=true]:rounded-l-(--cell-radius) data-[range-start=true]:bg-primary data-[range-start=true]:text-primary-foreground data-[selected-single=true]:bg-primary data-[selected-single=true]:text-primary-foreground dark:hover:text-foreground [&>span]:text-xs [&>span]:opacity-70",
);

function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  captionLayout = "label",
  buttonVariant = "ghost",
  locale,
  formatters,
  components,
  ...props
}: React.ComponentProps<typeof DayPicker> & {
  buttonVariant?: React.ComponentProps<typeof Button>["variant"];
}) {
  const defaultClassNames = getDefaultClassNames();

  return (
    <DayPicker
      captionLayout={captionLayout}
      className={cn(calendarVariants(), className)}
      locale={locale}
      showOutsideDays={showOutsideDays}
      classNames={{
        root: cn(rootVariants(), defaultClassNames.root),
        months: cn(monthsVariants(), defaultClassNames.months),
        month: cn(monthVariants(), defaultClassNames.month),
        nav: cn(navVariants(), defaultClassNames.nav),
        button_previous: cn(
          buttonVariants({ variant: buttonVariant }),
          navigationButtonVariants(),
          defaultClassNames.button_previous,
        ),
        button_next: cn(
          buttonVariants({ variant: buttonVariant }),
          navigationButtonVariants(),
          defaultClassNames.button_next,
        ),
        month_caption: cn(
          monthCaptionVariants(),
          defaultClassNames.month_caption,
        ),
        dropdowns: cn(dropdownsVariants(), defaultClassNames.dropdowns),
        dropdown_root: cn(
          dropdownRootVariants(),
          defaultClassNames.dropdown_root,
        ),
        dropdown: cn(dropdownVariants(), defaultClassNames.dropdown),
        caption_label: cn(
          captionLabelVariants({ plain: captionLayout === "label" }),
          defaultClassNames.caption_label,
        ),
        month_grid: cn(monthGridVariants(), defaultClassNames.month_grid),
        weekdays: cn(weekdaysVariants(), defaultClassNames.weekdays),
        weekday: cn(weekdayVariants(), defaultClassNames.weekday),
        week: cn(weekVariants(), defaultClassNames.week),
        week_number_header: cn(
          weekNumberHeaderVariants(),
          defaultClassNames.week_number_header,
        ),
        week_number: cn(weekNumberVariants(), defaultClassNames.week_number),
        day: cn(
          dayVariants({ weekNumber: props.showWeekNumber }),
          defaultClassNames.day,
        ),
        range_start: cn(rangeStartVariants(), defaultClassNames.range_start),
        range_middle: cn(rangeMiddleVariants(), defaultClassNames.range_middle),
        range_end: cn(rangeEndVariants(), defaultClassNames.range_end),
        today: cn(todayVariants(), defaultClassNames.today),
        outside: cn(outsideVariants(), defaultClassNames.outside),
        disabled: cn(disabledVariants(), defaultClassNames.disabled),
        hidden: cn(hiddenVariants(), defaultClassNames.hidden),
        ...classNames,
      }}
      components={{
        Root: ({
          className,
          rootRef,
          ...props
        }: React.ComponentProps<CustomComponents["Root"]>) => {
          return (
            <div
              ref={rootRef}
              className={cn(className)}
              data-slot="calendar"
              {...props}
            />
          );
        },
        Chevron: ({
          className,
          orientation,
          ...props
        }: React.ComponentProps<CustomComponents["Chevron"]>) => {
          if (orientation === "left") {
            return (
              <ChevronLeftIcon
                className={cn(chevronVariants(), className)}
                {...props}
              />
            );
          }

          if (orientation === "right") {
            return (
              <ChevronRightIcon
                className={cn(chevronVariants(), className)}
                {...props}
              />
            );
          }

          return (
            <ChevronDownIcon
              className={cn(chevronVariants(), className)}
              {...props}
            />
          );
        },
        DayButton: ({ ...props }) => (
          <CalendarDayButton locale={locale} {...props} />
        ),
        WeekNumber: ({ children, ...props }) => {
          return (
            <td {...props}>
              <div className={weekNumberContainerVariants()}>{children}</div>
            </td>
          );
        },
        ...components,
      }}
      formatters={{
        formatMonthDropdown: (date) =>
          date.toLocaleString(locale?.code, { month: "short" }),
        ...formatters,
      }}
      {...props}
    />
  );
}

function CalendarDayButton({
  className,
  day,
  modifiers,
  locale,
  ...props
}: React.ComponentProps<typeof DayButton> & { locale?: Partial<Locale> }) {
  const defaultClassNames = getDefaultClassNames();

  const ref = React.useRef<HTMLButtonElement>(null);
  React.useEffect(() => {
    if (modifiers.focused) ref.current?.focus();
  }, [modifiers.focused]);

  return (
    <Button
      data-day={day.date.toLocaleDateString(locale?.code)}
      data-range-end={modifiers.range_end}
      data-range-middle={modifiers.range_middle}
      data-range-start={modifiers.range_start}
      size="icon"
      variant="ghost"
      className={cn(
        calendarDayButtonVariants(),
        defaultClassNames.day,
        className,
      )}
      data-selected-single={
        modifiers.selected &&
        !modifiers.range_start &&
        !modifiers.range_end &&
        !modifiers.range_middle
      }
      {...props}
    />
  );
}

export { Calendar, CalendarDayButton };
