import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { PageHero } from "@/components/page-hero";

describe("PageHero", () => {
  it("renders the title as the h1", () => {
    const html = renderToStaticMarkup(<PageHero title="Contratos" />);
    expect(html).toMatch(/<h1[^>]*>Contratos<\/h1>/);
    expect(html).toContain("text-[40px]");
  });

  it("uses the larger h1 for size lg", () => {
    const html = renderToStaticMarkup(<PageHero title="Hola" size="lg" />);
    expect(html).toContain("text-[44px]");
  });

  it("renders the back link with its href and label", () => {
    const html = renderToStaticMarkup(
      <PageHero title="Detalle" back={{ href: "/contratos", label: "Contratos" }} />
    );
    expect(html).toContain('href="/contratos"');
    expect(html).toContain("Contratos");
    expect(html).toContain("text-primary-ink");
  });

  it("renders the eyebrow with a mono folio untouched", () => {
    const html = renderToStaticMarkup(
      <PageHero
        title="Ana"
        eyebrow={
          <>
            Contrato <span className="font-mono tracking-normal">03241</span>
          </>
        }
      />
    );
    expect(html).toContain("uppercase");
    expect(html).toContain("font-mono");
    expect(html).toContain("03241");
  });

  it("renders description, meta and actions when provided", () => {
    const html = renderToStaticMarkup(
      <PageHero title="T" description="Lede" meta={<i>meta</i>} actions={<b>accion</b>} />
    );
    expect(html).toContain("Lede");
    expect(html).toContain("<i>meta</i>");
    expect(html).toContain("<b>accion</b>");
  });
});
