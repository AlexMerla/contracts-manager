"use client"

import { Radio } from "@base-ui/react/radio"
import { RadioGroup } from "@base-ui/react/radio-group"
import { cn } from "cn"

interface ChoicePillsProps<T extends string> {
  value: T | ""
  onValueChange: (value: T) => void
  options: readonly { value: T; label: string }[]
  name?: string
  invalid?: boolean
  "aria-labelledby"?: string
  "aria-label"?: string
}

function ChoicePills<T extends string>({
  value,
  onValueChange,
  options,
  name,
  invalid = false,
  "aria-labelledby": ariaLabelledBy,
  "aria-label": ariaLabel,
}: ChoicePillsProps<T>) {
  return (
    <RadioGroup
      data-slot="choice-pills"
      value={value}
      name={name}
      onValueChange={(next) => onValueChange(next as T)}
      aria-labelledby={ariaLabelledBy}
      aria-label={ariaLabel}
      aria-invalid={invalid || undefined}
      className="flex flex-wrap gap-2"
    >
      {options.map((option) => (
        <Radio.Root
          key={option.value}
          value={option.value}
          data-slot="choice-pill"
          className={cn(
            "inline-flex h-10 cursor-pointer items-center rounded-full border px-4.5 text-sm font-semibold transition-colors outline-none select-none focus-visible:ring-4 focus-visible:ring-secondary",
            "border-input bg-card text-foreground-soft hover:bg-accent data-checked:border-primary data-checked:bg-primary data-checked:text-primary-foreground",
            invalid && "border-destructive"
          )}
        >
          {option.label}
        </Radio.Root>
      ))}
    </RadioGroup>
  )
}

export { ChoicePills }
