import * as React from "react"
import { Input as InputPrimitive } from "@base-ui/react/input"
import { cn } from "cn"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn(
        "h-11 w-full min-w-0 rounded-lg border border-input bg-card px-3.5 py-1 text-[15px] transition-colors outline-none file:inline-flex file:h-6 file:border-0 file:bg-card file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:border-primary focus-visible:inset-ring-[0.5px] focus-visible:inset-ring-primary focus-visible:ring-4 focus-visible:ring-secondary disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-muted disabled:opacity-60 aria-invalid:border-destructive aria-invalid:inset-ring-[0.5px] aria-invalid:inset-ring-destructive aria-invalid:ring-0 md:text-[15px]",
        className
      )}
      {...props}
    />
  )
}

export { Input }
