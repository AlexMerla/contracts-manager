"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { notify } from "@/lib/notify";

import { regenerateContractImage } from "../actions";

interface RetryImageButtonProps {
  contractId: string;
  /** Compact copy for the "Documento y respaldos" row, where the row's own
   *  label already says what is being regenerated. */
  label?: string;
}

// Sprint 5 task 7 / spec §4.2: manual retry for a status column that
// failed at confirm time. Only rendered when `imageGenerated` is `false`
// (see the parent page) — once it succeeds, `revalidatePath` inside the
// action refreshes the server-rendered page and this button disappears.
export function RetryImageButton({ contractId, label }: RetryImageButtonProps) {
  const [isRetrying, setIsRetrying] = useState(false);

  async function onRetry() {
    setIsRetrying(true);
    const result = await regenerateContractImage(contractId);
    setIsRetrying(false);
    if ("error" in result) {
      notify.error(result.error);
      return;
    }
    notify.success("Imagen del contrato generada.");
  }

  return (
    <Button type="button" size="sm" disabled={isRetrying} onClick={onRetry}>
      {isRetrying ? "Generando…" : (label ?? "Reintentar generación de imagen")}
    </Button>
  );
}
