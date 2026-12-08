"use client"

import { Progress as ProgressPrimitive } from "@base-ui/react/progress"
import { cn } from "cn"

type ProgressSurface = "light" | "dark"
type ProgressTone = "accent" | "warning" | "success" | "highlight" | "soft" | "auto"
type ResolvedTone = Exclude<ProgressTone, "auto">

/**
 * Collection-progress banding per docs/design-system.md (Progress), flat
 * bands, never a gradient. Exported as a pure function so it is
 * unit-testable without rendering JSX.
 *
 * - light surface: under 100% is `accent` (violet), 100% and over `success`.
 * - dark surface: 50% and over `highlight` (chartreuse), under 50% `soft`.
 *
 * PROVISIONAL: the 50% / 100% thresholds are a placeholder until Sprint 8
 * defines the real collections business rule. Change them here only.
 */
export function resolveAutoTone(
  value: number | null,
  max = 100,
  surface: ProgressSurface = "light"
): ResolvedTone {
  const pct = value == null || max <= 0 ? 0 : (value / max) * 100
  if (surface === "dark") return pct >= 50 ? "highlight" : "soft"
  return pct >= 100 ? "success" : "accent"
}

const TONE_CLASS: Record<ResolvedTone, string> = {
  accent: "bg-primary",
  warning: "bg-warning",
  success: "bg-success",
  highlight: "bg-highlight",
  soft: "bg-progress-soft",
}

const TRACK_CLASS: Record<ProgressSurface, string> = {
  light: "bg-secondary",
  dark: "bg-surface-inverse-track",
}

function Progress({
  className,
  tone = "accent",
  surface = "light",
  value,
  max = 100,
  ...props
}: ProgressPrimitive.Root.Props & {
  tone?: ProgressTone
  surface?: ProgressSurface
}) {
  const resolved = tone === "auto" ? resolveAutoTone(value ?? null, max, surface) : tone
  return (
    <ProgressPrimitive.Root
      data-slot="progress"
      value={value}
      max={max}
      className={cn("w-full", className)}
      {...props}
    >
      <ProgressPrimitive.Track
        data-slot="progress-track"
        className={cn("relative h-2 w-full overflow-hidden rounded-full", TRACK_CLASS[surface])}
      >
        <ProgressPrimitive.Indicator
          data-slot="progress-indicator"
          className={cn("h-full transition-all", TONE_CLASS[resolved])}
        />
      </ProgressPrimitive.Track>
    </ProgressPrimitive.Root>
  )
}

export { Progress }
