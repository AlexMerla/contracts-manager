import { CalendarDays } from "lucide-react";

import { EmptyState } from "@/components/ui/empty-state";
import { StatusPill } from "@/components/status-pill";
import { TintedSection } from "@/components/tinted-section";
import { UPCOMING_WINDOW_DAYS, type DashboardContract } from "@/lib/dashboard/dashboard-data";
import { EVENT_TYPE_LABEL } from "@/lib/event-type";

const monthShortFormatter = new Intl.DateTimeFormat("es-MX", { month: "short", timeZone: "UTC" });

function dayOf(eventDateIso: string): string {
  return String(Number(eventDateIso.slice(8, 10)));
}

function monthShortOf(eventDateIso: string): string {
  return monthShortFormatter.format(new Date(`${eventDateIso}T00:00:00Z`)).replace(".", "");
}

/**
 * "Próximos eventos". The list is the first `UPCOMING_EVENTS_LIMIT` of the
 * SAME set the "Eventos en 30 días" KPI counts — same window, same
 * exclusions — so a reader can never see a count above a list drawn from
 * some other range. The section says how many more there are rather than
 * silently truncating.
 */
export function UpcomingEventsCard({
  rows,
  totalCount,
}: {
  rows: readonly DashboardContract[];
  totalCount: number;
}) {
  const hidden = totalCount - rows.length;

  return (
    <TintedSection
      eyebrow="Agenda"
      title="Próximos eventos"
      action={{ label: "Ver calendario →", href: "/calendario" }}
    >
      {rows.length === 0 ? (
        <div className="rounded-2xl bg-card">
          <EmptyState
            icon={CalendarDays}
            title="No hay eventos próximos."
            description={`Ningún contrato tiene su evento dentro de los próximos ${UPCOMING_WINDOW_DAYS} días.`}
          />
        </div>
      ) : (
        <ul className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-4">
          {rows.map((row) => (
            <li key={row.id} className="flex flex-col gap-3 rounded-2xl bg-card p-4.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-heading text-[26px] font-bold tracking-[-0.03em] tabular-nums">
                  {dayOf(row.eventDateIso)}{" "}
                  <span className="font-sans text-[13px] font-medium tracking-normal text-muted-foreground">
                    {monthShortOf(row.eventDateIso)}
                  </span>
                </span>
                <StatusPill kind="contrato" value={row.contractStatus} />
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="text-sm font-semibold">
                  {EVENT_TYPE_LABEL[row.eventType]} · {row.clientName}
                </span>
                {row.placeName ? (
                  <span className="text-[13px] text-muted-foreground">{row.placeName}</span>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      )}
      {hidden > 0 ? (
        <p className="text-xs text-foreground-soft">
          {hidden === 1 ? "Y 1 evento más en el periodo." : `Y ${hidden} eventos más en el periodo.`}
        </p>
      ) : null}
    </TintedSection>
  );
}
