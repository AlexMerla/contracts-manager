import { avatarToneFor } from "@/lib/avatar-tone";
import { initialsFor } from "@/lib/initials";
import { cn } from "@/lib/utils";

type AvatarSize = "sm" | "md" | "lg";

const SIZE_CLASS: Record<AvatarSize, string> = {
  sm: "size-8",
  md: "size-[34px]",
  lg: "size-9",
};

// Literal class names so Tailwind can see every tone at build time.
const TONE_CLASS = {
  1: "bg-avatar-1",
  2: "bg-avatar-2",
  3: "bg-avatar-3",
  4: "bg-avatar-4",
  5: "bg-avatar-5",
} as const;

interface AvatarTileProps {
  name: string;
  size?: AvatarSize;
}

/** Decorative initials tile; the name is always rendered next to it. */
export function AvatarTile({ name, size = "md" }: AvatarTileProps) {
  return (
    <span
      aria-hidden="true"
      data-slot="avatar-tile"
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white",
        SIZE_CLASS[size],
        TONE_CLASS[avatarToneFor(name)]
      )}
    >
      {initialsFor(name)}
    </span>
  );
}
