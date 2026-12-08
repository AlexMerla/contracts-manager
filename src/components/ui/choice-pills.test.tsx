import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { ChoicePills } from "@/components/ui/choice-pills";

const OPTIONS = [
  { value: "wedding", label: "Boda" },
  { value: "xv", label: "XV años" },
] as const;

describe("ChoicePills", () => {
  it("renders a radiogroup of radios with the labels", () => {
    const html = renderToStaticMarkup(
      <ChoicePills value="" onValueChange={() => {}} options={OPTIONS} aria-label="Tipo de evento" />
    );
    expect(html).toContain('role="radiogroup"');
    expect(html.match(/role="radio"/g)).toHaveLength(2);
    expect(html).toContain("Boda");
    expect(html).toContain("XV años");
    expect(html).toContain('aria-label="Tipo de evento"');
  });

  it("marks only the selected pill aria-checked", () => {
    const html = renderToStaticMarkup(
      <ChoicePills value="xv" onValueChange={() => {}} options={OPTIONS} aria-label="Tipo" />
    );
    expect(html.match(/aria-checked="true"/g)).toHaveLength(1);
    expect(html.match(/aria-checked="false"/g)).toHaveLength(1);
  });

  it("flags the group invalid and uses destructive borders", () => {
    const html = renderToStaticMarkup(
      <ChoicePills value="" onValueChange={() => {}} options={OPTIONS} invalid aria-label="Tipo" />
    );
    expect(html).toContain('aria-invalid="true"');
    expect(html).toContain("border-destructive");
  });
});
