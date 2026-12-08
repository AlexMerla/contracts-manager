import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { Stepper } from "@/components/ui/stepper";

const STEPS = [
  { id: 1, label: "Cliente" },
  { id: 2, label: "Evento" },
  { id: 3, label: "Confirmar" },
];

describe("Stepper pills", () => {
  it("marks done, current and pending steps with data-state", () => {
    const html = renderToStaticMarkup(<Stepper steps={STEPS} currentId={2} />);
    expect(html).toContain('data-state="complete"');
    expect(html).toContain('data-state="current"');
    expect(html).toContain('data-state="upcoming"');
  });

  it("sets aria-current=step only on the current pill", () => {
    const html = renderToStaticMarkup(<Stepper steps={STEPS} currentId={2} />);
    expect(html.match(/aria-current="step"/g)).toHaveLength(1);
  });

  it("renders a Check icon for done steps and the number otherwise", () => {
    const html = renderToStaticMarkup(<Stepper steps={STEPS} currentId={2} />);
    expect(html.match(/<svg/g)).toHaveLength(1);
    expect(html).toContain(">2<");
    expect(html).toContain(">3<");
  });

  it("uses the pill tones for current and done", () => {
    const html = renderToStaticMarkup(<Stepper steps={STEPS} currentId={2} />);
    expect(html).toContain("bg-foreground");
    expect(html).toContain("bg-highlight");
    expect(html).toContain("bg-secondary");
  });
});
