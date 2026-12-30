import express from "express";
import cors from "cors";
import { MemoryStore } from "./store/memory-store.js";
import { ProcessEngine } from "./engine/engine.js";
import { createApi } from "./routes/api.js";

export function createApp({ store = new MemoryStore() } = {}) {
  const app = express();
  const engine = new ProcessEngine(store);
  app.use(cors());
  app.use(express.json({ limit: "1mb" }));
  app.use("/api/v1", createApi(engine));
  app.use((error, _req, res, _next) => {
    res.status(error.status ?? 500).json({ error: { code: error.code ?? "INTERNAL_ERROR", message: error.message ?? "Unexpected error", ...(error.details ? { details: error.details } : {}) } });
  });
  return app;
}
