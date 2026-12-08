import type { ReactNode } from "react";
import Link from "next/link";

interface AlertBarProps {
  children: ReactNode;
  action?: { label: string; href: string };
}

/** Full-bleed chartreuse bar for real, dashboard-level alerts only. */
export function AlertBar({ children, action }: AlertBarProps) {
  return (
    <div
      role="status"
      data-slot="alert-bar"
      className="flex min-h-10 items-center justify-center gap-2.5 bg-highlight px-4 py-1.5 text-center text-[13px] font-medium text-highlight-foreground"
    >
      <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-highlight-foreground" />
      <span>{children}</span>
      {action ? (
        <Link href={action.href} className="font-semibold underline underline-offset-2">
          {action.label}
        </Link>
      ) : null}
    </div>
  );
}
