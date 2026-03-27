import { describe, expect, it, vi } from "vitest";
import { sleep, waitUntil } from "@/utils/wait.js";

describe("sleep", () => {
  it("resolves after delay", async () => {
    vi.useFakeTimers();
    const p = sleep(1000);
    await vi.advanceTimersByTimeAsync(1000);
    await expect(p).resolves.toBeUndefined();
    vi.useRealTimers();
  });
});

describe("waitUntil", () => {
  it("resolves when predicate becomes true", async () => {
    let flag = false;
    const t = setTimeout(() => {
      flag = true;
    }, 15);
    await waitUntil(() => flag, { timeoutMs: 2000, intervalMs: 5 });
    clearTimeout(t);
  });

  it("throws on timeout", async () => {
    await expect(waitUntil(() => false, { timeoutMs: 30, intervalMs: 10 })).rejects.toThrow(
      /timed out/,
    );
  });
});
