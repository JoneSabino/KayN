import "dotenv/config";

function readBool(value: string | undefined, defaultValue: boolean): boolean {
  if (value === undefined) return defaultValue;
  return value === "true" || value === "1" || value === "yes";
}

/** Runtime config from environment (automation targets, browser behavior). */
export const env = {
  nodeEnv: process.env.NODE_ENV ?? "development",
  headless: readBool(process.env.HEADLESS, true),
  slowMoMs: Math.max(0, Number(process.env.SLOW_MO_MS ?? 0)),
  baseUrl: process.env.BASE_URL?.replace(/\/$/, "") ?? "",
} as const;
