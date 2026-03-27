import type { Browser } from "rebrowser-playwright";
import { describe, expect, it, vi } from "vitest";
import { createDefaultContext } from "@/browser/context-factory.js";

describe("createDefaultContext", () => {
  it("passes defaults and preserves explicit overrides", async () => {
    const newContext = vi.fn().mockResolvedValue({});
    const browser = { newContext } as unknown as Browser;
    await createDefaultContext(browser, { locale: "fr-FR" });
    expect(newContext).toHaveBeenCalledWith(
      expect.objectContaining({
        locale: "fr-FR",
        ignoreHTTPSErrors: true,
        timezoneId: "America/New_York",
        viewport: expect.objectContaining({
          width: expect.any(Number),
          height: expect.any(Number),
        }),
        userAgent: expect.any(String),
      }),
    );
  });
});
