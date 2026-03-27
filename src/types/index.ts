import type { ViewportSize } from "rebrowser-playwright";

export type ViewportBounds = {
  width: { min: number; max: number };
  height: { min: number; max: number };
};

export type BrowserEnv = {
  headless: boolean;
  slowMoMs: number;
  baseUrl: string;
};

export type ViewportPick = ViewportSize;
