import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { AvatarTile } from "@/components/avatar-tile";
import { avatarToneFor } from "@/lib/avatar-tone";

describe("AvatarTile", () => {
  it("is aria-hidden and shows the initials", () => {
    const html = renderToStaticMarkup(<AvatarTile name="Ana López" />);
    expect(html).toContain('aria-hidden="true"');
    expect(html).toContain(">AL<");
  });

  it("uses the deterministic avatar tone class", () => {
    const html = renderToStaticMarkup(<AvatarTile name="Ana López" />);
    expect(html).toContain(`bg-avatar-${avatarToneFor("Ana López")}`);
    expect(html).toContain("text-white");
  });

  it("maps sizes to 32/34/36px", () => {
    expect(renderToStaticMarkup(<AvatarTile name="A" size="sm" />)).toContain("size-8");
    expect(renderToStaticMarkup(<AvatarTile name="A" size="md" />)).toContain("size-[34px]");
    expect(renderToStaticMarkup(<AvatarTile name="A" size="lg" />)).toContain("size-9");
  });
});
