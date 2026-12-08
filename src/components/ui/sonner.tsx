"use client"

import type { CSSProperties } from "react"
import { Toaster as Sonner, type ToasterProps } from "sonner"
import {
  CircleCheck,
  CircleX,
  Info,
  LoaderCircle,
  TriangleAlert,
} from "lucide-react"

// Toasts are the Midnight surface in BOTH themes (design-system.md Feedback),
// so the theme is fixed to "dark" instead of following next-themes.
const TOAST_STYLE = {
  "--normal-bg": "var(--surface-inverse)",
  "--normal-text": "var(--surface-inverse-foreground)",
  "--normal-border": "var(--surface-inverse-border)",
  "--border-radius": "16px",
} as CSSProperties

function Toaster({ ...props }: ToasterProps) {
  return (
    <Sonner
      theme="dark"
      position="bottom-right"
      containerAriaLabel="Notificaciones"
      gap={8}
      className="toaster group"
      icons={{
        success: <CircleCheck className="size-4 text-highlight" />,
        info: <Info className="size-4 text-surface-inverse-eyebrow" />,
        warning: <TriangleAlert className="size-4 text-highlight" />,
        error: <CircleX className="size-4 text-toast-danger" />,
        loading: (
          <LoaderCircle className="size-4 animate-spin motion-reduce:animate-none" />
        ),
      }}
      style={TOAST_STYLE}
      toastOptions={{
        classNames: {
          toast: "font-sans text-sm shadow-popover",
          description: "text-surface-inverse-muted",
          actionButton: "bg-primary text-primary-foreground rounded-full",
          closeButton: "bg-surface-inverse-raised",
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
