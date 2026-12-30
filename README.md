# LICEF AI Harness

An explainable process-orchestration foundation for LICEF Health Care / P2sole business workflows.

## Current scope

- Process, subprocess, agent and action registries.
- Process explanation endpoint showing purpose, responsible agent, steps, action risk and approval policy.
- Execution preparation with required-input validation.
- Explicit owner approval/rejection endpoint.
- Append-only in-process audit timeline.
- Safety boundary: no payments, stock mutations, price changes, bulk messaging or medical-claim publishing.

## Run locally

```bash
npm install
cp .env.example .env
npm run dev
```

API base: `http://localhost:3001/api/v1`

## API

- `GET /health`
- `GET /agents`
- `GET /processes`
- `GET /processes/:processId`
- `GET /processes/:processId/subprocesses`
- `GET /processes/:processId/explain`
- `POST /processes/:processId/run` body: `{ "input": { "customerId": "...", "items": [] } }`
- `GET /executions/:executionId`
- `GET /executions/:executionId/timeline`
- `POST /executions/:executionId/approval` body: `{ "decision": "approved", "actor": "owner", "note": "" }`

## Important limitations

This is the first executable foundation, not a production-ready autonomous business operator. The current store is in-memory: executions and audit events disappear on restart. The engine prepares subprocesses but does not yet call external business actions. Approval endpoint is not authenticated yet and must not be exposed publicly. Before production, add MongoDB persistence, owner authentication/authorization, idempotency, action adapters, retries, durable audit storage, rate limiting, secrets management and integration tests against a sandbox.

## Architecture

`HTTP routes -> ProcessEngine -> Registries + Policy -> Store`

Every prepared step and approval decision emits an audit event. Explanations are assembled from registered process definitions, policy decisions and stored execution records rather than generated after-the-fact narratives.
