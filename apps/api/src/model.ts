export type DeskStatus = "free" | "reserved" | "occupied" | "conflict";
export type LedStatus = "green" | "blue" | "red" | "purple";

export type Desk = {
  id: string;
  name: string;
  zone: string;
  floor: string;
  x: number;
  y: number;
  seats: number;
  nearWindow: boolean;
  quiet: boolean;
  equipment: string[];
  occupied: boolean;
  reservedBy: string | null;
  reservedUntil: string | null;
  lastSensorAt: string;
};

export type DeskView = Desk & {
  status: DeskStatus;
  ledStatus: LedStatus;
  availabilityScore: number;
};

export type FindCriteria = {
  floor?: string;
  zone?: string;
  nearWindow?: boolean;
  quiet?: boolean;
  equipment?: string[];
};

const statusLedMap: Record<DeskStatus, LedStatus> = {
  free: "green",
  reserved: "blue",
  occupied: "red",
  conflict: "purple",
};

export function isReservationActive(desk: Desk, now = new Date()) {
  return Boolean(desk.reservedBy && desk.reservedUntil && new Date(desk.reservedUntil) > now);
}

export function getDeskStatus(desk: Desk, now = new Date()): DeskStatus {
  const reserved = isReservationActive(desk, now);

  if (desk.occupied && reserved) {
    return "conflict";
  }

  if (desk.occupied) {
    return "occupied";
  }

  if (reserved) {
    return "reserved";
  }

  return "free";
}

export function getLedStatus(desk: Desk, now = new Date()): LedStatus {
  return statusLedMap[getDeskStatus(desk, now)];
}

export function toDeskView(desk: Desk, now = new Date()): DeskView {
  return {
    ...desk,
    status: getDeskStatus(desk, now),
    ledStatus: getLedStatus(desk, now),
    availabilityScore: scoreDesk(desk, now),
  };
}

export function scoreDesk(desk: Desk, now = new Date()) {
  const status = getDeskStatus(desk, now);
  let score = status === "free" ? 82 : status === "reserved" ? 34 : status === "conflict" ? 8 : 14;

  if (desk.nearWindow) score += 7;
  if (desk.quiet) score += 6;
  if (desk.equipment.includes("4K monitor")) score += 4;
  if (desk.equipment.includes("Standing desk")) score += 4;
  if (desk.seats >= 6) score += 2;

  return Math.min(score, 99);
}
