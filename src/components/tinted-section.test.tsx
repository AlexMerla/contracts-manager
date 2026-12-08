import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { TintedSection } from "@/components/tinted-section";

describe("TintedSection", () => {
  it("renders the lilac section with an h2 title", () => {
    const html = renderToStaticMarkup(
      <TintedSection title="Próximos eventos">Tiles</TintedSection>
    );
    expect(html).toContain("bg-secondary");
    expect(html).toContain("rounded-2xl");
    expect(html).toMatch(/<h2[^>]*>Próximos eventos<\/h2>/);
    expect(html).toContain("Tiles");
  });

  it("renders eyebrow and action when provided", () => {
    const html = renderToStaticMarkup(
      <TintedSection
        eyebrow="Agenda"
        title="Eventos"
        action={{ label: "Ver calendario", href: "/calendario" }}
      >
        x
      </TintedSection>
    );
    expect(html).toContain("Agenda");
    expect(html).toContain('href="/calendario"');
  });
});
