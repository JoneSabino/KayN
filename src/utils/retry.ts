import { sleep } from "@/utils/wait.js";

export type RetryOptions = {
  maxAttempts: number;
  baseMs: number;
  maxMs?: number;
  isRetryable?: (error: unknown) => boolean;
};

export async function retryWithBackoff<T>(fn: () => Promise<T>, options: RetryOptions): Promise<T> {
  const { maxAttempts, baseMs, maxMs = 30_000, isRetryable = () => true } = options;
  let attempt = 0;
  let lastError: unknown;
  while (attempt < maxAttempts) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      attempt += 1;
      if (attempt >= maxAttempts || !isRetryable(error)) {
        throw error;
      }
      const delay = Math.min(maxMs, baseMs * 2 ** (attempt - 1));
      await sleep(delay);
    }
  }
  throw lastError;
}
