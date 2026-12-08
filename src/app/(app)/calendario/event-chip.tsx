"use client";

import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { EVENT_TYPE_LABEL } from "@/lib/event-type";
import { cn } from "@/lib/utils";

import type { CalendarEvent } from "./calendar-event";
import { EventDot } from "./event-dot";
import { EventPopoverContent } from "./event-popover-content";

/**
 * Two-line block on a muted surface, per the mockup: a micro type line
 * (dot + Spanish label, plus the time when the contract has one) over the
 * client name. Deliberately not a `<Badge>` — Badge's variants are the fixed
 * semantic status tones (success/warning/danger/info) and event type is a
 * categorical dimension, not a status.
 *
 * The chip is the trigger of a popover with the event summary, so the whole
 * block is a real `<button>` (keyboard focusable, visible focus ring).
 */
export function EventChip({ event }: { event: CalendarEvent }) {
  return (
    <Popover>
      <PopoverTrigger
        type="button"
        aria-label={`Ver resumen del evento de ${event.clientName}`}
        className={cn(
        "block w-full cursor-pointer rounded-md px-2 py-1.5 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
        // Cancelled: the whole chip recedes and the type line is replaced by
        // the word "Cancelado" in the `danger` tone. Deliberately NOT a
        // `<Badge>` — Badge is 20px tall and this chip's type line is 11px;
        // the tone tokens are the same ones Badge's `danger` variant uses, so
        // the vocabulary matches even though the box does not.
        event.isCancelled ? "bg-danger-bg/40" : "bg-muted/70"
      )}
    >
      <span className="flex items-center gap-1.5">
        <EventDot eventType={event.eventType} className={event.isCancelled ? "opacity-40" : undefined} />
        <span
          className={cn(
            "truncate text-[11px] leading-none",
            event.isCancelled ? "font-medium text-danger-fg" : "text-muted-foreground"
          )}
        >
          {event.isCancelled ? "Cancelado" : EVENT_TYPE_LABEL[event.eventType]}
        </span>
        {event.timeLabel ? (
          <span className="ml-auto shrink-0 font-mono text-[11px] leading-none text-muted-foreground">
            {event.timeLabel}
          </span>
        ) : null}
      </span>
      <span
        className={cn(
          "mt-1 block truncate text-[13px] leading-tight",
          event.isCancelled && "text-muted-foreground line-through"
        )}
        title={
          event.isCancelled
            ? `${event.clientName} — ${EVENT_TYPE_LABEL[event.eventType]} (cancelado)`
            : event.clientName
        }
      >
        {event.clientName}
      </span>
      </PopoverTrigger>
      <PopoverContent>
        <EventPopoverContent event={event} />
      </PopoverContent>
    </Popover>
  );
}
