import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { ShowcaseCard } from "@/components/showcase-card";

describe("ShowcaseCard", () => {
  it("is a labelled section on the Midnight surface", () => {
    const html = renderToStaticMarkup(
      <ShowcaseCard eyebrow="Cobranza en vivo">Contenido</ShowcaseCard>
    );
    expect(html).toContain('aria-label="Cobranza en vivo"');
    expect(html).toContain("<section");
    expect(html).toContain("bg-surface-inverse");
    expect(html).toContain("border-surface-inverse-border");
    expect(html).toContain("text-surface-inverse-eyebrow");
    expect(html).toContain("Contenido");
  });

  it("renders the aside next to the eyebrow", () => {
    const html = renderToStaticMarkup(
      <ShowcaseCard eyebrow="Resumen" aside={<span>chip</span>}>
        x
      </ShowcaseCard>
    );
    expect(html).toContain("<span>chip</span>");
  });
});
