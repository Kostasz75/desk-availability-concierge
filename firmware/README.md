# Firmware

Starter firmware for an ESP32 desk node using:

- KY-032 obstacle sensor for desk occupancy.
- KY-016 RGB LED or traffic-light LED for local status.
- HTTP calls to the Desk Availability Concierge API.

## Recommended hardware

- ESP32 development board.
- KY-032 obstacle detector.
- KY-016 RGB LED module or simple red/green/blue LEDs with resistors.
- USB cable for upload/debugging.

## Development flow

1. Start the API on your computer: `npm run dev`.
2. Find your computer's local network IP address.
3. Open `firmware/esp32-desk-node/esp32-desk-node.ino` in Arduino IDE.
4. Replace `WIFI_SSID`, `WIFI_PASSWORD`, `API_BASE_URL`, and `DESK_ID`.
5. Upload to the ESP32 over USB.
6. After upload, the ESP32 can run from a wall USB adapter or battery pack.

## Planned loop

1. Read KY-032 digital output.
2. Send occupancy state to `POST /api/desks/:id/sensor`.
3. Read returned `ledStatus` from the backend response.
4. Update RGB/traffic LED.

## Docker

Docker is not needed for this MVP. If you later deploy the backend to a server or Raspberry Pi, Docker can be useful, but local development works with Node/npm only.
