import { env } from "@/config/env.js";

console.log(
  JSON.stringify({
    name: "KayN",
    status: "ready",
    baseUrl: env.baseUrl || null,
  }),
);
