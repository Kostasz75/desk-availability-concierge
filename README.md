# Cognizant Vilnius Desk Availability Concierge

A polished smart-office MVP for Cognizant Vilnius live desk occupancy, reservations, and natural-language desk search.

The app now references the provided Vilnius office plan: The southern hemisphere (Floor 4), The northern hemisphere (Floor 5), and No man's land (Floor 6). It works today with **simulated sensors** and is designed so real ESP32 + KY-032 devices can send the same occupancy events later.

## What is included

- **API** — Node.js + TypeScript + Express backend.
- **Web app** — React + TypeScript + Vite frontend with an interactive floor map.
- **Concierge agent** — rule-based natural-language desk recommendations/reservations.
- **Sensor simulator** — buttons/API endpoints that mimic real desk occupancy changes.
- **Firmware notes** — ESP32/KY-032/LED wiring and starter sketch direction.

## How the live flow works

```txt
KY-032 sensor / simulator
        ↓
POST /api/desks/:id/sensor
        ↓
Backend calculates desk status + LED color
        ↓
React app updates live desk map
        ↓
Concierge recommends or reserves the best desk
```

## Status colors

- **Green** — free.
- **Blue** — reserved.
- **Red** — occupied.
- **Purple** — reserved and occupied conflict.

## Run locally

You do **not** need Docker for the current MVP. This project expects Node 22; `.nvmrc` is set to `22.22.2`.

```bash
nvm use
npm install
npm run dev
```

Then open:

- Web app: http://localhost:5173
- API health: http://localhost:4000/health

## Useful scripts

```bash
npm run dev        # API + web together
npm run build      # compile API and production-build web
npm run typecheck  # TypeScript checks for both apps
npm run start:api  # run compiled API after build
```

## API endpoints

- `GET /api/desks` — list desks with live status and summary.
- `GET /api/desks/best` — best currently free desk.
- `POST /api/desks/:id/sensor` — update occupancy, e.g. `{ "occupied": true }`.
- `POST /api/desks/:id/reserve` — reserve a desk, e.g. `{ "user": "Demo Guest", "minutes": 45 }`.
- `DELETE /api/desks/:id/reservation` — clear reservation.
- `POST /api/simulate/randomize` — randomize all simulated sensors.
- `POST /api/concierge` — ask the desk concierge.

## Real hardware path

For a real demo, use:

- ESP32 microcontroller.
- KY-032 obstacle sensor.
- KY-016 RGB LED or traffic-light LED.
- Wi-Fi connection to the same network as the backend.

The ESP32 sends HTTP requests to the API. It only needs to connect to your computer while uploading/debugging firmware; after that it can run from USB wall power or a battery pack.
