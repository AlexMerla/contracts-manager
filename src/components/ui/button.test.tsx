import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { Button } from "@/components/ui/button";

describe("Button size regression guard (spec Requirement 5)", () => {
  it("bare Button with no size prop matches size: default exactly (h-10, no h-10.5 leak)", () => {
    const html = renderToStaticMarkup(<Button>Guardar</Button>);
    expect(html).toContain("h-10");
    expect(html).not.toContain("h-10.5");
  });

  it('size="lg" renders the h-10.5 class', () => {
    const html = renderToStaticMarkup(<Button size="lg">Nuevo</Button>);
    expect(html).toContain("h-10.5");
  });
});

describe("Button variants", () => {
  it("outline renders the violet 1.5px border", () => {
    const html = renderToStaticMarkup(<Button variant="outline">Ver</Button>);
    expect(html).toContain("border-primary");
    expect(html).toContain("text-primary");
  });

  it("bare Button renders the violet default variant", () => {
    const html = renderToStaticMarkup(<Button>Guardar</Button>);
    expect(html).toContain("bg-primary");
    expect(html).toContain("hover:bg-primary-hover");
  });

  it("Button ignores the removed brand variant", () => {
    const html = renderToStaticMarkup(
      <Button variant={"brand" as never}>Guardar</Button>
    );
    expect(html).not.toContain("bg-primary");
  });
});
