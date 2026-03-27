import type { ViewportSize } from "rebrowser-playwright";
import type { ViewportBounds } from "@/types/index.js";

/** Desktop-ish viewports; randomization reduces fingerprint consistency across runs. */
export const DEFAULT_VIEWPORT_BOUNDS: ViewportBounds = {
  width: { min: 1280, max: 1920 },
  height: { min: 720, max: 1080 },
};

/** Recent Chrome-on-macOS style UAs; rotate to avoid a single static string. */
export const DEFAULT_USER_AGENTS: readonly string[] = [
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
];

export function pickViewport(
  bounds: ViewportBounds = DEFAULT_VIEWPORT_BOUNDS,
  random: () => number = Math.random,
): ViewportSize {
  const w = bounds.width.min + Math.floor(random() * (bounds.width.max - bounds.width.min + 1));
  const h = bounds.height.min + Math.floor(random() * (bounds.height.max - bounds.height.min + 1));
  return { width: w, height: h };
}

export function pickUserAgent(
  list: readonly string[] = DEFAULT_USER_AGENTS,
  random: () => number = Math.random,
): string {
  const i = Math.floor(random() * list.length);
  return list[i] ?? list[0]!;
}
