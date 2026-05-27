import type { DeskView, FindCriteria } from "./model.js";
import { findBestAvailableDesk, listDesks, reserveDesk } from "./store.js";

export type ConciergeResponse = {
  reply: string;
  recommendedDesk: DeskView | null;
  desks: DeskView[];
  action: "answer" | "recommend" | "reserve";
};

const floors = {
  floor4: "The southern hemisphere (Floor 4)",
  floor5: "The northern hemisphere (Floor 5)",
  floor6: "No man's land (Floor 6)",
};

function parseCriteria(message: string): FindCriteria {
  const text = message.toLowerCase();
  const criteria: FindCriteria = {};
  const equipment: string[] = [];

  if (text.includes("floor 4") || text.includes("southern")) criteria.floor = floors.floor4;
  if (text.includes("floor 5") || text.includes("northern")) criteria.floor = floors.floor5;
  if (text.includes("floor 6") || text.includes("no man's land") || text.includes("nomans") || text.includes("no mans")) criteria.floor = floors.floor6;

  if (text.includes("window")) criteria.nearWindow = true;
  if (text.includes("quiet") || text.includes("focus") || text.includes("library")) criteria.quiet = true;
  if (text.includes("standing")) equipment.push("standing");
  if (text.includes("monitor") || text.includes("screen")) equipment.push("monitor");
  if (text.includes("dock")) equipment.push("dock");
  if (text.includes("tv") || text.includes("presentation")) equipment.push("tv");
  if (text.includes("conference") || text.includes("meeting")) equipment.push("conference");

  if (text.includes("orange")) criteria.zone = "North orange zone";
  if (text.includes("green")) criteria.zone = "South green zone";
  if (text.includes("east pod")) criteria.zone = "East pods";
  if (text.includes("west row")) criteria.zone = "West row";
  if (text.includes("main hall")) criteria.zone = "Main hall";
  if (text.includes("reception")) criteria.zone = "Reception cluster";
  if (text.includes("ferrari")) criteria.zone = "North west room";

  if (equipment.length) {
    criteria.equipment = equipment;
  }

  return criteria;
}

function formatDesk(desk: DeskView) {
  const tags = [desk.floor, desk.zone, desk.nearWindow ? "near the window" : null, desk.quiet ? "quiet" : null]
    .filter(Boolean)
    .join(", ");

  return `${desk.name} ${desk.id} (${tags}, ${desk.seats} seat${desk.seats === 1 ? "" : "s"})`;
}

export function answerConcierge(message: string, user = "Guest"): ConciergeResponse {
  const text = message.toLowerCase();
  const criteria = parseCriteria(message);
  const wantsReservation = /reserve|book|hold|claim/.test(text);
  const wantsOccupied = /occupied|busy|taken/.test(text);
  const wantsFree = /free|available|open|desk|recommend|find|where/.test(text);

  if (wantsOccupied && !wantsReservation) {
    const occupiedDesks = listDesks(criteria).filter((desk) => desk.status === "occupied" || desk.status === "conflict");
    const names = occupiedDesks.map((desk) => `${desk.name} ${desk.id}`).join(", ");

    return {
      reply: occupiedDesks.length
        ? `At Cognizant Vilnius I found ${occupiedDesks.length} occupied desk${occupiedDesks.length === 1 ? "" : "s"}: ${names}.`
        : "No Cognizant Vilnius desks matching that request are currently occupied.",
      recommendedDesk: null,
      desks: occupiedDesks,
      action: "answer",
    };
  }

  const bestDesk = findBestAvailableDesk(criteria);

  if (!bestDesk) {
    const alternatives = listDesks(criteria).slice(0, 3);
    return {
      reply: alternatives.length
        ? "I could not find a free Cognizant Vilnius desk for those filters right now, but I highlighted the closest matches."
        : "I could not find any Cognizant Vilnius desks matching those filters yet. Try floor 4, floor 5, floor 6, or remove one requirement.",
      recommendedDesk: null,
      desks: alternatives,
      action: "recommend",
    };
  }

  if (wantsReservation) {
    const reserved = reserveDesk(bestDesk.id, user, 45);

    return {
      reply: reserved
        ? `Done — I reserved ${formatDesk(reserved)} for ${user}. The desk LED is now ${reserved.ledStatus}.`
        : `I found ${formatDesk(bestDesk)}, but it became unavailable before I could reserve it.`,
      recommendedDesk: reserved,
      desks: reserved ? [reserved] : [],
      action: "reserve",
    };
  }

  return {
    reply: wantsFree
      ? `Best Cognizant Vilnius match: ${formatDesk(bestDesk)}. It has ${bestDesk.equipment.join(", ")} and its LED is ${bestDesk.ledStatus}.`
      : `I recommend ${formatDesk(bestDesk)} based on live Cognizant Vilnius sensor availability.`,
    recommendedDesk: bestDesk,
    desks: [bestDesk],
    action: "recommend",
  };
}
