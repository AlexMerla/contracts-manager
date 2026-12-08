"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PanelLeft, PanelLeftClose } from "lucide-react";

import { NAV_GROUP_ORDER, navItemsForRole, type NavGroup } from "@/lib/navigation";
import { NAV_ICONS } from "@/components/nav-icons";
import { Icon } from "@/components/ui/icon";
import { Separator } from "@/components/ui/separator";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { UserChip } from "@/components/user-chip";
import { cn } from "@/lib/utils";
import type { ShellUser } from "@/components/app-shell";

interface SidebarNavProps {
  user: ShellUser;
  collapsed: boolean;
  onToggleCollapse: () => void;
}

function isActive(pathname: string, href: string): boolean {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

function groupLabel(group: NavGroup | null): string | null {
  return group;
}

export function SidebarNav({ user, collapsed, onToggleCollapse }: SidebarNavProps) {
  const pathname = usePathname();
  // Cosmetic only. Enforcement is src/proxy.ts + requireRole in every page and action (spec §5).
  const items = navItemsForRole(user.role);

  return (
    <nav aria-label="Principal" className="flex h-full flex-col gap-1 px-3.5 py-5">
      <div
        className={cn(
          "flex items-center gap-2.5 px-1 pb-5",
          collapsed ? "flex-col justify-center" : "flex-col justify-center md:flex-row md:justify-between"
        )}
      >
        <span className="flex min-w-0 items-center gap-2.5">
          <span
            aria-hidden="true"
            className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary font-heading text-[15px] font-bold text-primary-foreground"
          >
            T
          </span>
          {!collapsed ? (
            <span className="hidden min-w-0 flex-col leading-[1.2] md:flex">
              <span className="truncate font-heading text-sm font-bold tracking-[-0.02em]">
                Todo con un Solo
              </span>
              <span className="truncate text-xs text-muted-foreground">Proveedor</span>
            </span>
          ) : null}
        </span>
        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label={collapsed ? "Expandir menú" : "Contraer menú"}
          aria-expanded={!collapsed}
          className="flex size-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
        >
          <Icon icon={collapsed ? PanelLeft : PanelLeftClose} />
        </button>
      </div>

      <div className="flex flex-1 flex-col gap-5 overflow-y-auto">
        {NAV_GROUP_ORDER.map((group) => {
          const groupItems = items.filter((item) => item.group === group);
          if (groupItems.length === 0) return null;

          const label = groupLabel(group);

          return (
            <div key={group ?? "root"} className="flex flex-col gap-1">
              {label ? (
                <>
                  <Separator
                    className={cn("mx-2 my-1", collapsed ? "block" : "block md:hidden")}
                  />
                  <span
                    className={cn(
                      "px-3.5 text-[11px] font-bold tracking-[0.06em] text-muted-foreground uppercase",
                      collapsed ? "hidden" : "hidden md:block"
                    )}
                  >
                    {label}
                  </span>
                </>
              ) : null}

              {groupItems.map((item) => {
                const active = isActive(pathname, item.href);
                const link = (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-label={item.label}
                    className={cn(
                      "flex h-10 items-center gap-3 rounded-full px-3.5 text-sm font-medium",
                      collapsed ? "justify-center" : "justify-center md:justify-start",
                      active
                        ? "bg-sidebar-primary font-semibold text-sidebar-primary-foreground"
                        : "text-foreground-soft hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                    )}
                  >
                    <Icon icon={NAV_ICONS[item.icon]} />
                    {!collapsed ? <span className="hidden md:inline">{item.label}</span> : null}
                  </Link>
                );

                if (!collapsed) return link;

                return (
                  <Tooltip key={item.href}>
                    <TooltipTrigger render={link} />
                    <TooltipContent side="right">{item.label}</TooltipContent>
                  </Tooltip>
                );
              })}
            </div>
          );
        })}
      </div>

      <UserChip user={user} collapsed={collapsed} />
    </nav>
  );
}
