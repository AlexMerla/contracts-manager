"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

import { Icon } from "@/components/ui/icon";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface ToggleState {
  inputType: "password" | "text";
  label: string;
}

/** Pure mapping from visibility to what the input and its toggle render. */
export function passwordToggleState(visible: boolean): ToggleState {
  return visible
    ? { inputType: "text", label: "Ocultar contraseña" }
    : { inputType: "password", label: "Mostrar contraseña" };
}

type PasswordInputProps = Omit<React.ComponentProps<typeof Input>, "type">;

/** Password field with an in-field button that shows or hides the value. */
export function PasswordInput({ className, ...props }: PasswordInputProps) {
  const [visible, setVisible] = useState(false);
  const { inputType, label } = passwordToggleState(visible);

  return (
    <div className="relative">
      <Input type={inputType} className={cn("pr-12", className)} {...props} />
      <button
        type="button"
        aria-label={label}
        aria-pressed={visible}
        aria-controls={props.id}
        onClick={() => setVisible((current) => !current)}
        className="absolute inset-y-0 right-1 my-auto flex size-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      >
        <Icon icon={visible ? EyeOff : Eye} className="size-[18px]" aria-hidden="true" />
      </button>
    </div>
  );
}
