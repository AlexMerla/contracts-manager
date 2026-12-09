import { describe, expect, it } from "vitest";

import {
  addDaysIso,
  formatDateShort,
  formatDateTimeShort,
  formatEventTime,
  formatEventTimeCompact,
  formatInstantShort,
  addMonthsToKey,
  monthKeyOf,
  monthLabelOfKey,
  monthNameOfKey,
  toIsoDate,
  todayInAppTimeZone,
} from "@/lib/dates";

describe("lib/dates", () => {
  it("todayInAppTimeZone returns the Mexico-City civil date at UTC midnight", () => {
    // 2026-10-01 02:00 UTC is still 2026-09-30 20:00 in Mexico City.
    expect(todayInAppTimeZone(new Date("2026-10-01T02:00:00Z")).toISOString()).toBe(
      "2026-09-30T00:00:00.000Z"
    );
  });

  it("toIsoDate reads the UTC calendar day", () => {
    expect(toIsoDate(new Date("2026-09-04T00:00:00Z"))).toBe("2026-09-04");
  });

  it("addDaysIso rolls over months and years", () => {
    expect(addDaysIso("2026-09-04", 30)).toBe("2026-10-04");
    expect(addDaysIso("2026-12-20", 15)).toBe("2027-01-04");
    expect(addDaysIso("2026-03-01", -1)).toBe("2026-02-28");
    expect(addDaysIso("2028-03-01", -1)).toBe("2028-02-29");
  });

  it("monthKeyOf is a pure string slice — no Date, no timezone", () => {
    expect(monthKeyOf("2026-09-30")).toBe("2026-09");
  });

  it("addMonthsToKey rolls the year over in both directions", () => {
    expect(addMonthsToKey("2026-01", -1)).toBe("2025-12");
    expect(addMonthsToKey("2026-12", 1)).toBe("2027-01");
    expect(addMonthsToKey("2026-09", -1)).toBe("2026-08");
  });

  it("formats month names and labels in es-MX", () => {
    expect(monthNameOfKey("2026-08")).toBe("agosto");
    expect(monthLabelOfKey("2026-09")).toBe("Septiembre 2026");
  });
});

describe("short date formatting (dd/mm/aaaa)", () => {
  it("formatDateShort renders a 4-digit year with 2-digit day and month", () => {
    expect(formatDateShort("2026-12-05")).toBe("05/12/2026");
  });

  it("formatDateShort does not shift a day for date-only values", () => {
    expect(formatDateShort("2026-01-01")).toBe("01/01/2026");
  });

  it("formatDateTimeShort renders date and 24h time in UTC", () => {
    const text = formatDateTimeShort(new Date("2026-12-13T18:05:00Z"));
    expect(text).toMatch(/^13\/12\/2026,? 18:05$/);
  });

  it("formatInstantShort renders an instant in the app time zone, not UTC", () => {
    // 02:00Z on the 14th is still the evening of the 13th in Mexico City (UTC-6).
    const text = formatInstantShort(new Date("2026-12-14T02:00:00Z"));
    expect(text).toMatch(/^13\/12\/2026,? 20:00$/);
  });
});

describe("event time formatters", () => {
  const evening = new Date("1970-01-01T20:30:00Z");
  const morning = new Date("1970-01-01T09:05:00Z");

  it("formatEventTime uses the 12-hour form for reading surfaces", () => {
    expect(formatEventTime(evening)).toBe("8:30 p.m.");
    expect(formatEventTime(morning)).toBe("9:05 a.m.");
  });

  it("formatEventTimeCompact uses 24-hour HH:mm for chips", () => {
    expect(formatEventTimeCompact(evening)).toBe("20:30");
    expect(formatEventTimeCompact(morning)).toBe("09:05");
  });
});
