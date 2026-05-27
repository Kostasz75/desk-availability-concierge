import cors from "cors";
import "dotenv/config";
import express from "express";
import { answerConcierge } from "./concierge.js";
import type { FindCriteria } from "./model.js";
import { clearReservation, findBestAvailableDesk, getDesk, getSummary, listDesks, randomizeSensorState, reserveDesk, updateOccupancy } from "./store.js";

const app = express();
const port = Number(process.env.PORT ?? 4000);

app.use(cors({ origin: process.env.WEB_ORIGIN ?? "http://localhost:5173" }));
app.use(express.json());

app.get("/health", (_request, response) => {
  response.json({ ok: true, service: "desk-availability-concierge-api" });
});

app.get("/api/desks", (request, response) => {
  const criteria = parseCriteriaQuery(request.query);
  response.json({ desks: listDesks(criteria), summary: getSummary(criteria) });
});

app.get("/api/desks/best", (request, response) => {
  const desk = findBestAvailableDesk(parseCriteriaQuery(request.query));
  response.json({ desk });
});

app.get("/api/desks/:id", (request, response) => {
  const desk = getDesk(request.params.id);

  if (!desk) {
    response.status(404).json({ error: "Desk not found" });
    return;
  }

  response.json({ desk });
});

app.post("/api/desks/:id/sensor", (request, response) => {
  if (typeof request.body.occupied !== "boolean") {
    response.status(400).json({ error: "occupied must be a boolean" });
    return;
  }

  const desk = updateOccupancy(request.params.id, request.body.occupied);

  if (!desk) {
    response.status(404).json({ error: "Desk not found" });
    return;
  }

  response.json({ desk, summary: getSummary() });
});

app.post("/api/desks/:id/reserve", (request, response) => {
  const user = typeof request.body.user === "string" && request.body.user.trim() ? request.body.user.trim() : "Guest";
  const minutes = Number.isFinite(Number(request.body.minutes)) ? Number(request.body.minutes) : 45;
  const desk = reserveDesk(request.params.id, user, minutes);

  if (!desk) {
    response.status(409).json({ error: "Desk is not available for reservation" });
    return;
  }

  response.status(201).json({ desk, summary: getSummary() });
});

app.delete("/api/desks/:id/reservation", (request, response) => {
  const desk = clearReservation(request.params.id);

  if (!desk) {
    response.status(404).json({ error: "Desk not found" });
    return;
  }

  response.json({ desk, summary: getSummary() });
});

app.post("/api/simulate/randomize", (_request, response) => {
  response.json({ desks: randomizeSensorState(), summary: getSummary() });
});

app.post("/api/concierge", (request, response) => {
  const message = typeof request.body.message === "string" ? request.body.message.trim() : "";
  const user = typeof request.body.user === "string" && request.body.user.trim() ? request.body.user.trim() : "Guest";

  if (!message) {
    response.status(400).json({ error: "message is required" });
    return;
  }

  response.json(answerConcierge(message, user));
});

app.listen(port, () => {
  console.log(`Desk Availability Concierge API running on http://localhost:${port}`);
});

function parseCriteriaQuery(query: Record<string, unknown>): FindCriteria {
  const criteria: FindCriteria = {};

  if (typeof query.floor === "string" && query.floor) criteria.floor = query.floor;
  if (typeof query.zone === "string" && query.zone) criteria.zone = query.zone;
  if (query.nearWindow === "true") criteria.nearWindow = true;
  if (query.nearWindow === "false") criteria.nearWindow = false;
  if (query.quiet === "true") criteria.quiet = true;
  if (query.quiet === "false") criteria.quiet = false;

  if (typeof query.equipment === "string" && query.equipment) {
    criteria.equipment = query.equipment.split(",").map((item) => item.trim()).filter(Boolean);
  }

  return criteria;
}
