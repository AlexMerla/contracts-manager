import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { DeliveryRow } from "@/components/delivery-row";

describe("DeliveryRow", () => {
  it("ok state shows a success dot with a Check icon and muted note", () => {
    const html = renderToStaticMarkup(
      <DeliveryRow label="Google Drive" note="Respaldado" state="ok" />
    );
    expect(html).toContain('data-state="ok"');
    expect(html).toContain("bg-success-bg");
    expect(html).toContain("<svg");
    expect(html).toContain("text-muted-foreground");
    expect(html).toContain("Google Drive");
  });

  it("error state shows the danger dot, danger note and the action", () => {
    const html = renderToStaticMarkup(
      <DeliveryRow
        label="Correo"
        note="No se pudo enviar"
        state="error"
        action={<button type="button">Reintentar</button>}
      />
    );
    expect(html).toContain('data-state="error"');
    expect(html).toContain("bg-danger-bg");
    expect(html).toContain(">!<");
    expect(html).toContain("text-danger");
    expect(html).toContain("Reintentar");
    expect(html).not.toContain("<svg");
  });

  it("idle state is neutral: no check, no danger", () => {
    const html = renderToStaticMarkup(
      <DeliveryRow label="WhatsApp al cliente" note="Sin celular válido" state="idle" />
    );
    expect(html).toContain('data-state="idle"');
    expect(html).toContain("bg-muted");
    expect(html).not.toContain("bg-danger-bg");
    expect(html).not.toContain("bg-success-bg");
    expect(html).not.toContain("<svg");
  });
});
