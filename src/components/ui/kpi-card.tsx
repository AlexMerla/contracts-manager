import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

import { Icon } from "@/components/ui/icon";
import { cn } from "@/lib/utils";

export type KpiIconTone = "lilac" | "sky" | "lime" | "neutral";

const ICON_TONE_CLASS: Record<KpiIconTone, string> = {
  lilac: "bg-secondary text-primary-ink",
  sky: "bg-info-bg text-info-fg",
  lime: "bg-highlight text-highlight-ink",
  neutral: "bg-muted text-foreground-soft",
};

interface KpiTrend {
  direction: "up" | "down";
  label: string;
}

// `trend` and `context` are mutually exclusive: a KPI either has a direction
// (arrow + color) or a plain grey caption, never both.
type KpiCardProps = {
  label: string;
  value: ReactNode; // may embed <Money />
  icon?: LucideIcon;
  iconTone?: KpiIconTone;
  className?: string;
} & ({ trend?: KpiTrend; context?: never } | { context?: string; trend?: never });

export function KpiCard({
  label,
  value,
  icon,
  iconTone = "lilac",
  trend,
  context,
  className,
}: KpiCardProps) {
  return (
    <div
      data-slot="kpi-card"
      className={cn(
        "flex flex-col justify-between gap-3.5 rounded-2xl border border-border bg-card p-5",
        className
      )}
    >
      {icon ? (
        <span
          data-slot="kpi-icon"
          className={cn(
            "flex size-9 items-center justify-center rounded-full",
            ICON_TONE_CLASS[iconTone]
          )}
        >
          <Icon icon={icon} className="size-4" />
        </span>
      ) : null}
      <div className="flex flex-col gap-1.5">
        <div className="font-heading text-[30px] leading-none font-bold tracking-[-0.03em] tabular-nums">
          {value}
        </div>
        <span className="text-[13px] font-medium text-muted-foreground">{label}</span>
      </div>
      {trend ? (
        <p className="flex items-center gap-1 text-xs">
          {/* Unicode arrow, NEVER a lucide icon — docs/design-system.md §2. */}
          <span aria-hidden="true" className={trend.direction === "up" ? "text-success" : "text-danger"}>
            {trend.direction === "up" ? "▲" : "▼"}
          </span>
          <span className="text-muted-foreground">{trend.label}</span>
        </p>
      ) : context ? (
        <p className="text-xs text-muted-foreground">{context}</p>
      ) : null}
    </div>
  );
}
