"use client";

import { Check } from "lucide-react";

import { Icon } from "@/components/ui/icon";
import { cn } from "@/lib/utils";

export interface StepperStep {
  /** The caller's own stable step identifier (the wizard's `StepNumber`), NOT
   * the position rendered in the circle — a wizard that skips a conditional
   * stage must still number what it shows 1..N consecutively. */
  id: string | number;
  label: string;
}

interface StepperProps {
  steps: StepperStep[];
  currentId: StepperStep["id"];
  className?: string;
}

// Plain presentational stepper — no `@base-ui/react` primitive exists for
// this, and there is no interaction to get right: the wizard owns navigation,
// the stepper only reports where the user is. Uppercase is deliberately NOT
// used on the labels (docs/design-system.md §3 reserves caps for micro-labels
// like table headers, never for anything title-like).
export function Stepper({ steps, currentId, className }: StepperProps) {
  const currentIndex = steps.findIndex((step) => step.id === currentId);

  return (
    <ol
      data-slot="stepper"
      className={cn("flex flex-wrap items-center gap-2", className)}
    >
      {steps.map((step, index) => {
        const state =
          index < currentIndex ? "complete" : index === currentIndex ? "current" : "upcoming";

        return (
          <li
            key={step.id}
            data-state={state}
            aria-current={state === "current" ? "step" : undefined}
            className={cn(
              "flex h-9.5 min-w-0 items-center gap-2 rounded-full pr-3.5 pl-1.5 text-[13px] font-semibold transition-colors",
              state === "complete" && "bg-secondary text-sidebar-primary-foreground",
              state === "current" && "bg-foreground text-background",
              state === "upcoming" && "border border-border bg-card text-muted-foreground"
            )}
          >
            <span
              aria-hidden="true"
              className={cn(
                "flex size-6.5 shrink-0 items-center justify-center rounded-full text-xs font-bold tabular-nums transition-colors",
                state === "complete" && "bg-primary text-primary-foreground",
                state === "current" && "bg-highlight text-highlight-foreground",
                state === "upcoming" && "bg-muted text-muted-foreground"
              )}
            >
              {state === "complete" ? <Icon icon={Check} className="size-3.5" /> : index + 1}
            </span>
            <span className="truncate">{step.label}</span>
          </li>
        );
      })}
    </ol>
  );
}
