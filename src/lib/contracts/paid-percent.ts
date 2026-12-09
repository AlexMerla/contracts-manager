/** Share of the snapshot total already paid, 0-100. Derived from the stored
 *  `balance` (snapshot total minus payments), same as the contracts list. */
export function paidPercent(total: number, balance: number): number {
  if (total <= 0) return 0;
  return Math.round(Math.min(100, Math.max(0, ((total - balance) / total) * 100)));
}
