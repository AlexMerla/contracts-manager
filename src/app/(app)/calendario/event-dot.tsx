import type { EventType } from "@/generated/prisma/client";
import { EVENT_TYPE_CHART_TOKEN, chartTokenVar } from "@/lib/event-type";
import { cn } from "@/lib/utils";

/** The legend swatch and the chip's leading dot are the same 6px disc. */
export function EventDot({ eventType, className }: { eventType: EventType; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn("size-1.5 shrink-0 rounded-full", className)}
      style={{ backgroundColor: chartTokenVar(EVENT_TYPE_CHART_TOKEN[eventType]) }}
    />
  );
}
