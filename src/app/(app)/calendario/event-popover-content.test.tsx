import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import type { CalendarEvent } from "./calendar-event";
import { EventPopoverContent } from "./event-popover-content";

const BASE: CalendarEvent = {
  id: "abc-123",
  day: 13,
  clientName: "Ana López",
  eventType: "wedding",
  timeLabel: "18:30",
  timeLabelLong: "6:30 p.m.",
  isCancelled: false,
  folio: "03142",
  contractStatus: "confirmed",
  dateLabel: "13/12/2026",
  placeName: "Salón Jardín",
  total: 10000,
  balance: 2500,
  paidPercent: 75,
};

describe("EventPopoverContent", () => {
  it("renders the summary and a link to the contract", () => {
    const html = renderToStaticMarkup(<EventPopoverContent event={BASE} />);
    expect(html).toContain("03142");
    expect(html).toContain("font-mono");
    expect(html).toContain("Boda");
    expect(html).toContain("Ana López");
    expect(html).toContain("Confirmado");
    expect(html).toContain("13/12/2026 · 6:30 p.m.");
    expect(html).toContain("Salón Jardín");
    expect(html).toContain("Saldo pendiente");
    expect(html).toContain("2,500.00");
    expect(html).toContain("10,000.00");
    expect(html).toContain("75%");
    expect(html).toContain('href="/contratos/abc-123"');
    expect(html).toContain("Ver contrato");
  });

  it("omits the place and time when absent", () => {
    const html = renderToStaticMarkup(
      <EventPopoverContent event={{ ...BASE, placeName: null, timeLabel: null, timeLabelLong: null }} />
    );
    expect(html).not.toContain("Lugar");
    expect(html).not.toContain("18:30");
  });

  it("shows Cancelado for a cancelled contract and keeps the link", () => {
    const html = renderToStaticMarkup(
      <EventPopoverContent event={{ ...BASE, contractStatus: "cancelled", isCancelled: true }} />
    );
    expect(html).toContain("Cancelado");
    expect(html).toContain('href="/contratos/abc-123"');
  });
});
