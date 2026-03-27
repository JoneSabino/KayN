import type { Browser, BrowserContext, BrowserContextOptions } from "rebrowser-playwright";
import { pickUserAgent, pickViewport } from "@/config/browser.config.js";

export async function createDefaultContext(
  browser: Browser,
  overrides: BrowserContextOptions = {},
): Promise<BrowserContext> {
  const viewport = overrides.viewport ?? pickViewport();
  const userAgent = overrides.userAgent ?? pickUserAgent();
  return browser.newContext({
    locale: "en-US",
    timezoneId: "America/New_York",
    ignoreHTTPSErrors: true,
    ...overrides,
    viewport,
    userAgent,
  });
}
