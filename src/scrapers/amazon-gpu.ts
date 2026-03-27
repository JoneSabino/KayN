import type { Locator, Page } from "rebrowser-playwright";
import type { GpuSearchResult, ProductResult } from "@/scrapers/amazon-gpu.types.js";

const SEARCH_RESULT_CARD = '.s-result-item[data-component-type="s-search-result"]';
const CARD_EVAL_TIMEOUT_MS = 5000;

const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

function formatUsd(price: number): string {
  return usd.format(price);
}

/** Parses Amazon price spans; returns null if the whole part has no digits (unpurchasable or missing price). */
export function parseAmazonPriceFromParts(whole: string, fraction: string | undefined): number | null {
  const wholeDigits = whole.replace(/\D/g, "");
  if (!wholeDigits) return null;
  const fracDigits = (fraction ?? "").replace(/\D/g, "");
  const cents =
    fracDigits.length === 0 ? "00" : fracDigits.length === 1 ? `${fracDigits}0` : fracDigits.slice(0, 2);
  return Number.parseFloat(`${wholeDigits}.${cents}`);
}

/** Parses screen-reader / offscreen price text such as `$349.99` or `$1,234.56`. */
export function parseAmazonPriceFromCurrencyString(text: string): number | null {
  const normalized = text.replace(/,/g, "").replace(/[^0-9.]/g, "");
  const n = Number.parseFloat(normalized);
  return Number.isFinite(n) && n > 0 ? n : null;
}

export function formatResults(results: GpuSearchResult[]): string {
  const blocks: string[] = [];
  for (const { label, products } of results) {
    const lines: string[] = [`Model: ${label}`];
    products.forEach((p, i) => {
      lines.push(`  ${i + 1}. ${p.title} - ${formatUsd(p.price)}`);
    });
    blocks.push(lines.join("\n"));
  }
  return blocks.join("\n\n");
}

type CardExtract = {
  title: string;
  whole: string;
  fraction: string | undefined;
  offscreenPrice: string | null;
};

/** DOM read in the page context — avoids 30s visibility waits on `innerText()` when markup differs. */
async function extractPurchasableCard(card: Locator): Promise<CardExtract | null> {
  try {
    return await card.evaluate(
      (el) => {
        if (!el.querySelector('button[name="submit.addToCart"]')) return null;

        // Current layout: link wraps h2 (`a > h2 > span`); older: `h2 > a > span`.
        const titleEl =
          el.querySelector<HTMLElement>('[data-cy="title-recipe"] a h2 span') ??
          el.querySelector<HTMLElement>(".s-title-instructions-style a h2 span") ??
          el.querySelector<HTMLElement>(".s-title-instructions-style h2 a span") ??
          el.querySelector<HTMLElement>("h2 a.a-text-normal span") ??
          el.querySelector<HTMLElement>("h2 a span");
        const title = (titleEl?.innerText ?? titleEl?.textContent ?? "").replace(/\s+/g, " ").trim();
        if (!title) return null;

        const priceRecipe = el.querySelector('[data-cy="price-recipe"]');
        const priceRoot =
          priceRecipe?.querySelector(".a-price") ??
          el.querySelector(".a-price.a-color-price") ??
          el.querySelector(".a-price:not(.a-text-price)") ??
          el.querySelector(".a-price");

        const offscreenEl = priceRoot?.querySelector<HTMLElement>(".a-offscreen");
        const offscreenPrice = offscreenEl
          ? (offscreenEl.innerText ?? offscreenEl.textContent ?? "").trim() || null
          : null;

        const wholeEl =
          priceRoot?.querySelector<HTMLElement>(".a-price-whole") ?? el.querySelector<HTMLElement>(".a-price-whole");
        const whole = wholeEl ? (wholeEl.innerText ?? wholeEl.textContent ?? "").trim() : "";
        const fractionEl =
          priceRoot?.querySelector<HTMLElement>(".a-price-fraction") ??
          el.querySelector<HTMLElement>(".a-price-fraction");
        const fraction = fractionEl
          ? (fractionEl.innerText ?? fractionEl.textContent ?? "").trim()
          : undefined;

        if (!offscreenPrice && !whole) return null;

        return { title, whole, fraction, offscreenPrice };
      },
      undefined,
      { timeout: CARD_EVAL_TIMEOUT_MS },
    );
  } catch {
    return null;
  }
}

export async function scrapeGpuPrices(page: Page, url: string, label: string): Promise<GpuSearchResult> {
  await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60_000 });
  await page.waitForSelector(SEARCH_RESULT_CARD, { timeout: 30_000 });

  const cards = page.locator(SEARCH_RESULT_CARD);
  const count = await cards.count();
  const products: ProductResult[] = [];

  for (let i = 0; i < count; i++) {
    if (products.length >= 3) break;
    const raw = await extractPurchasableCard(cards.nth(i));
    if (!raw) continue;

    const price =
      parseAmazonPriceFromParts(raw.whole, raw.fraction) ??
      (raw.offscreenPrice ? parseAmazonPriceFromCurrencyString(raw.offscreenPrice) : null);
    if (price === null) continue;

    products.push({ title: raw.title, price });
  }

  return { label, products };
}
