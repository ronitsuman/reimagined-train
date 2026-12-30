import express from "express";
import cors from "cors";
import { timingSafeEqual } from "node:crypto";
import { fileURLToPath } from "node:url";
import { MemoryStore } from "./store/memory-store.js";
import { ProcessEngine } from "./engine/engine.js";
import { createApi } from "./routes/api.js";

export function createApp({ store = new MemoryStore(), ownerApiKey = process.env.OWNER_API_KEY } = {}) {
  const app = express();
  const engine = new ProcessEngine(store);
  app.disable("x-powered-by");
  app.use(cors());
  app.use(express.json({ limit: "256kb" }));

  // Serve the first-party operations console from /public.
  app.use(express.static(fileURLToPath(new URL("../public", import.meta.url))));

  const requireOwner = (req, res, next) => {
    const supplied = Buffer.from(req.get("x-owner-api-key") ?? "");
    const expected = Buffer.from(ownerApiKey ?? "");
    const valid = expected.length > 0 && supplied.length === expected.length && timingSafeEqual(supplied, expected);
    if (!valid) return res.status(401).json({ error: { code: "OWNER_AUTH_REQUIRED", message: "Valid owner credentials are required." } });
    req.ownerId = "owner";
    return next();
  };
  app.use("/api/v1", createApi(engine, { requireOwner }));
  app.use((error, _req, res, _next) => {
    res.status(error.status ?? 500).json({ error: { code: error.code ?? "INTERNAL_ERROR", message: error.message ?? "Unexpected error", ...(error.details ? { details: error.details } : {}) } });
  });
  return app;
}
