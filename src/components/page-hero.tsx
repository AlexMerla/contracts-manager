import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import Link from "next/link";

import { Icon } from "@/components/ui/icon";
import { cn } from "@/lib/utils";

export interface PageHeroProps {
  eyebrow?: ReactNode;
  eyebrowIcon?: LucideIcon;
  title: string;
  description?: ReactNode;
  meta?: ReactNode;
  back?: { href: string; label: string };
  actions?: ReactNode;
  size?: "default" | "lg";
}

/** Page title block (docs/design-system.md, PageHero). Not sticky. */
export function PageHero({
  eyebrow,
  eyebrowIcon,
  title,
  description,
  meta,
  back,
  actions,
  size = "default",
}: PageHeroProps) {
  const isLarge = size === "lg";

  return (
    <header data-slot="page-hero" className="flex flex-col gap-3">
      {back ? (
        <Link
          href={back.href}
          className="w-fit text-sm font-medium text-primary-ink hover:underline"
        >
          <span aria-hidden="true">← </span>
          {back.label}
        </Link>
      ) : null}
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div className="flex min-w-0 flex-col gap-3">
          {eyebrow ? (
            <p className="flex items-center gap-1.5 text-xs font-bold tracking-[0.06em] text-primary-ink uppercase">
              {eyebrowIcon ? <Icon icon={eyebrowIcon} className="size-3.5" /> : null}
              {eyebrow}
            </p>
          ) : null}
          <h1
            className={cn(
              "font-heading leading-[1.05] font-bold tracking-[-0.035em]",
              isLarge ? "text-[44px]" : "text-[40px]"
            )}
          >
            {title}
          </h1>
          {description ? (
            <p
              className={cn(
                "font-light tracking-[-0.01em] text-foreground-soft",
                isLarge ? "text-[19px]" : "text-lg"
              )}
            >
              {description}
            </p>
          ) : null}
          {meta ? <div className="flex flex-wrap items-center gap-2.5">{meta}</div> : null}
        </div>
        {actions ? <div className="flex flex-wrap gap-2.5">{actions}</div> : null}
      </div>
    </header>
  );
}
