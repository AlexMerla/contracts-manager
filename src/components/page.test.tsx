import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { Page } from "@/components/page";

describe("Page", () => {
  it("renders the 1280px container and merges className", () => {
    const html = renderToStaticMarkup(<Page className="extra">Contenido</Page>);
    expect(html).toContain("max-w-[1280px]");
    expect(html).toContain("md:px-10");
    expect(html).toContain("extra");
    expect(html).toContain("Contenido");
  });
});
