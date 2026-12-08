import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

interface PageProps {
  children: ReactNode;
  className?: string;
}

/** Single owner of page width and padding (docs/design-system.md, Page). */
export function Page({ children, className }: PageProps) {
  return (
    <div
      data-slot="page"
      className={cn(
        "mx-auto flex w-full max-w-[1280px] flex-col gap-6 px-5 pt-6 pb-10 md:px-10 md:pt-9 md:pb-14",
        className
      )}
    >
      {children}
    </div>
  );
}
