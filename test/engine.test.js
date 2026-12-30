import test from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import { createApp } from "../src/app.js";

test("lists registered processes and explainable steps", async () => {
  const app = createApp();
  const response = await request(app).get("/api/v1/processes/sales-order-intake/explain");
  assert.equal(response.status, 200);
  assert.equal(response.body.data.steps.length, 3);
  assert.equal(response.body.data.approvalRequired, true);
});

test("rejects a run with missing required input", async () => {
  const app = createApp();
  const response = await request(app).post("/api/v1/processes/sales-order-intake/run").send({ input: { customerId: "c-1" } });
  assert.equal(response.status, 400);
  assert.equal(response.body.error.code, "INPUT_VALIDATION_FAILED");
});

test("creates a prepared execution and records an audit timeline", async () => {
  const app = createApp();
  const started = await request(app).post("/api/v1/processes/sales-order-intake/run").send({ input: { customerId: "c-1", items: [{ sku: "oil-30ml", quantity: 1 }] } });
  assert.equal(started.status, 202);
  assert.equal(started.body.data.status, "awaiting_approval");
  const id = started.body.data.id;
  const timeline = await request(app).get(`/api/v1/executions/${id}/timeline`);
  assert.equal(timeline.status, 200);
  assert.equal(timeline.body.data.length, 4);
});

test("records owner approval without performing external side effects", async () => {
  const app = createApp();
  const started = await request(app).post("/api/v1/processes/sales-order-intake/run").send({ input: { customerId: "c-1", items: [{ sku: "oil-30ml", quantity: 1 }] } });
  const id = started.body.data.id;
  const decided = await request(app).post(`/api/v1/executions/${id}/approval`).send({ decision: "approved", actor: "owner" });
  assert.equal(decided.status, 200);
  assert.equal(decided.body.data.status, "approved_ready_for_execution");
  assert.match(decided.body.data.explanation, /does not execute external actions/);
});
