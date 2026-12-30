# LICEF AI Harness

Explainable process orchestration foundation for LICEF Health Care / P2sole.

## Local setup

Requires Node.js 20+ and MongoDB (Atlas or local).

```bash
npm install
cp .env.example .env
```

Set a strong random `OWNER_API_KEY`. Set `MONGODB_URI` and `MONGODB_DB` if using Atlas. Then:

```bash
npm run check
npm test
npm run dev
```

The React + Vite frontend runs at `http://localhost:5173/` and proxies API requests to Express on port `3001`. Open the Vite URL during development. For a production-style local run, use `npm run build` followed by `npm start`, then open `http://localhost:3001/`.

The server refuses to start with the example owner key. Production mode requires MongoDB. Development can use the in-memory store when no MongoDB URI is set.

## Frontend

- React 18 + Vite + Tailwind CSS
- Framer Motion transitions and Lucide icons
- Views: Home, Processes, AI Team and Voice Assistant
- Responsive navigation, larger controls, readable typography and high-contrast status feedback
- Browser speech recognition for short spoken navigation and customer-ID dictation
- Speech synthesis for spoken status announcements

Voice support depends on browser/device support and microphone permission. This is browser-native voice input/output, not yet a realtime conversational AI agent. Spoken requests are not allowed to autonomously execute business actions; users review and confirm workflows on screen.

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
- `POST /api/v1/executions/:executionId/approval` requires `x-owner-api-key` header; body: `{ "decision": "approved", "note": "" }`

## Safety and current limitations

The engine prepares process steps; it does not execute payment, inventory mutations, price changes, bulk messaging or medical-claim publication. Approval is protected by a shared owner API key, suitable only as an initial local-development guard. Before internet exposure, replace it with proper user authentication, hashed credentials, role-based authorization, TLS, rate limits and secret rotation. Action adapters, idempotency and retry orchestration are not yet implemented.

MongoDB stores execution snapshots and audit events in separate collections. Audit events are append-only at the application layer; database permissions should also deny update/delete for the runtime identity.
