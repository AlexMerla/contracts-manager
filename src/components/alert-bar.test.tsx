import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { AlertBar } from "@/components/alert-bar";

describe("AlertBar", () => {
  it('is a role="status" chartreuse bar', () => {
    const html = renderToStaticMarkup(<AlertBar>2 contratos con saldo</AlertBar>);
    expect(html).toContain('role="status"');
    expect(html).toContain("bg-highlight");
    expect(html).toContain("2 contratos con saldo");
  });

  it("renders the action link only when given", () => {
    const without = renderToStaticMarkup(<AlertBar>x</AlertBar>);
    expect(without).not.toContain("<a");
    const withAction = renderToStaticMarkup(
      <AlertBar action={{ label: "Ver contratos →", href: "/contratos" }}>x</AlertBar>
    );
    expect(withAction).toContain('href="/contratos"');
    expect(withAction).toContain("Ver contratos →");
  });
});
