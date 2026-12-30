import { Router } from "express";
import { z } from "zod";

const runSchema = z.object({ input: z.record(z.unknown()) });
const decisionSchema = z.object({ decision: z.enum(["approved", "rejected"]), actor: z.string().min(1), note: z.string().optional().default("") });

export function createApi(engine) {
  const router = Router();
  router.get("/health", (_req, res) => res.json({ status: "ok", service: "licef-ai-harness" }));
  router.get("/agents", (_req, res) => res.json({ data: engine.listAgents() }));
  router.get("/processes", (_req, res) => res.json({ data: engine.listProcesses() }));
  router.get("/processes/:processId", (req, res, next) => {
    const process = engine.getProcess(req.params.processId);
    return process ? res.json({ data: process }) : next(Object.assign(new Error("Process not found"), { status: 404, code: "PROCESS_NOT_FOUND" }));
  });
  router.get("/processes/:processId/explain", (req, res, next) => {
    const explanation = engine.explainProcess(req.params.processId);
    return explanation ? res.json({ data: explanation }) : next(Object.assign(new Error("Process not found"), { status: 404, code: "PROCESS_NOT_FOUND" }));
  });
  router.get("/processes/:processId/subprocesses", (req, res, next) => {
    const process = engine.getProcess(req.params.processId);
    return process ? res.json({ data: process.subprocesses }) : next(Object.assign(new Error("Process not found"), { status: 404, code: "PROCESS_NOT_FOUND" }));
  });
  router.post("/processes/:processId/run", (req, res, next) => {
    const parsed = runSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: { code: "INVALID_BODY", message: "Expected { input: object }", details: parsed.error.flatten() } });
    try { return res.status(202).json({ data: engine.runProcess(req.params.processId, parsed.data.input) }); } catch (error) { return next(error); }
  });
  router.get("/executions/:executionId", (req, res, next) => {
    const execution = engine.getExecution(req.params.executionId);
    return execution ? res.json({ data: execution }) : next(Object.assign(new Error("Execution not found"), { status: 404, code: "EXECUTION_NOT_FOUND" }));
  });
  router.get("/executions/:executionId/timeline", (req, res) => res.json({ data: engine.getTimeline(req.params.executionId) }));
  router.post("/executions/:executionId/approval", (req, res, next) => {
    const parsed = decisionSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: { code: "INVALID_BODY", details: parsed.error.flatten() } });
    try { return res.json({ data: engine.decide(req.params.executionId, parsed.data.decision, parsed.data.actor, parsed.data.note) }); } catch (error) { return next(error); }
  });
  return router;
}
