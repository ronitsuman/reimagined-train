# LICEF AI Harness

Explainable process orchestration foundation for LICEF Health Care / P2sole.

## Local setup

Requires Node.js 20+ and MongoDB (Atlas or local).

```bash
npm install
cp .env.example .env
```

Set a long random `OWNER_API_KEY`. Set `MONGODB_URI` and `MONGODB_DB`. Then:

```bash
npm run check
npm test
npm run dev
```

The server refuses to start with the example owner key. Production mode requires MongoDB. Development can use the in-memory store when no MongoDB URI is set.

## API

- `GET /api/v1/health`
- `GET /api/v1/agents`
- `GET /api/v1/processes`
- `GET /api/v1/processes/:processId`
- `GET /api/v1/processes/:processId/subprocesses`
- `GET /api/v1/processes/:processId/explain`
- `POST /api/v1/processes/:processId/run` body: `{ "input": { "customerId": "...", "items": [] } }`
- `GET /api/v1/executions/:executionId`
- `GET /api/v1/executions/:executionId/timeline`
- `POST /api/v1/executions/:executionId/approval` requires `x-owner-api-key` header; body: `{ "decision": "approved", "actor": "owner", "note": "" }`

## Safety and current limitations

The engine prepares process steps; it does not execute payment, inventory mutations, price changes, bulk messaging or medical-claim publication. Approval is protected by a shared owner API key, suitable only as an initial local-development guard. Before internet exposure, replace it with proper user authentication, hashed credentials, role-based authorization, TLS, rate limits and secret rotation. Action adapters, idempotency, retry orchestration and a UI are not yet implemented.

MongoDB stores execution snapshots and audit events in separate collections. Audit events are append-only at the application layer; database permissions should also deny update/delete for the runtime identity.
