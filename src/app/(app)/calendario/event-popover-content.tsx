import { Money } from "@/components/money";
import { StatusPill } from "@/components/status-pill";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { EVENT_TYPE_LABEL } from "@/lib/event-type";
import Link from "next/link";

import type { CalendarEvent } from "./calendar-event";
import { EventDot } from "./event-dot";

/** Summary shown inside the event popover. Pure presentation: every value
 *  arrives already converted/formatted from the server. */
export function EventPopoverContent({ event }: { event: CalendarEvent }) {
  const dateAndTime = event.timeLabelLong ? `${event.dateLabel} · ${event.timeLabelLong}` : event.dateLabel;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-1">
        <p className="flex items-center gap-1.5 text-[11px] leading-none text-muted-foreground">
          <span className="font-mono tabular-nums">{event.folio}</span>
          <span aria-hidden>·</span>
          <EventDot eventType={event.eventType} />
          <span>{EVENT_TYPE_LABEL[event.eventType]}</span>
        </p>
        <h3 className="font-heading text-base leading-tight font-bold break-words">
          {event.clientName}
        </h3>
      </div>
      <div>
        <StatusPill kind="contrato" value={event.contractStatus} />
      </div>
      <dl className="flex flex-col gap-1 text-[13px]">
        <div className="flex justify-between gap-3">
          <dt className="text-muted-foreground">Fecha</dt>
          <dd className="tabular-nums">{dateAndTime}</dd>
        </div>
        {event.placeName ? (
          <div className="flex justify-between gap-3">
            <dt className="text-muted-foreground">Lugar</dt>
            <dd className="text-right break-words">{event.placeName}</dd>
          </div>
        ) : null}
        <div className="flex justify-between gap-3">
          <dt className="text-muted-foreground">Total</dt>
          <dd>
            <Money amount={event.total} />
          </dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-muted-foreground">Saldo pendiente</dt>
          <dd className="font-semibold">
            <Money amount={event.balance} />
          </dd>
        </div>
      </dl>
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between text-[13px]">
          <span className="text-muted-foreground">Pagado</span>
          <span className="font-medium text-foreground-soft tabular-nums">{event.paidPercent}%</span>
        </div>
        <Progress tone="auto" value={event.paidPercent} aria-label={`Pagado de ${event.clientName}`} />
      </div>
      <Button size="lg" className="w-full" render={<Link href={`/contratos/${event.id}`} />}>
        Ver contrato
      </Button>
    </div>
  );
}
