import "dotenv/config";
import { createApp } from "./app.js";
import { MongoStore } from "./store/mongo-store.js";

const port = Number(process.env.PORT || 3001);
const ownerApiKey = process.env.OWNER_API_KEY;
if (!ownerApiKey || ownerApiKey === "replace-me") {
  throw new Error("Set a strong OWNER_API_KEY in .env before starting the server.");
}
const store = process.env.MONGODB_URI
  ? await MongoStore.connect(process.env.MONGODB_URI, process.env.MONGODB_DB || "licef_ai_harness")
  : null;
if (!store && process.env.NODE_ENV === "production") {
  throw new Error("MONGODB_URI is required in production.");
}
const app = createApp({ store: store ?? undefined, ownerApiKey });
const server = app.listen(port, () => console.log(`LICEF AI Harness listening on :${port}`));
const shutdown = async () => {
  server.close();
  if (store) await store.close();
  process.exit(0);
};
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
