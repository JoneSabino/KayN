import { afterEach, describe, expect, it, vi } from "vitest";
import { createLogger } from "@/utils/logger.js";

describe("createLogger", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("emits JSON lines at or above min level", () => {
    const spy = vi.spyOn(console, "log").mockImplementation(() => {});
    const log = createLogger("test", "warn");
    log.info("ignored");
    log.warn("shown", { x: 1 });
    expect(spy).toHaveBeenCalledTimes(1);
    const payload = JSON.parse(spy.mock.calls[0]![0] as string) as {
      level: string;
      message: string;
    };
    expect(payload.level).toBe("warn");
    expect(payload.message).toBe("shown");
  });
});
