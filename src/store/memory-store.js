export class MemoryStore {
  constructor() {
    this.executions = new Map();
    this.auditEvents = [];
  }
  async saveExecution(execution) {
    this.executions.set(execution.id, structuredClone(execution));
    return execution;
  }
  async getExecution(id) {
    const value = this.executions.get(id);
    return value ? structuredClone(value) : null;
  }
  async appendAudit(event) {
    this.auditEvents.push(structuredClone(event));
    return event;
  }
  async listAudit(executionId) {
    return this.auditEvents.filter((event) => event.executionId === executionId).map((event) => structuredClone(event));
  }
}