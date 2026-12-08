import { describe, expect, it } from "vitest";

import { toCalendarEvent, type CalendarContractRow } from "./calendar-event";

const ROW: CalendarContractRow = {
  id: "c1",
  folio: "03001",
  clientName: "Luis",
  eventType: "graduation",
  eventDate: new Date("2026-12-13T00:00:00Z"),
  eventTime: new Date("1970-01-01T20:30:00Z"),
  placeName: "  Hacienda  ",
  contractStatus: "confirmed",
  total: "10000.00",
  balance: "2500.00",
};

const formatTime = (time: Date): string => time.toISOString().slice(11, 16);

describe("toCalendarEvent", () => {
  it("maps a row, converting decimals and dates", () => {
    expect(toCalendarEvent(ROW, formatTime)).toEqual({
      id: "c1",
      day: 13,
      clientName: "Luis",
      eventType: "graduation",
      timeLabel: "20:30",
      isCancelled: false,
      folio: "03001",
      contractStatus: "confirmed",
      dateLabel: "13/12/2026",
      placeName: "Hacienda",
      total: 10000,
      balance: 2500,
      paidPercent: 75,
    });
  });

  it("flags cancelled contracts and keeps their data", () => {
    const event = toCalendarEvent({ ...ROW, contractStatus: "cancelled" }, formatTime);
    expect(event.isCancelled).toBe(true);
    expect(event.contractStatus).toBe("cancelled");
    expect(event.balance).toBe(2500);
  });

  it("handles no time, blank place, and a fully paid balance", () => {
    const event = toCalendarEvent(
      { ...ROW, eventTime: null, placeName: "   ", balance: 0 },
      formatTime
    );
    expect(event.timeLabel).toBeNull();
    expect(event.placeName).toBeNull();
    expect(event.paidPercent).toBe(100);
  });
});
