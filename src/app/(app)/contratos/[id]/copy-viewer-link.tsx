"use client";

import { Link2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { notify } from "@/lib/notify";

// Sprint 7 task 5 — the manual fallback for WhatsApp delivery (no valid
// mobile, HighLevel down, or the client simply asks again on another
// channel). The link must be visible and copyable on EVERY
// contract, succeeded or not, so this component is rendered unconditionally
// by the detail page rather than gated on any flag.

interface CopyViewerLinkProps {
  /** Absolute public URL, or `null` when APP_BASE_URL is unconfigured. */
  url: string | null;
  /** Button only (page hero). The full variant also prints the URL, which is
   *  the manual path when the clipboard is unavailable. */
  compact?: boolean;
}

export function CopyViewerLink({ url, compact = false }: CopyViewerLinkProps) {
  if (!url) {
    // The full variant owns the explanation; the hero stays quiet.
    if (compact) return null;
    // Content rule, docs/design-system.md §3: cause, then the action.
    return (
      <p className="text-sm text-muted-foreground">
        No se puede construir el enlace público: falta configurar{" "}
        <code className="font-mono text-xs">APP_BASE_URL</code> en el entorno.
      </p>
    );
  }

  async function onCopy() {
    try {
      await navigator.clipboard.writeText(url!);
      notify.success("Enlace copiado.");
    } catch {
      // `navigator.clipboard` needs a secure context and permission. The URL
      // is rendered in full and selectable in "Documento y respaldos"
      // precisely so the operator always has a manual path.
      notify.error("No se pudo copiar el enlace. Selecciónelo y cópielo manualmente.");
    }
  }

  if (compact) {
    return (
      <Button type="button" variant="outline" size="lg" onClick={onCopy}>
        <Icon icon={Link2} aria-hidden="true" />
        Copiar enlace
      </Button>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="min-w-0 flex-1 truncate rounded-md bg-muted px-2.5 py-1.5 font-mono text-xs">
        {url}
      </span>
      <Button type="button" variant="outline" size="sm" onClick={onCopy}>
        Copiar enlace
      </Button>
    </div>
  );
}
