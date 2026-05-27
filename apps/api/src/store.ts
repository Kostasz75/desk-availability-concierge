import type { Desk, DeskView, FindCriteria } from "./model.js";
import { getDeskStatus, toDeskView } from "./model.js";

const now = new Date();

const minutesAgo = (minutes: number) => new Date(now.getTime() - minutes * 60_000).toISOString();
const minutesFromNow = (minutes: number) => new Date(Date.now() + minutes * 60_000).toISOString();

type DeskSeed = Omit<Desk, "lastSensorAt" | "reservedUntil"> & {
  lastSensorMinutesAgo: number;
  reservedForMinutes?: number;
};

const deskSeeds: DeskSeed[] = [
  // Cognizant Vilnius — The southern hemisphere (Floor 4)
  desk("F4-409", "Stewart", "Sprint row", "The southern hemisphere (Floor 4)", 18, 30, 20, true, false, ["Dock", "Monitor"], false, null, 3),
  desk("F4-410", "Moss", "Sprint row", "The southern hemisphere (Floor 4)", 24, 30, 20, true, false, ["Dock", "Monitor"], true, null, 2),
  desk("F4-411", "Throttle", "Sprint row", "The southern hemisphere (Floor 4)", 33, 30, 10, true, false, ["Monitor"], false, null, 4),
  desk("F4-412", "Telemetry", "Sprint row", "The southern hemisphere (Floor 4)", 38, 30, 10, true, false, ["Dock"], false, null, 5),
  desk("F4-413", "Red Bull", "Sprint row", "The southern hemisphere (Floor 4)", 44, 30, 8, true, false, ["Monitor", "Dock"], true, null, 2),
  desk("F4-416", "Maserati", "Sprint row", "The southern hemisphere (Floor 4)", 51, 30, 8, true, false, ["Monitor"], false, null, 1, 35),
  desk("F4-417", "Engine", "North blue zone", "The southern hemisphere (Floor 4)", 65, 28, 3, true, true, ["Standing desk", "Dock"], false, null, 5),
  desk("F4-418", "Suspension", "North blue zone", "The southern hemisphere (Floor 4)", 69, 30, 8, true, true, ["Dock"], false, null, 1),
  desk("F4-419", "Motors", "North blue zone", "The southern hemisphere (Floor 4)", 74, 30, 8, true, true, ["Monitor"], true, null, 3),
  desk("F4-420", "Honda", "North blue zone", "The southern hemisphere (Floor 4)", 82, 30, 8, true, true, ["Monitor", "Dock"], false, null, 2),
  desk("F4-421", "Caliper", "North blue zone", "The southern hemisphere (Floor 4)", 89, 30, 8, true, true, ["Dock"], false, null, 1),
  desk("F4-422", "Alonso", "East pods", "The southern hemisphere (Floor 4)", 91, 30, 4, true, false, ["Monitor"], false, null, 2),
  desk("F4-423", "Amati", "East pods", "The southern hemisphere (Floor 4)", 94, 30, 4, true, false, ["Monitor"], true, null, 3),
  desk("F4-424", "Vettel", "East pods", "The southern hemisphere (Floor 4)", 97, 30, 4, true, false, ["Dock"], false, null, 4),
  desk("F4-425", "Alfa Romeo", "East pods", "The southern hemisphere (Floor 4)", 90, 52, 8, false, false, ["Monitor"], false, null, 2),
  desk("F4-426", "Downforce", "East pods", "The southern hemisphere (Floor 4)", 96, 49, 8, false, false, ["Dock"], true, null, 2),
  desk("F4-427", "Cooper", "East pods", "The southern hemisphere (Floor 4)", 90, 62, 8, false, false, ["Monitor", "Dock"], false, null, 3),
  desk("F4-428", "Sector", "East pods", "The southern hemisphere (Floor 4)", 96, 64, 8, false, false, ["Dock"], false, null, 2, 45),
  desk("F4-430", "Fangio", "East pods", "The southern hemisphere (Floor 4)", 89, 79, 8, false, true, ["Monitor"], false, null, 4),
  desk("F4-432", "Lauda", "East pods", "The southern hemisphere (Floor 4)", 94, 79, 8, false, true, ["Monitor"], false, null, 1),
  desk("F4-434", "Wing Grip", "East pods", "The southern hemisphere (Floor 4)", 98, 79, 8, false, true, ["Dock"], true, null, 2),
  desk("F4-438", "Brabham", "South green zone", "The southern hemisphere (Floor 4)", 76, 78, 8, false, true, ["Monitor", "Dock"], false, null, 2),
  desk("F4-434B", "Minardi", "South green zone", "The southern hemisphere (Floor 4)", 83, 78, 8, false, true, ["Dock"], false, null, 5),
  desk("F4-401", "Gearbox", "Service row", "The southern hemisphere (Floor 4)", 34, 79, 8, false, true, ["Standing desk", "Dock"], false, null, 3),
  desk("F4-402", "Valve", "Service row", "The southern hemisphere (Floor 4)", 38, 83, 8, false, true, ["Dock"], true, null, 2),
  desk("F4-403", "Sauber", "Service row", "The southern hemisphere (Floor 4)", 45, 80, 8, false, true, ["Monitor"], false, null, 2),
  desk("F4-404", "Jordan", "Service row", "The southern hemisphere (Floor 4)", 26, 80, 8, false, true, ["Monitor", "Dock"], false, null, 3),
  desk("F4-405", "Turbocharger", "Service row", "The southern hemisphere (Floor 4)", 20, 78, 8, false, true, ["Dock"], false, null, 6),
  desk("F4-406", "Crankshaft", "Service row", "The southern hemisphere (Floor 4)", 21, 83, 8, false, true, ["Monitor"], true, "Neringa", 2, 25),

  // Cognizant Vilnius — The northern hemisphere (Floor 5)
  desk("F5-509", "Hamilton", "West row", "The northern hemisphere (Floor 5)", 16, 25, 2, true, true, ["Dock", "Monitor"], false, null, 2),
  desk("F5-510", "Verstappen", "West row", "The northern hemisphere (Floor 5)", 21, 25, 3, true, true, ["Monitor"], true, null, 3),
  desk("F5-507", "Apex", "West row", "The northern hemisphere (Floor 5)", 28, 28, 7, true, true, ["Standing desk", "Dock"], false, null, 3),
  desk("F5-508", "ERS", "West row", "The northern hemisphere (Floor 5)", 28, 34, 7, true, true, ["Monitor"], false, null, 2),
  desk("F5-513", "Mercedes", "West row", "The northern hemisphere (Floor 5)", 35, 29, 8, true, true, ["Monitor", "Dock"], false, "Vytautas", 4, 50),
  desk("F5-516", "Ligier", "West row", "The northern hemisphere (Floor 5)", 44, 30, 8, true, true, ["Monitor"], true, null, 3),
  desk("F5-518", "Diffuser", "North orange zone", "The northern hemisphere (Floor 5)", 60, 28, 10, true, false, ["Standing desk", "Dock"], false, null, 4),
  desk("F5-519", "Williams", "North orange zone", "The northern hemisphere (Floor 5)", 66, 30, 8, true, false, ["Monitor"], false, null, 1),
  desk("F5-520", "Lotus", "North orange zone", "The northern hemisphere (Floor 5)", 76, 30, 8, true, false, ["Monitor", "Dock"], true, null, 2),
  desk("F5-521", "Imola", "North orange zone", "The northern hemisphere (Floor 5)", 82, 27, 6, true, false, ["Dock"], false, null, 3),
  desk("F5-522", "Interlagos", "North orange zone", "The northern hemisphere (Floor 5)", 82, 34, 6, true, false, ["Monitor"], false, null, 1),
  desk("F5-523", "Senna", "North orange zone", "The northern hemisphere (Floor 5)", 88, 30, 8, true, false, ["Monitor", "Dock"], false, null, 2),
  desk("F5-524", "Prost", "North orange zone", "The northern hemisphere (Floor 5)", 92, 30, 8, true, false, ["Monitor"], false, null, 2),
  desk("F5-525", "Lombardi", "North orange zone", "The northern hemisphere (Floor 5)", 96, 30, 8, true, false, ["Dock"], true, null, 3),
  desk("F5-526", "Toro Rosso", "East pods", "The northern hemisphere (Floor 5)", 90, 48, 8, false, false, ["Monitor", "Dock"], false, null, 1),
  desk("F5-527", "Nürburgring", "East pods", "The northern hemisphere (Floor 5)", 97, 45, 8, false, false, ["Monitor"], false, null, 5),
  desk("F5-528", "Brown GP", "East pods", "The northern hemisphere (Floor 5)", 90, 60, 8, false, false, ["Dock"], true, null, 2),
  desk("F5-529", "Silverstone", "East pods", "The northern hemisphere (Floor 5)", 97, 64, 8, false, false, ["Monitor"], false, null, 2, 25),
  desk("F5-530", "Spa-Francorchamps", "South orange zone", "The northern hemisphere (Floor 5)", 97, 77, 8, false, true, ["Monitor", "Dock"], false, null, 2),
  desk("F5-531", "Sepang", "South orange zone", "The northern hemisphere (Floor 5)", 96, 83, 8, false, true, ["Dock"], true, null, 3),
  desk("F5-532", "Schumacher", "South orange zone", "The northern hemisphere (Floor 5)", 91, 78, 8, false, true, ["Monitor"], false, null, 1),
  desk("F5-533", "Mansell", "South orange zone", "The northern hemisphere (Floor 5)", 85, 78, 8, false, true, ["Monitor"], false, null, 2),
  desk("F5-534", "Patrese", "South orange zone", "The northern hemisphere (Floor 5)", 84, 84, 8, false, true, ["Dock"], false, null, 2),
  desk("F5-535", "Tyrell", "South orange zone", "The northern hemisphere (Floor 5)", 78, 79, 8, false, true, ["Monitor"], false, null, 4),
  desk("F5-536", "McLaren", "South orange zone", "The northern hemisphere (Floor 5)", 72, 79, 8, false, true, ["Monitor", "Dock"], false, null, 4),
  desk("F5-501", "Renault", "South row", "The northern hemisphere (Floor 5)", 34, 79, 8, false, true, ["Standing desk", "Dock"], false, null, 2),
  desk("F5-502", "Suzuka", "South row", "The northern hemisphere (Floor 5)", 27, 76, 8, false, true, ["Monitor"], false, null, 1),
  desk("F5-503", "COTA", "South row", "The northern hemisphere (Floor 5)", 28, 83, 8, false, true, ["Dock"], true, null, 5),
  desk("F5-504", "Haas", "South row", "The northern hemisphere (Floor 5)", 20, 79, 8, false, true, ["Monitor"], false, null, 2),
  desk("F5-505", "Race", "South row", "The northern hemisphere (Floor 5)", 15, 76, 8, false, true, ["Dock"], false, null, 4),
  desk("F5-506", "Circuit", "South row", "The northern hemisphere (Floor 5)", 15, 83, 8, false, true, ["Monitor", "Dock"], true, null, 2),

  // Cognizant Vilnius — No man's land (Floor 6)
  desk("F6-601", "Grand Prix", "Main hall", "No man's land (Floor 6)", 74, 72, 18, true, false, ["Conference table", "TV display", "HDMI"], false, null, 3),
  desk("F6-602", "Aston Martin", "Reception cluster", "No man's land (Floor 6)", 29, 74, 12, false, false, ["Conference table", "Whiteboard", "Monitor"], false, "Reception", 5, 30),
  desk("F6-603", "Ferrari", "North west room", "No man's land (Floor 6)", 16, 35, 35, true, false, ["Event seating", "Projector", "Microphone"], true, null, 2),
];

const desks: Desk[] = deskSeeds.map(({ lastSensorMinutesAgo, reservedForMinutes, ...seed }) => ({
  ...seed,
  reservedUntil: reservedForMinutes ? minutesFromNow(reservedForMinutes) : null,
  lastSensorAt: minutesAgo(lastSensorMinutesAgo),
}));

function desk(
  id: string,
  name: string,
  zone: string,
  floor: string,
  x: number,
  y: number,
  seats: number,
  nearWindow: boolean,
  quiet: boolean,
  equipment: string[],
  occupied: boolean,
  reservedBy: string | null,
  lastSensorMinutesAgo: number,
  reservedForMinutes?: number,
): DeskSeed {
  return { id, name, zone, floor, x, y, seats, nearWindow, quiet, equipment, occupied, reservedBy, reservedForMinutes, lastSensorMinutesAgo };
}

function cleanupExpiredReservations() {
  const timestamp = new Date();

  desks.forEach((desk) => {
    if (desk.reservedUntil && new Date(desk.reservedUntil) <= timestamp) {
      desk.reservedBy = null;
      desk.reservedUntil = null;
    }
  });
}

function matchesCriteria(desk: Desk, criteria: FindCriteria) {
  if (criteria.floor && desk.floor !== criteria.floor) return false;
  if (criteria.zone && desk.zone !== criteria.zone) return false;
  if (typeof criteria.nearWindow === "boolean" && desk.nearWindow !== criteria.nearWindow) return false;
  if (typeof criteria.quiet === "boolean" && desk.quiet !== criteria.quiet) return false;

  if (criteria.equipment?.length) {
    const deskEquipment = desk.equipment.map((item) => item.toLowerCase());
    return criteria.equipment.every((item) => deskEquipment.some((deskItem) => deskItem.includes(item.toLowerCase())));
  }

  return true;
}

export function listDesks(criteria: FindCriteria = {}): DeskView[] {
  cleanupExpiredReservations();
  return desks.filter((desk) => matchesCriteria(desk, criteria)).map((desk) => toDeskView(desk));
}

export function getDesk(id: string): DeskView | null {
  cleanupExpiredReservations();
  const desk = desks.find((item) => item.id.toLowerCase() === id.toLowerCase());
  return desk ? toDeskView(desk) : null;
}

export function findBestAvailableDesk(criteria: FindCriteria = {}): DeskView | null {
  return listDesks(criteria)
    .filter((desk) => desk.status === "free")
    .sort((a, b) => b.availabilityScore - a.availabilityScore)[0] ?? null;
}

export function updateOccupancy(id: string, occupied: boolean): DeskView | null {
  const desk = desks.find((item) => item.id.toLowerCase() === id.toLowerCase());

  if (!desk) {
    return null;
  }

  desk.occupied = occupied;
  desk.lastSensorAt = new Date().toISOString();
  return toDeskView(desk);
}

export function reserveDesk(id: string, user: string, minutes = 45): DeskView | null {
  cleanupExpiredReservations();
  const desk = desks.find((item) => item.id.toLowerCase() === id.toLowerCase());

  if (!desk) {
    return null;
  }

  const status = getDeskStatus(desk);
  if (status !== "free") {
    return null;
  }

  desk.reservedBy = user;
  desk.reservedUntil = minutesFromNow(minutes);
  return toDeskView(desk);
}

export function clearReservation(id: string): DeskView | null {
  const desk = desks.find((item) => item.id.toLowerCase() === id.toLowerCase());

  if (!desk) {
    return null;
  }

  desk.reservedBy = null;
  desk.reservedUntil = null;
  return toDeskView(desk);
}

export function randomizeSensorState() {
  desks.forEach((desk) => {
    desk.occupied = Math.random() > 0.68;
    desk.lastSensorAt = new Date().toISOString();
  });

  return listDesks();
}

export function getSummary(criteria: FindCriteria = {}) {
  const allDesks = listDesks(criteria);
  return {
    total: allDesks.length,
    free: allDesks.filter((desk) => desk.status === "free").length,
    occupied: allDesks.filter((desk) => desk.status === "occupied").length,
    reserved: allDesks.filter((desk) => desk.status === "reserved").length,
    conflicts: allDesks.filter((desk) => desk.status === "conflict").length,
  };
}
