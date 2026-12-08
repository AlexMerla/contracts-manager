import { describe, expect, it } from "vitest";

import { avatarToneFor } from "@/lib/avatar-tone";

describe("avatarToneFor", () => {
  it("is deterministic", () => {
    expect(avatarToneFor("Ana López")).toBe(avatarToneFor("Ana López"));
  });

  it("ignores case, outer whitespace and Unicode normalization form", () => {
    const composed = "José";
    const decomposed = "José";
    expect(avatarToneFor(` ${composed.toUpperCase()} `)).toBe(avatarToneFor(decomposed));
  });

  it("always returns a tone in 1..5", () => {
    for (const name of ["", "A", "Ana", "Luis Pérez", "María del Carmen", "x".repeat(200)]) {
      const tone = avatarToneFor(name);
      expect(tone).toBeGreaterThanOrEqual(1);
      expect(tone).toBeLessThanOrEqual(5);
    }
  });
});
