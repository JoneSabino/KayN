import { describe, expect, it } from "vitest";
import {
  formatResults,
  parseAmazonPriceFromCurrencyString,
  parseAmazonPriceFromParts,
} from "@/scrapers/amazon-gpu.js";
import type { GpuSearchResult } from "@/scrapers/amazon-gpu.types.js";

describe("parseAmazonPriceFromParts", () => {
  it("combines whole and fraction", () => {
    expect(parseAmazonPriceFromParts("349", "99")).toBe(349.99);
  });

  it("strips commas from whole", () => {
    expect(parseAmazonPriceFromParts("1,999", "99")).toBe(1999.99);
  });

  it("uses zero cents when fraction is missing", () => {
    expect(parseAmazonPriceFromParts("349", undefined)).toBe(349);
  });

  it("returns null when whole has no digits", () => {
    expect(parseAmazonPriceFromParts("", "99")).toBeNull();
    expect(parseAmazonPriceFromParts("   ", "00")).toBeNull();
  });
});

describe("parseAmazonPriceFromCurrencyString", () => {
  it("parses offscreen-style prices", () => {
    expect(parseAmazonPriceFromCurrencyString("$349.99")).toBe(349.99);
    expect(parseAmazonPriceFromCurrencyString("$1,234.56")).toBe(1234.56);
  });

  it("returns null for empty or invalid input", () => {
    expect(parseAmazonPriceFromCurrencyString("")).toBeNull();
    expect(parseAmazonPriceFromCurrencyString("free")).toBeNull();
  });
});

describe("formatResults", () => {
  it("formats empty list as empty string", () => {
    expect(formatResults([])).toBe("");
  });

  it("formats a model with no products", () => {
    const results: GpuSearchResult[] = [{ label: "RTX 5060", products: [] }];
    expect(formatResults(results)).toBe("Model: RTX 5060");
  });

  it("formats up to three products with USD formatting", () => {
    const results: GpuSearchResult[] = [
      {
        label: "RTX 5060",
        products: [
          { title: "GPU A", price: 349.99 },
          { title: "GPU B", price: 359 },
          { title: "GPU C", price: 1999.99 },
        ],
      },
    ];
    expect(formatResults(results)).toBe(
      [
        "Model: RTX 5060",
        "  1. GPU A - $349.99",
        "  2. GPU B - $359.00",
        "  3. GPU C - $1,999.99",
      ].join("\n"),
    );
  });

  it("separates multiple models with a blank line", () => {
    const results: GpuSearchResult[] = [
      { label: "RTX 5060", products: [{ title: "A", price: 100 }] },
      { label: "RTX 5070", products: [{ title: "B", price: 200 }] },
    ];
    expect(formatResults(results)).toBe(
      ["Model: RTX 5060", "  1. A - $100.00", "", "Model: RTX 5070", "  1. B - $200.00"].join("\n"),
    );
  });
});
