import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

interface ShowcaseCardProps {
  eyebrow: string;
  aside?: ReactNode;
  children: ReactNode;
  className?: string;
}

/** Midnight feature card. Maximum ONE per page (docs/design-system.md). */
export function ShowcaseCard({ eyebrow, aside, children, className }: ShowcaseCardProps) {
  return (
    <section
      aria-label={eyebrow}
      data-slot="showcase-card"
      className={cn(
        "flex flex-col gap-4 rounded-2xl border border-surface-inverse-border bg-surface-inverse p-6 text-surface-inverse-foreground",
        className
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-bold tracking-[0.06em] text-surface-inverse-eyebrow uppercase">
          {eyebrow}
        </p>
        {aside}
      </div>
      {children}
    </section>
  );
}
