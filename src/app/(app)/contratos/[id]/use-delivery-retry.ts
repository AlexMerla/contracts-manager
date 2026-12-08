"use client";

import { useState } from "react";

import { notify } from "@/lib/notify";

import {
  retryCalendarEvent,
  retryDriveUpload,
  retryEmail,
  retryWhatsApp,
  type RetryDeliveryStepResult,
} from "../actions";

export type DeliveryStep = "drive" | "calendar" | "email" | "whatsapp";

// Sprint 6 task 8 / spec §4.2: one manual retry per incomplete delivery step,
// each re-running only its own step. The four steps differ solely in their
// action and their labels, which is exactly what this map parameterises —
// hence one table instead of four near-identical components.
//
// `whatsapp` has a status column since highlevel-whatsapp (`whatsappSent`):
// the standalone "Reintentar WhatsApp" is gated on it like the others, while
// the menu's "Reenviar por WhatsApp" stays available (re-entry sends again).
export const DELIVERY_STEPS: Record<
  DeliveryStep,
  {
    action: (contractId: string) => Promise<RetryDeliveryStepResult>;
    /** Label on the standalone retry button, next to the thing it repairs. */
    label: string;
    /** Label inside the consolidated "Reenviar" menu, where the surrounding
     *  trigger already says "reenviar" — so these read as destinations. */
    menuLabel: string;
    pendingLabel: string;
    /** Toast copy once the action resolves without error. */
    successLabel: string;
  }
> = {
  drive: {
    action: retryDriveUpload,
    label: "Reintentar",
    menuLabel: "Reintentar subida a Drive",
    pendingLabel: "Subiendo…",
    successLabel: "Contrato respaldado en Drive.",
  },
  calendar: {
    action: retryCalendarEvent,
    label: "Reintentar",
    menuLabel: "Reintentar evento de Calendar",
    pendingLabel: "Creando evento…",
    successLabel: "Evento creado en Google Calendar.",
  },
  email: {
    action: retryEmail,
    label: "Reenviar correo",
    menuLabel: "Reenviar por correo",
    pendingLabel: "Enviando…",
    successLabel: "Correo enviado al cliente.",
  },
  whatsapp: {
    action: retryWhatsApp,
    label: "Reintentar WhatsApp",
    menuLabel: "Reenviar por WhatsApp",
    pendingLabel: "Enviando…",
    // "Sent" = handed to the HighLevel workflow, not delivered (spec §4.2).
    successLabel: "WhatsApp enviado al flujo de HighLevel.",
  },
};

export interface DeliveryRetryState {
  isRetrying: boolean;
  run: () => Promise<void>;
}

/**
 * Run state for one delivery step's manual retry. Extracted from
 * `RetryStepButton` so the consolidated "Reenviar" menu reuses the exact same
 * semantics instead of reimplementing them (and drifting).
 *
 * This hook is the single owner of the feedback: success and failure both go
 * through `notify` (a transient result, so a toast, never inline text). The
 * toast outlives the control, which matters because a successful retry
 * revalidates the page and unmounts the standalone button.
 */
export function useDeliveryRetry(contractId: string, step: DeliveryStep): DeliveryRetryState {
  const [isRetrying, setIsRetrying] = useState(false);
  const { action, successLabel } = DELIVERY_STEPS[step];

  async function run() {
    setIsRetrying(true);
    const result = await action(contractId);
    setIsRetrying(false);
    if ("error" in result) {
      notify.error(result.error);
      return;
    }
    notify.success(successLabel);
  }

  return { isRetrying, run };
}
