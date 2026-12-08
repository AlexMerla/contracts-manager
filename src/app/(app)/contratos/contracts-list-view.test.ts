import { describe, expect, it } from "vitest";

import { paidPercent } from "./contracts-list-view";

describe("paidPercent", () => {
  it("is the share of the snapshot total already paid", () => {
    expect(paidPercent(1000, 750)).toBe(25);
    expect(paidPercent(3000, 2000)).toBe(33);
  });

  it("clamps overpayment and a negative balance to 100", () => {
    expect(paidPercent(1000, -200)).toBe(100);
  });

  it("clamps a balance above the total to 0", () => {
    expect(paidPercent(1000, 1500)).toBe(0);
  });

  it("is 0 for a zero total instead of dividing by zero", () => {
    expect(paidPercent(0, 0)).toBe(0);
  });
});
