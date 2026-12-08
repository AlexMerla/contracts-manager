export type AvatarTone = 1 | 2 | 3 | 4 | 5;

const TONE_COUNT = 5;

/** Stable 1..5 tone for a name: djb2 over the trimmed, lowercased, NFC name. */
export function avatarToneFor(name: string): AvatarTone {
  const normalized = name.trim().toLowerCase().normalize("NFC");
  let hash = 5381;
  for (const char of normalized) {
    hash = ((hash << 5) + hash + (char.codePointAt(0) ?? 0)) >>> 0;
  }
  return ((hash % TONE_COUNT) + 1) as AvatarTone;
}
