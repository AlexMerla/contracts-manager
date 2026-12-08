"use client";

import { ShowcaseCard } from "@/components/showcase-card";
import { Money } from "@/components/money";
import type { ContractDataFormValues } from "@/lib/contracts/order-schemas";
import { formatDateShort } from "@/lib/dates";
import { EVENT_TYPE_LABEL } from "@/lib/event-type";

import type { PublicQuotedLine } from "./types";

interface OrderSummaryPanelProps {
  priceListName: string;
  lines: PublicQuotedLine[];
  subtotal: number;
  total: number;
  deposit: number;
  balance: number;
  /** `null` until the data step has been submitted. */
  contractData: ContractDataFormValues | null;
}

// Public equivalent of the internal wizard's order-summary-panel.tsx —
// read-only, derived-state-only rail with no handlers of its own. No
// discount/extraCharge rows: those are always `null` on the public flow, so
// there is nothing to ever show here (unlike the internal panel, which
// conditionally renders them).
//
// Mobile-first per the design: on a phone (the overwhelming majority of
// public-cart traffic) this renders BELOW the step content in normal flow;
// `lg:sticky` only takes effect once the two-column layout kicks in.
export function OrderSummaryPanel({
  priceListName,
  lines,
  subtotal,
  total,
  deposit,
  balance,
  contractData,
}: OrderSummaryPanelProps) {
  return (
    <ShowcaseCard
      eyebrow="Resumen de su pedido"
      className="lg:sticky lg:top-6"
      aside={
        lines.length > 0 ? (
          <span className="rounded-full bg-highlight px-3 py-1 text-xs font-semibold whitespace-nowrap text-highlight-foreground">
            Anticipo <Money amount={deposit} />
          </span>
        ) : null
      }
    >
      <p className="text-[13px] text-surface-inverse-muted">Precios de {priceListName}.</p>

      {lines.length === 0 ? (
        <div className="flex flex-col gap-1 py-4">
          <p className="text-sm font-semibold">Ningún paquete agregado.</p>
          <p className="text-[13px] text-surface-inverse-muted">
            Agregue paquetes para ver el total.
          </p>
        </div>
      ) : (
        <>
          <ul className="flex flex-col gap-2.5">
            {lines.map((line) => (
              <li key={line.packageId} className="flex items-start justify-between gap-3 text-sm">
                <span className="flex min-w-0 flex-col">
                  <span className="truncate">{line.name}</span>
                  {line.quantity > 1 && (
                    <span className="text-xs text-surface-inverse-muted">
                      {line.quantity} {line.quantityUnit ?? ""}
                    </span>
                  )}
                </span>
                <Money amount={line.lineTotal} className="shrink-0" />
              </li>
            ))}
          </ul>

          <div className="flex flex-col gap-2 border-t border-surface-inverse-track pt-3.5">
            <SummaryRow label="Subtotal" amount={subtotal} />
            <div className="flex items-baseline justify-between text-sm font-semibold">
              <span>Total</span>
              <Money
                amount={total}
                className="font-heading text-[28px] font-bold tracking-[-0.03em]"
              />
            </div>
          </div>

          <div className="flex flex-col gap-2 border-t border-surface-inverse-track pt-3.5">
            <SummaryRow label="Anticipo" amount={deposit} />
            <SummaryRow label="Saldo" amount={balance} />
          </div>
        </>
      )}

      {contractData && (
        <div className="flex flex-col gap-1 border-t border-surface-inverse-track pt-3.5">
          <p className="text-xs font-bold tracking-[0.06em] text-surface-inverse-eyebrow uppercase">
            Datos
          </p>
          <p className="truncate text-sm font-semibold">{contractData.clientName}</p>
          <p className="truncate text-sm text-surface-inverse-muted">
            {EVENT_TYPE_LABEL[contractData.eventType]}
            {contractData.eventDate ? ` · ${formatDateShort(contractData.eventDate)}` : ""}
          </p>
          {contractData.placeName && (
            <p className="truncate text-sm text-surface-inverse-muted">{contractData.placeName}</p>
          )}
        </div>
      )}
    </ShowcaseCard>
  );
}

function SummaryRow({ label, amount }: { label: string; amount: number }) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-surface-inverse-muted">{label}</span>
      <Money amount={amount} className="text-surface-inverse-muted" />
    </div>
  );
}
