import { describe, expect, it } from "vitest";

import { initialsFor } from "@/lib/initials";

describe("initialsFor", () => {
  it("takes the first two words, uppercased", () => {
    expect(initialsFor("ana lópez ruiz")).toBe("AL");
  });

  it("handles a single word and surrounding whitespace", () => {
    expect(initialsFor("  Marta ")).toBe("M");
  });
});
