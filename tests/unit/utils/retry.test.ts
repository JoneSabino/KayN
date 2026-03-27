import { describe, expect, it } from "vitest";
import { retryWithBackoff } from "@/utils/retry.js";

describe("retryWithBackoff", () => {
  it("returns result on first success", async () => {
    const fn = async () => 42;
    await expect(retryWithBackoff(fn, { maxAttempts: 3, baseMs: 5 })).resolves.toBe(42);
  });

  it("retries on failure then succeeds", async () => {
    let calls = 0;
    const fn = async () => {
      calls += 1;
      if (calls < 2) throw new Error("transient");
      return "ok";
    };
    await expect(retryWithBackoff(fn, { maxAttempts: 3, baseMs: 5 })).resolves.toBe("ok");
    expect(calls).toBe(2);
  });

  it("stops when not retryable", async () => {
    const err = new Error("fatal");
    const fn = async () => {
      throw err;
    };
    await expect(
      retryWithBackoff(fn, {
        maxAttempts: 3,
        baseMs: 5,
        isRetryable: () => false,
      }),
    ).rejects.toBe(err);
  });
});
