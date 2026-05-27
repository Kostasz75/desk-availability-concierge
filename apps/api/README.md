# API

Node.js + TypeScript + Express backend for the Cognizant Vilnius Desk Availability Concierge.

## Responsibilities

- Store in-memory desk metadata and live occupancy state.
- Accept sensor updates from simulated UI controls or real devices.
- Calculate desk status and LED status.
- Reserve and clear desk reservations.
- Answer simple natural-language concierge requests.

## Run

```bash
npm run dev -w @desk-concierge/api
```

API runs on http://localhost:4000 by default.

## Real device update example

```bash
curl -X POST http://localhost:4000/api/desks/F5-509/sensor \
  -H "Content-Type: application/json" \
  -d '{"occupied":true}'
```
