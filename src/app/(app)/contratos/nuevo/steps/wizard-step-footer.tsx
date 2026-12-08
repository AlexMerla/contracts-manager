"use client";

// Shared Atrás/Continuar (or Crear contrato) row at the bottom of every
// wizard step: outline "Atrás" on the left, the lg violet primary on the right.
export function WizardStepFooter({ children }: { children: React.ReactNode }) {
  return <div className="flex items-center justify-between gap-3 pt-1">{children}</div>;
}
