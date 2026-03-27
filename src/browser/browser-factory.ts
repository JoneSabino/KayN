import { chromium as rebrowserChromium } from "rebrowser-playwright";
import { addExtra } from "playwright-extra";
import StealthPlugin from "puppeteer-extra-plugin-stealth";
import type { Browser, LaunchOptions } from "rebrowser-playwright";
import { env } from "@/config/env.js";

const stealthChromium = addExtra(rebrowserChromium);
stealthChromium.use(StealthPlugin());

/** Launch args that reduce common automation signals; rebrowser patches handle deeper leaks. */
const DEFAULT_CHROMIUM_ARGS: readonly string[] = [
  "--disable-blink-features=AutomationControlled",
  "--disable-features=IsolateOrigins,site-per-process",
];

export function buildLaunchOptions(overrides: Partial<LaunchOptions> = {}): LaunchOptions {
  const mergedArgs = [...DEFAULT_CHROMIUM_ARGS, ...(overrides.args ?? [])];
  return {
    headless: env.headless,
    slowMo: env.slowMoMs,
    ...overrides,
    args: mergedArgs,
  };
}

export async function launchBrowser(overrides: Partial<LaunchOptions> = {}): Promise<Browser> {
  const browser = await stealthChromium.launch(buildLaunchOptions(overrides));
  // playwright-extra types resolve against a different playwright-core copy than rebrowser.
  return browser as Browser;
}

export { stealthChromium };
