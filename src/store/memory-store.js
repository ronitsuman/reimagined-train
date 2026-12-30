export class MemoryStore {
  constructor() {
    this.executions = new Map();
    this.auditEvents = [];
  }

  saveExecution(execution) {
    this.executions.set(execution.id, structuredClone(execution));
    return execution;
  }

  getExecution(id) {
    const value = this.executions.get(id);
    return value ? structuredClone(value) : null;
  }

  appendAudit(event) {
    this.auditEvents.push(structuredClone(event));
    return event;
  }

  listAudit(executionId) {
    return this.auditEvents.filter((event) => event.executionId === executionId).map((event) => structuredClone(event));
  }
}
