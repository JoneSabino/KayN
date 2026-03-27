import { describe, expect, it } from "vitest";
import {
  DEFAULT_USER_AGENTS,
  DEFAULT_VIEWPORT_BOUNDS,
  pickUserAgent,
  pickViewport,
} from "@/config/browser.config.js";

describe("pickViewport", () => {
  it("returns sizes within bounds for deterministic random", () => {
    const viewport = pickViewport(DEFAULT_VIEWPORT_BOUNDS, () => 0);
    expect(viewport.width).toBe(DEFAULT_VIEWPORT_BOUNDS.width.min);
    expect(viewport.height).toBe(DEFAULT_VIEWPORT_BOUNDS.height.min);
  });

  it("returns max edge when random approaches 1", () => {
    const viewport = pickViewport(DEFAULT_VIEWPORT_BOUNDS, () => 0.999_999);
    expect(viewport.width).toBe(DEFAULT_VIEWPORT_BOUNDS.width.max);
    expect(viewport.height).toBe(DEFAULT_VIEWPORT_BOUNDS.height.max);
  });
});

describe("pickUserAgent", () => {
  it("returns first agent when random is 0", () => {
    expect(pickUserAgent(DEFAULT_USER_AGENTS, () => 0)).toBe(DEFAULT_USER_AGENTS[0]);
  });
});
