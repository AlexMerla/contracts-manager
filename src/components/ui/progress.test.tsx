import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { Progress, resolveAutoTone } from "@/components/ui/progress";

describe("resolveAutoTone light surface", () => {
  it("null value or max<=0 resolves accent", () => {
    expect(resolveAutoTone(null, 100)).toBe("accent");
    expect(resolveAutoTone(50, 0)).toBe("accent");
  });

  it("values under 100% resolve accent", () => {
    expect(resolveAutoTone(0, 100)).toBe("accent");
    expect(resolveAutoTone(99, 100)).toBe("accent");
  });

  it("values at or over 100% resolve success", () => {
    expect(resolveAutoTone(100, 100)).toBe("success");
    expect(resolveAutoTone(150, 100)).toBe("success");
  });
});

describe("resolveAutoTone dark surface", () => {
  it("values under 50% resolve soft", () => {
    expect(resolveAutoTone(null, 100, "dark")).toBe("soft");
    expect(resolveAutoTone(49, 100, "dark")).toBe("soft");
  });

  it("values at or over 50% resolve highlight", () => {
    expect(resolveAutoTone(50, 100, "dark")).toBe("highlight");
    expect(resolveAutoTone(100, 100, "dark")).toBe("highlight");
  });
});

describe("Progress rendering (spec Requirement 8's SSR scenario)", () => {
  it("renders width from value/max plus role=progressbar and aria-valuenow (Base UI defaults)", () => {
    const html = renderToStaticMarkup(<Progress value={40} max={100} />);
    expect(html).toContain("width:40%");
    expect(html).toContain('role="progressbar"');
    expect(html).toContain('aria-valuenow="40"');
  });

  it("paints the dark track and tone classes on the dark surface", () => {
    const html = renderToStaticMarkup(<Progress value={80} tone="auto" surface="dark" />);
    expect(html).toContain("bg-surface-inverse-track");
    expect(html).toContain("bg-highlight");
  });

  it("paints the lilac track and violet fill on the light surface", () => {
    const html = renderToStaticMarkup(<Progress value={40} tone="auto" />);
    expect(html).toContain("bg-secondary");
    expect(html).toContain("bg-primary");
  });
});
