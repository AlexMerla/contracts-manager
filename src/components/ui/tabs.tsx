"use client"

import { Tabs as TabsPrimitive } from "@base-ui/react/tabs"
import { cn } from "cn"

import { Badge } from "@/components/ui/badge"

// NOTE: TabsPrimitive.Indicator is intentionally NOT wrapped or exported.
// It renders `hidden` until client-side layout measurement settles
// (@base-ui/react/tabs/indicator/TabsIndicator.js), so it is invisible in
// SSR HTML. The active underline lives on the Tab itself instead.
// Underline uses `--foreground` (ink), never accent — design-system.md §2.

function Tabs({ className, ...props }: TabsPrimitive.Root.Props) {
  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      className={cn("flex flex-col gap-4", className)}
      {...props}
    />
  )
}

function TabsList({
  className,
  variant = "underline",
  ...props
}: TabsPrimitive.List.Props & { variant?: "underline" | "pill" }) {
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      data-variant={variant}
      className={cn(
        "group/tabs-list flex items-center gap-1 overflow-x-auto border-b border-border data-[variant=pill]:flex-wrap data-[variant=pill]:gap-1.5 data-[variant=pill]:overflow-visible data-[variant=pill]:border-b-0",
        className
      )}
      {...props}
    />
  )
}

function TabsTab({
  className,
  count,
  children,
  ...props
}: TabsPrimitive.Tab.Props & { count?: number }) {
  return (
    <TabsPrimitive.Tab
      data-slot="tabs-tab"
      className={cn(
        "group/tab -mb-px inline-flex shrink-0 items-center gap-2 border-b-2 border-transparent px-3 py-2 text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 data-active:border-foreground data-active:text-foreground",
        // Pill variant (section and filter tabs): overrides the underline look.
        "group-data-[variant=pill]/tabs-list:mb-0 group-data-[variant=pill]/tabs-list:h-9.5 group-data-[variant=pill]/tabs-list:rounded-full group-data-[variant=pill]/tabs-list:border group-data-[variant=pill]/tabs-list:border-border group-data-[variant=pill]/tabs-list:bg-card group-data-[variant=pill]/tabs-list:py-0 group-data-[variant=pill]/tabs-list:pl-4 group-data-[variant=pill]/tabs-list:text-[13px] group-data-[variant=pill]/tabs-list:font-semibold group-data-[variant=pill]/tabs-list:text-foreground-soft group-data-[variant=pill]/tabs-list:data-active:border-foreground group-data-[variant=pill]/tabs-list:data-active:bg-foreground group-data-[variant=pill]/tabs-list:data-active:text-background",
        count != null
          ? "group-data-[variant=pill]/tabs-list:pr-2"
          : "group-data-[variant=pill]/tabs-list:pr-4",
        className
      )}
      {...props}
    >
      {children}
      {count != null ? (
        <Badge
          variant="secondary"
          className="group-data-active/tab:bg-foreground/10 group-data-active/tab:text-foreground group-data-[variant=pill]/tabs-list:h-[22px] group-data-[variant=pill]/tabs-list:min-w-[22px] group-data-[variant=pill]/tabs-list:px-1.5 group-data-[variant=pill]/tabs-list:text-[11px] group-data-[variant=pill]/tabs-list:font-bold group-data-[variant=pill]/tabs-list:bg-secondary group-data-[variant=pill]/tabs-list:text-primary-ink group-data-[variant=pill]/tabs-list:group-data-active/tab:bg-highlight group-data-[variant=pill]/tabs-list:group-data-active/tab:text-highlight-foreground"
        >
          {count}
        </Badge>
      ) : null}
    </TabsPrimitive.Tab>
  )
}

function TabsPanel({ className, ...props }: TabsPrimitive.Panel.Props) {
  return (
    <TabsPrimitive.Panel
      data-slot="tabs-panel"
      className={cn("outline-none", className)}
      {...props}
    />
  )
}

export { Tabs, TabsList, TabsTab, TabsPanel }
