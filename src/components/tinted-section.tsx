import type { ReactNode } from "react";
import Link from "next/link";

interface TintedSectionProps {
  eyebrow?: string;
  title: string;
  action?: { label: string; href: string };
  children: ReactNode;
}

/** Lilac section whose inner tiles are white cards (no border). */
export function TintedSection({ eyebrow, title, action, children }: TintedSectionProps) {
  return (
    <section
      data-slot="tinted-section"
      className="flex flex-col gap-4 rounded-2xl bg-secondary p-6"
    >
      <div className="flex items-end justify-between gap-3">
        <div className="flex flex-col gap-1">
          {eyebrow ? (
            <p className="text-xs font-bold tracking-[0.06em] text-primary-ink uppercase">
              {eyebrow}
            </p>
          ) : null}
          <h2 className="font-heading text-[22px] font-bold tracking-[-0.02em]">{title}</h2>
        </div>
        {action ? (
          <Link
            href={action.href}
            className="text-sm font-semibold text-primary-ink hover:underline"
          >
            {action.label}
          </Link>
        ) : null}
      </div>
      {children}
    </section>
  );
}
