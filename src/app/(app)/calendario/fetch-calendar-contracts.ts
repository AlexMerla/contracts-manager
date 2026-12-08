import type { Session } from "next-auth";

import { scopeToOwner } from "@/lib/authorization";

import type { CalendarContractRow } from "./calendar-event";

/**
 * The calendar's ONE query. Spec §5: `scopeToOwner` rewrites a `normal`
 * session's `findMany` to `createdById = self` at the data-access layer.
 * Money fields are the contract's own snapshot columns — no package join.
 */
export async function fetchCalendarContracts(
  session: Session,
  bounds: { gte: Date; lt: Date }
): Promise<CalendarContractRow[]> {
  const db = scopeToOwner(session);
  return db.contract.findMany({
    where: { eventDate: { gte: bounds.gte, lt: bounds.lt } },
    orderBy: [{ eventDate: "asc" }, { eventTime: "asc" }, { clientName: "asc" }],
    select: {
      id: true,
      folio: true,
      clientName: true,
      eventType: true,
      eventDate: true,
      eventTime: true,
      placeName: true,
      // Resolved Q6 — also styles the chip. The `where` above is
      // deliberately unchanged: a cancelled contract's event still appears
      // on the grid, still counts in the subtitle's event total and still
      // appears in the type legend. Excluding it is a separate, deferred
      // change.
      contractStatus: true,
      total: true,
      balance: true,
    },
  });
}
