"use client";

import { ShowcaseCard } from "@/components/showcase-card";
import { Money } from "@/components/money";
import { formatDateShort } from "@/lib/dates";
import { EVENT_TYPE_LABEL } from "@/lib/event-type";

import type { ContractDataFormValues } from "./schema";
import type { QuotedLine } from "./types";

interface OrderSummaryPanelProps {
  priceListName: string | null;
  lines: QuotedLine[];
  subtotal: number;
  discount: number | null;
  extraCharge: number | null;
  total: number;
  deposit: number;
  balance: number;
  /** `null` until step 4 has been submitted — the panel renders no
   * client/event block before that (spec scenario "Client/event data appears
   * only after step 4 is completed"). */
  contractData: ContractDataFormValues | null;
}

// Read-only, derived-state-only rail. It deliberately exposes NO handlers:
// every mutation stays in the step that owns it, so the panel can never
// become a second, competing source of truth for the order.
export function OrderSummaryPanel({
  priceListName,
  lines,
  subtotal,
  discount,
  extraCharge,
  total,
  deposit,
  balance,
  contractData,
}: OrderSummaryPanelProps) {
  return (
    <ShowcaseCard
      eyebrow="Resumen del pedido"
      className="lg:sticky lg:top-6"
      aside={
        lines.length > 0 ? (
          <span className="rounded-full bg-highlight px-3 py-1 text-xs font-semibold whitespace-nowrap text-highlight-foreground">
            Anticipo <Money amount={deposit} />
          </span>
        ) : null
      }
    >
      <p className="text-[13px] text-surface-inverse-muted">
        {priceListName ? `Precios de ${priceListName}.` : "Seleccione una lista de precios."}
      </p>

      {lines.length === 0 ? (
        <div className="flex flex-col gap-1 py-4">
          <p className="text-sm font-semibold">Ningún paquete agregado.</p>
          <p className="text-[13px] text-surface-inverse-muted">
            Agregue paquetes en el paso 2 para ver el total.
          </p>
        </div>
      ) : (
        <>
          <ul className="flex flex-col gap-2.5">
            {lines.map((line) => (
              <li key={line.packageId} className="flex items-start justify-between gap-3 text-sm">
                <span className="flex min-w-0 flex-col">
                  <span className="truncate">{line.name}</span>
                  <span className="font-mono text-xs text-surface-inverse-muted">
                    {line.code}
                    {line.quantity > 1
                      ? ` · ${line.quantity} ${line.quantityUnit ?? ""}`.trimEnd()
                      : ""}
                  </span>
                </span>
                <Money amount={line.lineTotal} className="shrink-0" />
              </li>
            ))}
          </ul>

          <div className="flex flex-col gap-2 border-t border-surface-inverse-track pt-3.5">
            <SummaryRow label="Subtotal" amount={subtotal} />
            {discount != null && <SummaryRow label="Descuento" amount={-discount} showSign />}
            {extraCharge != null && <SummaryRow label="Cargo extra" amount={extraCharge} showSign />}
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
            Contrato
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

function SummaryRow({
  label,
  amount,
  showSign = false,
}: {
  label: string;
  amount: number;
  showSign?: boolean;
}) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-surface-inverse-muted">{label}</span>
      <Money amount={amount} showSign={showSign} className="text-surface-inverse-muted" />
    </div>
  );
}
