"use client";

import { twMerge } from "tailwind-variants";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import type { ComponentProps, FC } from "react";

import { Calendar } from "@/components/thread-ui/calendar";
import {
  TimePanel,
  formatTimeValue,
  parseTimeValue,
} from "@/components/thread-ui/time-picker";
import { Button } from "@/components/thread-ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/thread-ui/popover";

type CalendarDisabled = ComponentProps<typeof Calendar>["disabled"];
type CalendarMatcher =
  Exclude<NonNullable<CalendarDisabled>, readonly unknown[]> | Date[];

const isValidDate = (date?: Date): date is Date =>
  Boolean(date && !Number.isNaN(date.getTime()));

const startOfDay = (date: Date): Date =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate());

const isSameDay = (a: Date, b: Date): boolean =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

const getPrecisionMs = (showSeconds: boolean) => (showSeconds ? 1000 : 60_000);

const floorToPrecision = (date: Date, showSeconds: boolean): Date => {
  const unit = getPrecisionMs(showSeconds);
  return new Date(Math.floor(date.getTime() / unit) * unit);
};

const ceilToPrecision = (date: Date, showSeconds: boolean): Date => {
  const unit = getPrecisionMs(showSeconds);
  return new Date(Math.ceil(date.getTime() / unit) * unit);
};

const matchesCalendarRule = (date: Date, matcher: unknown): boolean => {
  if (typeof matcher === "boolean") {
    return matcher;
  }
  if (typeof matcher === "function") {
    return Boolean((matcher as (value: Date) => boolean)(date));
  }
  if (matcher instanceof Date) {
    return isSameDay(date, matcher);
  }
  if (Array.isArray(matcher)) {
    return matcher.some((item) => matchesCalendarRule(date, item));
  }
  if (matcher && typeof matcher === "object") {
    const dayStart = startOfDay(date).getTime();
    const record = matcher as Record<string, unknown>;
    if (Array.isArray(record.dayOfWeek)) {
      return record.dayOfWeek.includes(date.getDay());
    }
    if (record.before instanceof Date && record.after instanceof Date) {
      return (
        dayStart < startOfDay(record.before).getTime() ||
        dayStart > startOfDay(record.after).getTime()
      );
    }
    if (record.before instanceof Date) {
      return dayStart < startOfDay(record.before).getTime();
    }
    if (record.after instanceof Date) {
      return dayStart > startOfDay(record.after).getTime();
    }
    if (record.from instanceof Date) {
      const fromTime = startOfDay(record.from).getTime();
      const toTime =
        record.to instanceof Date ? startOfDay(record.to).getTime() : fromTime;
      return dayStart >= fromTime && dayStart <= toTime;
    }
  }
  return false;
};

const isDateDisabledByCalendar = (
  date: Date,
  disabled: CalendarDisabled,
): boolean => {
  if (disabled === undefined || disabled === false) {
    return false;
  }
  return matchesCalendarRule(date, disabled);
};

const buildMergedCalendarDisabled = (
  disabled: CalendarDisabled,
  effectiveMin: Date | undefined,
  effectiveMax: Date | undefined,
  isInvertedRange: boolean,
): CalendarDisabled => {
  const matchers: CalendarMatcher[] = [];
  if (Array.isArray(disabled)) {
    matchers.push(...disabled);
  } else if (disabled !== undefined) {
    matchers.push(disabled);
  }

  if (isInvertedRange) {
    matchers.push(() => true);
  } else {
    if (effectiveMin) {
      matchers.push({ before: startOfDay(effectiveMin) });
    }
    if (effectiveMax) {
      matchers.push({ after: startOfDay(effectiveMax) });
    }
  }

  if (matchers.length === 0) {
    return undefined;
  }
  return matchers.length === 1 ? matchers[0] : matchers;
};

const clampDateTime = (
  date: Date,
  effectiveMin: Date | undefined,
  effectiveMax: Date | undefined,
  showSeconds: boolean,
): Date => {
  const normalized = floorToPrecision(date, showSeconds);
  if (
    effectiveMin &&
    effectiveMax &&
    effectiveMin.getTime() > effectiveMax.getTime()
  ) {
    return normalized;
  }
  if (effectiveMin && normalized.getTime() < effectiveMin.getTime()) {
    return new Date(effectiveMin.getTime());
  }
  if (effectiveMax && normalized.getTime() > effectiveMax.getTime()) {
    return new Date(effectiveMax.getTime());
  }
  return normalized;
};

const dateToTimeValue = (
  date: Date | undefined,
  showSeconds: boolean,
): string | undefined => {
  if (!isValidDate(date)) {
    return undefined;
  }
  return formatTimeValue(
    {
      hours: date.getHours(),
      minutes: date.getMinutes(),
      seconds: showSeconds ? date.getSeconds() : 0,
    },
    showSeconds,
  );
};

export interface DateTimePanelProps extends Omit<
  ComponentProps<typeof Calendar>,
  "mode" | "selected" | "onSelect" | "min" | "max"
> {
  /** Controlled selected date and time. */
  selected?: Date;
  /** Uncontrolled initial date and time. */
  defaultSelected?: Date;
  /** Called whenever the date or time changes. */
  onSelect?: (date?: Date) => void;
  /** Earliest selectable date and time. */
  min?: Date;
  /** Latest selectable date and time. */
  max?: Date;
  /** Whether to show the seconds column. Defaults to true. */
  showSeconds?: boolean;
  /** Use 12-hour clock with an AM/PM period column. Defaults to false. */
  use12Hours?: boolean;
  /** Step interval for hours. Defaults to 1. */
  hourStep?: number;
  /** Step interval for minutes. Defaults to 1. */
  minuteStep?: number;
  /** Step interval for seconds. Defaults to 1. */
  secondStep?: number;
  /** Show compact column labels (Hr / Min / Sec). Defaults to true. */
  showColumnHeaders?: boolean;
}

export const DateTimePanel: FC<DateTimePanelProps> = (allProps) => {
  const isControlled = Object.prototype.hasOwnProperty.call(
    allProps,
    "selected",
  );
  const {
    selected: controlledSelected,
    defaultSelected,
    onSelect,
    min,
    max,
    showSeconds = true,
    use12Hours = false,
    hourStep = 1,
    minuteStep = 1,
    secondStep = 1,
    showColumnHeaders = true,
    className,
    captionLayout = "dropdown",
    defaultMonth,
    today,
    disabled,
    ...calendarProps
  } = allProps;
  const [uncontrolledSelected, setUncontrolledSelected] =
    useState(defaultSelected);
  const currentSelected = isControlled
    ? controlledSelected
    : uncontrolledSelected;

  const effectiveMin = isValidDate(min)
    ? ceilToPrecision(min, showSeconds)
    : undefined;
  const effectiveMax = isValidDate(max)
    ? floorToPrecision(max, showSeconds)
    : undefined;
  const isInvertedRange = Boolean(
    effectiveMin &&
    effectiveMax &&
    effectiveMin.getTime() > effectiveMax.getTime(),
  );

  const mergedCalendarDisabled = useMemo<CalendarDisabled>(
    () =>
      buildMergedCalendarDisabled(
        disabled,
        effectiveMin,
        effectiveMax,
        isInvertedRange,
      ),
    [disabled, effectiveMax, effectiveMin, isInvertedRange],
  );

  const fallbackDate = today instanceof Date ? today : new Date();
  const activeDate = isValidDate(currentSelected)
    ? currentSelected
    : fallbackDate;

  const timeMin =
    effectiveMin && isSameDay(activeDate, effectiveMin)
      ? dateToTimeValue(effectiveMin, showSeconds)
      : undefined;
  const timeMax =
    effectiveMax && isSameDay(activeDate, effectiveMax)
      ? dateToTimeValue(effectiveMax, showSeconds)
      : undefined;

  const timeValue = useMemo(
    () => dateToTimeValue(currentSelected, showSeconds),
    [currentSelected, showSeconds],
  );

  const updateSelected = (nextDate: Date | undefined) => {
    if (!isControlled) {
      setUncontrolledSelected(nextDate);
    }
    onSelect?.(nextDate);
  };

  const handleDateSelect = (nextDate: Date | undefined) => {
    if (!nextDate) {
      updateSelected(undefined);
      return;
    }

    const merged = new Date(nextDate.getTime());
    if (isValidDate(currentSelected)) {
      merged.setHours(
        currentSelected.getHours(),
        currentSelected.getMinutes(),
        showSeconds ? currentSelected.getSeconds() : 0,
        0,
      );
    } else {
      merged.setHours(0, 0, 0, 0);
    }

    const clamped = clampDateTime(
      merged,
      effectiveMin,
      effectiveMax,
      showSeconds,
    );
    if (isDateDisabledByCalendar(clamped, mergedCalendarDisabled)) {
      return;
    }

    updateSelected(clamped);
  };

  const handleTimeChange = (nextTime: string) => {
    const parts = parseTimeValue(nextTime);
    if (!parts) {
      return;
    }

    const merged = new Date(activeDate.getTime());
    merged.setHours(
      parts.hours,
      parts.minutes,
      showSeconds ? parts.seconds : 0,
      0,
    );

    const clamped = clampDateTime(
      merged,
      effectiveMin,
      effectiveMax,
      showSeconds,
    );
    if (isDateDisabledByCalendar(clamped, mergedCalendarDisabled)) {
      return;
    }

    updateSelected(clamped);
  };

  const isTimeDisabled =
    disabled === true ||
    isInvertedRange ||
    isDateDisabledByCalendar(activeDate, mergedCalendarDisabled);

  return (
    <div
      data-slot="date-time-panel"
      className={twMerge(
        "bg-background border-border flex w-fit flex-col overflow-hidden rounded-2xl border in-data-[slot=card-content]:bg-transparent in-data-[slot=popover-content]:rounded-none in-data-[slot=popover-content]:border-0 in-data-[slot=popover-content]:bg-transparent sm:flex-row",
        className,
      )}
    >
      <Calendar
        {...calendarProps}
        captionLayout={captionLayout}
        defaultMonth={defaultMonth ?? currentSelected}
        disabled={mergedCalendarDisabled}
        mode="single"
        selected={currentSelected}
        today={today}
        onSelect={handleDateSelect}
      />

      <div className="border-border flex border-t sm:border-t-0 sm:border-l">
        <TimePanel
          className="h-56 w-full sm:h-[312px] sm:w-fit"
          disabled={isTimeDisabled}
          hourStep={hourStep}
          max={timeMax}
          min={timeMin}
          minuteStep={minuteStep}
          secondStep={secondStep}
          showColumnHeaders={showColumnHeaders}
          showSeconds={showSeconds}
          use12Hours={use12Hours}
          value={timeValue}
          onValueChange={handleTimeChange}
        />
      </div>
    </div>
  );
};

export interface DateTimePickerProps
  extends
    DateTimePanelProps,
    Pick<ComponentProps<typeof PopoverTrigger>, "render">,
    Pick<ComponentProps<typeof PopoverContent>, "align"> {
  /** Controlled open state of the popover. */
  open?: boolean;
  /** Uncontrolled initial open state of the popover. */
  defaultOpen?: boolean;
  /** Called when the popover open state changes. */
  onOpenChange?: (open: boolean) => void;
  /** Show the "Now" shortcut button in the popover footer. Defaults to true. */
  showNow?: boolean;
}

export const DateTimePicker: FC<DateTimePickerProps> = (allProps) => {
  const isOpenControlled = Object.prototype.hasOwnProperty.call(
    allProps,
    "open",
  );
  const isSelectedControlled = Object.prototype.hasOwnProperty.call(
    allProps,
    "selected",
  );
  const {
    render,
    align = "start",
    open: controlledOpen,
    defaultOpen = false,
    onOpenChange,
    selected: controlledSelected,
    defaultSelected,
    onSelect,
    min,
    max,
    showSeconds = true,
    showNow = true,
    disabled,
    className,
    ...panelProps
  } = allProps;
  const { t } = useTranslation("thread-ui");
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const open = isOpenControlled ? controlledOpen : uncontrolledOpen;

  const [uncontrolledSelected, setUncontrolledSelected] =
    useState(defaultSelected);
  const currentSelected = isSelectedControlled
    ? controlledSelected
    : uncontrolledSelected;

  const effectiveMin = isValidDate(min)
    ? ceilToPrecision(min, showSeconds)
    : undefined;
  const effectiveMax = isValidDate(max)
    ? floorToPrecision(max, showSeconds)
    : undefined;
  const isInvertedRange = Boolean(
    effectiveMin &&
    effectiveMax &&
    effectiveMin.getTime() > effectiveMax.getTime(),
  );

  const mergedCalendarDisabled = useMemo<CalendarDisabled>(
    () =>
      buildMergedCalendarDisabled(
        disabled,
        effectiveMin,
        effectiveMax,
        isInvertedRange,
      ),
    [disabled, effectiveMax, effectiveMin, isInvertedRange],
  );

  const setOpen = (nextOpen: boolean) => {
    if (!isOpenControlled) {
      setUncontrolledOpen(nextOpen);
    }
    onOpenChange?.(nextOpen);
  };

  const handleSelect = (nextDate: Date | undefined) => {
    if (!isSelectedControlled) {
      setUncontrolledSelected(nextDate);
    }
    onSelect?.(nextDate);
  };

  const isAllDisabled = disabled === true;
  const nowNormalized = floorToPrecision(new Date(), showSeconds);
  const isNowOutOfRange =
    isInvertedRange ||
    (effectiveMin !== undefined &&
      nowNormalized.getTime() < effectiveMin.getTime()) ||
    (effectiveMax !== undefined &&
      nowNormalized.getTime() > effectiveMax.getTime()) ||
    isDateDisabledByCalendar(nowNormalized, mergedCalendarDisabled);
  const isNowDisabled = isAllDisabled || isNowOutOfRange;

  const handleNow = () => {
    const current = floorToPrecision(new Date(), showSeconds);
    if (
      isInvertedRange ||
      (effectiveMin && current.getTime() < effectiveMin.getTime()) ||
      (effectiveMax && current.getTime() > effectiveMax.getTime()) ||
      isDateDisabledByCalendar(current, mergedCalendarDisabled)
    ) {
      return;
    }
    handleSelect(current);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger render={render} />
      <PopoverContent
        align={align}
        className={twMerge(
          "w-auto gap-0 overflow-hidden rounded-2xl p-0",
          className,
        )}
      >
        <DateTimePanel
          {...panelProps}
          disabled={disabled}
          max={max}
          min={min}
          selected={currentSelected}
          showSeconds={showSeconds}
          onSelect={handleSelect}
        />

        <div className="border-border flex items-center justify-between gap-2 border-t px-3 py-2">
          {showNow ? (
            <Button
              disabled={isNowDisabled}
              size="sm"
              type="button"
              variant="ghost"
              onClick={handleNow}
            >
              {t("timePicker.now")}
            </Button>
          ) : (
            <span />
          )}
          <Button
            disabled={isAllDisabled}
            size="sm"
            type="button"
            onClick={() => setOpen(false)}
          >
            {t("timePicker.confirm")}
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
};
