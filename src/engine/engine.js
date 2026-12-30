import { randomUUID } from "node:crypto";
import { agents, actions, processes } from "../registry/catalog.js";
import { evaluateActionPolicy } from "./policy.js";

const now = () => new Date().toISOString();

export class ProcessEngine {
  constructor(store) { this.store = store; }
  listProcesses() { return processes; }
  getProcess(id) { return processes.find((item) => item.id === id) ?? null; }
  listAgents() { return agents; }

  explainProcess(id) {
    const process = this.getProcess(id);
    if (!process) return null;
    return {
      processId: process.id,
      why: process.objective,
      trigger: process.trigger,
      responsibleAgent: agents.find((agent) => agent.id === process.agentId),
      steps: process.subprocesses.map((step, index) => ({
        order: index + 1, subprocessId: step.id, name: step.name, purpose: step.description,
        actions: step.actions.map((actionId) => {
          const action = actions.find((candidate) => candidate.id === actionId);
          return action ? { ...action, policy: evaluateActionPolicy(action, { requireApproval: process.approvalRequired }) } : { id: actionId, registered: false };
        })
      })),
      approvalRequired: process.approvalRequired,
      successCriteria: process.successCriteria
    };
  }

  async runProcess(id, input = {}) {
    const process = this.getProcess(id);
    if (!process) throw Object.assign(new Error("Process not found"), { status: 404, code: "PROCESS_NOT_FOUND" });
    const missing = process.inputSchema.required.filter((key) => input[key] === undefined || input[key] === null || input[key] === "");
    if (missing.length) throw Object.assign(new Error(`Missing required input: ${missing.join(", ")}`), { status: 400, code: "INPUT_VALIDATION_FAILED", details: { missing } });
    const execution = {
      id: randomUUID(), processId: id, status: "awaiting_approval", input,
      startedAt: now(), completedAt: null, steps: [],
      approval: { status: "pending", decidedAt: null, decidedBy: null },
      explanation: "Execution created from validated input. No external side effects have been performed."
    };
    await this.store.saveExecution(execution);
    await this.audit(execution.id, "execution.created", { processId: id, inputKeys: Object.keys(input), status: execution.status });
    for (const subprocess of process.subprocesses) {
      const step = { id: subprocess.id, name: subprocess.name, status: "prepared", actions: subprocess.actions, explanation: subprocess.description };
      execution.steps.push(step);
      await this.audit(execution.id, "subprocess.prepared", { subprocessId: step.id, actions: step.actions });
    }
    await this.store.saveExecution(execution);
    return execution;
  }

  async decide(executionId, decision, actor, note = "") {
    const execution = await this.store.getExecution(executionId);
    if (!execution) throw Object.assign(new Error("Execution not found"), { status: 404, code: "EXECUTION_NOT_FOUND" });
    if (execution.approval.status !== "pending") throw Object.assign(new Error("Execution already has an approval decision"), { status: 409, code: "APPROVAL_ALREADY_DECIDED" });
    if (!["approved", "rejected"].includes(decision)) throw Object.assign(new Error("Decision must be approved or rejected"), { status: 400, code: "INVALID_DECISION" });
    execution.approval = { status: decision, decidedAt: now(), decidedBy: actor, note };
    execution.status = decision === "approved" ? "approved_ready_for_execution" : "rejected";
    execution.completedAt = now();
    execution.explanation = decision === "approved"
      ? "Owner approval recorded. External actions are not executed by this engine; action adapters must be separately implemented and tested."
      : "Owner rejected the prepared execution. No external side effects were performed.";
    await this.store.saveExecution(execution);
    await this.audit(executionId, `approval.${decision}`, { actor, note, status: execution.status });
    return execution;
  }

  async audit(executionId, type, data) {
    return this.store.appendAudit({ id: randomUUID(), executionId, type, timestamp: now(), data });
  }
  getExecution(id) { return this.store.getExecution(id); }
  getTimeline(id) { return this.store.listAudit(id); }
}