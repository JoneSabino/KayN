type Level = "debug" | "info" | "warn" | "error";

const levelOrder: Record<Level, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
};

export function createLogger(scope: string, minLevel: Level = "info") {
  function log(level: Level, message: string, meta?: Record<string, unknown>) {
    if (levelOrder[level] < levelOrder[minLevel]) return;
    const line = { ts: new Date().toISOString(), scope, level, message, ...meta };
    console.log(JSON.stringify(line));
  }

  return {
    debug: (message: string, meta?: Record<string, unknown>) => log("debug", message, meta),
    info: (message: string, meta?: Record<string, unknown>) => log("info", message, meta),
    warn: (message: string, meta?: Record<string, unknown>) => log("warn", message, meta),
    error: (message: string, meta?: Record<string, unknown>) => log("error", message, meta),
  };
}
