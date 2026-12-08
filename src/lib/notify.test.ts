import { beforeEach, describe, expect, it, vi } from "vitest";

import { toast } from "sonner";

import { notify } from "@/lib/notify";

vi.mock("sonner", () => ({
  toast: { success: vi.fn(), error: vi.fn() },
}));

describe("notify", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("success auto-dismisses after 4000ms and forwards the description", () => {
    notify.success("Cambios guardados.", { description: "Detalle" });
    expect(toast.success).toHaveBeenCalledWith("Cambios guardados.", {
      description: "Detalle",
      duration: 4000,
    });
  });

  it("error is persistent with a close button", () => {
    notify.error("No se pudo enviar.");
    expect(toast.error).toHaveBeenCalledWith("No se pudo enviar.", {
      duration: Infinity,
      closeButton: true,
    });
  });
});
