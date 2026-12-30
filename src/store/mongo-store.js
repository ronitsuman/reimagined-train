import { MongoClient } from "mongodb";

export class MongoStore {
  constructor(client, db) {
    this.client = client;
    this.executions = db.collection("process_executions");
    this.auditEvents = db.collection("process_audit_events");
  }

  static async connect(uri, databaseName) {
    const client = new MongoClient(uri, { serverSelectionTimeoutMS: 10000 });
    await client.connect();
    const db = client.db(databaseName);
    await db.collection("process_executions").createIndex({ id: 1 }, { unique: true });
    await db.collection("process_audit_events").createIndex({ executionId: 1, timestamp: 1 });
    await db.collection("process_audit_events").createIndex({ id: 1 }, { unique: true });
    return new MongoStore(client, db);
  }

  async saveExecution(execution) {
    await this.executions.replaceOne({ id: execution.id }, execution, { upsert: true });
    return execution;
  }

  async getExecution(id) {
    return this.executions.findOne({ id }, { projection: { _id: 0 } });
  }

  async appendAudit(event) {
    await this.auditEvents.insertOne(event);
    return event;
  }

  async listAudit(executionId) {
    return this.auditEvents.find({ executionId }, { projection: { _id: 0 } }).sort({ timestamp: 1, _id: 1 }).toArray();
  }

  async close() { await this.client.close(); }
}
