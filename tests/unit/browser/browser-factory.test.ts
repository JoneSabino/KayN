import { describe, expect, it } from "vitest";
import { buildLaunchOptions } from "@/browser/browser-factory.js";

describe("buildLaunchOptions", () => {
  it("merges default chromium args with overrides", () => {
    const opts = buildLaunchOptions({ args: ["--custom-flag"] });
    expect(opts.args?.some((a) => a.includes("AutomationControlled"))).toBe(true);
    expect(opts.args?.includes("--custom-flag")).toBe(true);
  });

  it("allows headless override", () => {
    const opts = buildLaunchOptions({ headless: false });
    expect(opts.headless).toBe(false);
  });
});
