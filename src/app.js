import express from "express";
import cors from "cors";
import { MemoryStore } from "./store/memory-store.js";
import { ProcessEngine } from "./engine/engine.js";
import { createApi } from "./routes/api.js";

export function createApp({ store = new MemoryStore(), ownerApiKey = process.env.OWNER_API_KEY } = {}) {
  const app = express();
  const engine = new ProcessEngine(store);
  app.disable("x-powered-by");
  app.use(cors());
  app.use(express.json({ limit: "256kb" }));
  const requireOwner = (req, res, next) => {
    if (!ownerApiKey || req.get("x-owner-api-key") !== ownerApiKey) {
      return res.status(401).json({ error: { code: "OWNER_AUTH_REQUIRED", message: "Valid owner credentials are required." } });
    }
    return next();
  };
  app.use("/api/v1", createApi(engine, { requireOwner }));
  app.use((error, _req, res, _next) => {
    res.status(error.status ?? 500).json({ error: { code: error.code ?? "INTERNAL_ERROR", message: error.message ?? "Unexpected error", ...(error.details ? { details: error.details } : {}) } });
  });
  return app;
}