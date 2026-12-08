import type { ReactNode } from "react";
import { Check } from "lucide-react";

import { Icon } from "@/components/ui/icon";
import { cn } from "@/lib/utils";

interface DeliveryRowProps {
  label: string;
  note: string;
  /** `idle` = not applicable (e.g. no valid mobile): neutral, neither done nor failing. */
  state: "ok" | "error" | "idle";
  action?: ReactNode;
}

/** One backup/delivery step: persistent state, so it stays inline (not a toast). */
export function DeliveryRow({ label, note, state, action }: DeliveryRowProps) {
  const isError = state === "error";

  return (
    <div
      data-slot="delivery-row"
      data-state={state}
      className="flex items-center gap-3 border-t border-border-subtle py-2.5 first:border-t-0"
    >
      <span
        aria-hidden="true"
        className={cn(
          "flex size-7 shrink-0 items-center justify-center rounded-full text-sm font-bold",
          isError && "bg-danger-bg text-danger",
          state === "ok" && "bg-success-bg text-success",
          state === "idle" && "bg-muted text-muted-foreground"
        )}
      >
        {isError ? "!" : state === "idle" ? "–" : <Icon icon={Check} className="size-3.5" />}
      </span>
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="text-sm font-semibold">{label}</span>
        <span className={cn("text-[13px]", isError ? "text-danger" : "text-muted-foreground")}>
          {note}
        </span>
      </div>
      {action}
    </div>
  );
}
