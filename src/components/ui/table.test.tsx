import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { Table, TableCell, TableFrame, TableHead, TableHeader, TableRow } from "@/components/ui/table";

describe("Table density and header treatment (spec Requirement 4)", () => {
  it("TableHeader has no fill; TableHead has uppercase, tracking, h-10", () => {
    const html = renderToStaticMarkup(
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Folio</TableHead>
          </TableRow>
        </TableHeader>
      </Table>
    );

    const thead = html.match(/<thead[^>]*>/)![0];
    expect(thead).not.toContain("bg-muted");
    expect(html).toContain("uppercase");
    expect(html).toContain("tracking-[0.06em]");
    expect(html).toContain("h-10");
  });

  it("TableCell has px-3 py-3", () => {
    const html = renderToStaticMarkup(
      <Table>
        <tbody>
          <TableRow>
            <TableCell>Contenido</TableCell>
          </TableRow>
        </tbody>
      </Table>
    );

    expect(html).toContain("px-3");
    expect(html).toContain("py-3");
  });
});

describe("TableFrame", () => {
  it("renders the rounded-2xl bordered card frame without shadow or ring", () => {
    const html = renderToStaticMarkup(
      <TableFrame>
        <Table />
      </TableFrame>
    );

    expect(html).toContain('data-slot="table-frame"');
    expect(html).toContain("rounded-2xl");
    expect(html).toContain("border-border");
    expect(html).toContain("bg-card");
    expect(html).toContain("overflow-x-auto");
    expect(html).not.toContain("shadow");
    expect(html).not.toContain("ring-");
  });

  it("merges a custom className", () => {
    const html = renderToStaticMarkup(<TableFrame className="mt-4" />);
    expect(html).toContain("mt-4");
  });
});
