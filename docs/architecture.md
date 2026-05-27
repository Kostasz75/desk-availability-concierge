# Architecture

## Components

```txt
KY-032 sensor -> microcontroller -> backend API -> agent tools -> web chat/map
                         |              |
                         v              v
                    RGB/traffic LED   desk state store
```

## Data model

### Desk

- id
- name
- zone
- nearWindow
- equipment
- occupied
- reservedBy
- reservedUntil
- ledStatus

### Agent tools

- `getDeskMap()` — returns all desks and metadata.
- `findAvailableDesk(criteria)` — filters by free/reserved/zone/window/equipment.
- `reserveDesk(deskId, user)` — books desk and changes LED.
- `updateOccupancy(deskId, occupied)` — called by device/sensor.
- `setLedStatus(deskId, status)` — sends LED state to device.

## MVP flow

1. Device sends occupancy update.
2. Backend stores desk state.
3. Web app shows live state.
4. User asks natural-language question.
5. Agent calls desk tools and responds with recommendation.
6. Reservation updates LED.
