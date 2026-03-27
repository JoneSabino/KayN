import { launchBrowser } from "@/browser/browser-factory.js";
import { createDefaultContext } from "@/browser/context-factory.js";
import { formatResults, scrapeGpuPrices } from "@/scrapers/amazon-gpu.js";
import type { GpuSearchTarget } from "@/scrapers/amazon-gpu.types.js";
import { randomDelay } from "@/utils/wait.js";

const GPU_TARGETS: GpuSearchTarget[] = [
  {
    label: "RTX 5060",
    url: "https://www.amazon.com/s?k=nvidia+5060&s=price-asc-rank",
  },
  {
    label: "RTX 5070",
    url: "https://www.amazon.com/s?k=nvidia+5070&s=price-asc-rank",
  },
  {
    label: "RTX 5090",
    url: "https://www.amazon.com/s?k=nvidia+5090&s=price-asc-rank",
  },
];

async function main(): Promise<void> {
  const browser = await launchBrowser();
  try {
    const context = await createDefaultContext(browser);
    const page = await context.newPage();
    const results = [];
    for (let i = 0; i < GPU_TARGETS.length; i++) {
      if (i > 0) await randomDelay(1000, 2000);
      const target = GPU_TARGETS[i]!;
      results.push(await scrapeGpuPrices(page, target.url, target.label));
    }
    console.log(formatResults(results));
  } finally {
    await browser.close();
  }
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
