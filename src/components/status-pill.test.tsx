import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { StatusPill } from "@/components/status-pill";
import type { ContractStatus, PaymentStatus } from "@/generated/prisma/client";

// Hardcoded expected labels (not imported from the module under test) so this
// test actually locks in the real Spanish copy rather than trivially matching
// itself against a re-exported constant.
const CONTRACT_STATUS_LABEL: Record<ContractStatus, string> = {
  confirmed: "Confirmado",
  pre_contract: "Pre-contrato",
  completed: "Completado",
  cancelled: "Cancelado",
};

const PAYMENT_STATUS_LABEL: Record<PaymentStatus, string> = {
  paid_in_full: "Pagado",
  deposit_paid: "Anticipo pagado",
  partial: "Pago parcial",
  pending: "Pendiente",
};

describe("StatusPill tones", () => {
  it("contrato branch renders the lime tone, no dot, and unchanged label", () => {
    const html = renderToStaticMarkup(<StatusPill kind="contrato" value="confirmed" />);
    expect(html).toContain("bg-highlight");
    expect(html).not.toContain("badge-dot");
    expect(html).toContain("Confirmado");
  });

  it("pago branch renders the warning tone, no dot, and unchanged label", () => {
    const html = renderToStaticMarkup(<StatusPill kind="pago" value="partial" />);
    expect(html).toContain("bg-warning-bg");
    expect(html).not.toContain("badge-dot");
    expect(html).toContain("Pago parcial");
  });

  it("all ContractStatus labels remain unchanged", () => {
    for (const [status, label] of Object.entries(CONTRACT_STATUS_LABEL) as [
      ContractStatus,
      string,
    ][]) {
      const html = renderToStaticMarkup(<StatusPill kind="contrato" value={status} />);
      expect(html).toContain(label);
    }
  });

  it("all PaymentStatus labels remain unchanged", () => {
    for (const [status, label] of Object.entries(PAYMENT_STATUS_LABEL) as [
      PaymentStatus,
      string,
    ][]) {
      const html = renderToStaticMarkup(<StatusPill kind="pago" value={status} />);
      expect(html).toContain(label);
    }
  });
});
