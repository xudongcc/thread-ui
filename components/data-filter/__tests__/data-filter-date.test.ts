import { describe, expect, it } from "vitest";
import {
  getDataFilterDate,
  getDataFilterDateRangeValue,
  getDataFilterDateValue,
} from "../utils/data-filter-date-value";

import {
  dateTimeBounds,
  dateTimeValue,
  timeOnDay,
} from "../utils/data-filter-date-time";
import { getDataFilterOperators } from "../utils/get-data-filter-operators";

describe("date filter calendar values", () => {
  it("sends the selected calendar date instead of its UTC timestamp", () => {
    const date = new Date(2026, 8, 24);
    expect(getDataFilterDateValue(date)).toBe("2026-09-24");
    expect(getDataFilterDate("2026-09-24")).toEqual(date);
    expect(getDataFilterDateValue()).toBeUndefined();
  });
  it("preserves range bounds as dates including incomplete selections", () => {
    const from = new Date(2026, 2, 8);
    const to = new Date(2026, 2, 9);
    expect(getDataFilterDateRangeValue({ from, to })).toEqual([
      "2026-03-08",
      "2026-03-09",
    ]);
    expect(getDataFilterDateRangeValue({ from })).toEqual([
      "2026-03-08",
      undefined,
    ]);
  });
});

it("uses the same comparison operators for both editors", () => {
  const field = { field: "event", label: "Event" };
  expect(getDataFilterOperators({ ...field, type: "datetime-picker" })).toEqual(
    getDataFilterOperators({ ...field, type: "date-picker" }),
  );
});

it("rounds bounds inward to selectable seconds and converts local times to UTC", () => {
  const day = new Date(2026, 0, 10);
  const bounds = dateTimeBounds({
    min: new Date(2026, 0, 10, 7, 30, 0, 1),
    max: new Date(2026, 0, 10, 16, 15, 0, 999),
  });
  expect(timeOnDay(bounds.min, day)).toBe("07:30:01");
  expect(timeOnDay(bounds.max, day)).toBe("16:15:00");
  expect(timeOnDay(bounds.min, new Date(2026, 0, 11))).toBeUndefined();
  expect(dateTimeValue(day, "18:00:00", bounds)).toBe(
    new Date(2026, 0, 10, 16, 15).toISOString(),
  );
  expect(dateTimeValue(day, "09:45:23", bounds)).toBe(
    new Date(2026, 0, 10, 9, 45, 23).toISOString(),
  );
  expect(dateTimeValue(undefined, "00:00:00", bounds)).toBeUndefined();
});
