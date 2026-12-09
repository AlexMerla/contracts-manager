import type { ContractStatus, EventType } from "@/generated/prisma/client";
import { paidPercent } from "@/lib/contracts/paid-percent";
import { formatDateShort, formatEventTime, formatEventTimeCompact, toIsoDate } from "@/lib/dates";

/** One contract, flattened for rendering. Decimal/Date values are already
 *  converted or formatted on the server — nothing here crosses the RSC
 *  boundary unserialised (same discipline as `contratos/page.tsx`). */
export interface CalendarEvent {
  readonly id: string;
  readonly day: number;
  readonly clientName: string;
  readonly eventType: EventType;
  /** 24-hour `HH:mm` for the chip, or `null` when `contracts.eventTime` is null. */
  readonly timeLabel: string | null;
  /** 12-hour form (`8:30 p.m.`) for the popover, or `null` with no time. */
  readonly timeLabelLong: string | null;
  /**
   * PRESENTATION ONLY (resolved Q6 of the contract-cancellation change). The
   * event STAYS on the grid and still counts in the month's event total and
   * in the type legend — `page.tsx`'s month query is untouched. Removing
   * cancelled events from the calendar is a separate, deferred change.
   */
  readonly isCancelled: boolean;
  /** Plain 5-digit folio, exactly as stored. */
  readonly folio: string;
  readonly contractStatus: ContractStatus;
  /** `dd/mm/aaaa`, formatted on the server. */
  readonly dateLabel: string;
  readonly placeName: string | null;
  /** Snapshot total (`contracts.total`), as a plain number. */
  readonly total: number;
  /** Stored `contracts.balance` (total minus payments), as a plain number. */
  readonly balance: number;
  /** 0-100, same derivation as the contracts list. */
  readonly paidPercent: number;
}

/** The scalar columns the calendar query selects. */
export interface CalendarContractRow {
  id: string;
  folio: string;
  clientName: string;
  eventType: EventType;
  eventDate: Date;
  eventTime: Date | null;
  placeName: string | null;
  contractStatus: ContractStatus;
  total: { toString(): string } | number;
  balance: { toString(): string } | number;
}

/** Pure row -> `CalendarEvent` mapping (Decimal -> number, Date -> label). */
export function toCalendarEvent(row: CalendarContractRow): CalendarEvent {
  const total = Number(row.total);
  const balance = Number(row.balance);
  return {
    id: row.id,
    day: row.eventDate.getUTCDate(),
    clientName: row.clientName,
    eventType: row.eventType,
    timeLabel: row.eventTime ? formatEventTimeCompact(row.eventTime) : null,
    timeLabelLong: row.eventTime ? formatEventTime(row.eventTime) : null,
    isCancelled: row.contractStatus === "cancelled",
    folio: row.folio,
    contractStatus: row.contractStatus,
    dateLabel: formatDateShort(toIsoDate(row.eventDate)),
    placeName: row.placeName?.trim() || null,
    total,
    balance,
    paidPercent: paidPercent(total, balance),
  };
}
