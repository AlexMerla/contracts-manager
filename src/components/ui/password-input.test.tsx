import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { PasswordInput, passwordToggleState } from "@/components/ui/password-input";

describe("passwordToggleState", () => {
  it("hides the value and offers to show it by default", () => {
    expect(passwordToggleState(false)).toEqual({
      inputType: "password",
      label: "Mostrar contraseña",
    });
  });

  it("shows the value and offers to hide it when visible", () => {
    expect(passwordToggleState(true)).toEqual({
      inputType: "text",
      label: "Ocultar contraseña",
    });
  });
});

describe("PasswordInput", () => {
  it("renders a masked input with a labelled, unpressed toggle tied to it", () => {
    const html = renderToStaticMarkup(<PasswordInput id="password" />);
    expect(html).toContain('type="password"');
    expect(html).toContain('aria-label="Mostrar contraseña"');
    expect(html).toContain('aria-pressed="false"');
    expect(html).toContain('aria-controls="password"');
    expect(html).toContain('type="button"');
  });
});
