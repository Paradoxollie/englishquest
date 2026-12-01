import { HEROES_BY_ID } from "./characters.mjs";
import {
  CEFR_OPTIONS, createGameState, CUSTOMER_SLOTS, getStationsForState,
  interactAtTarget, interactByStationId, serveCustomerSlot, stepGame, triggerDash,
} from "./engine.mjs";

export const BREWMASTER_TICK = 1 / 60;
export const BREWMASTER_INPUT_SCALE = 16;
export const BREWMASTER_MAX_EVENTS = 30000;
export const BREWMASTER_MAX_TICKS = 60 * 60 * 60 * 2;
export const BREWMASTER_COMMAND = { move: 0, act: 1, dash: 2, station: 3, serve: 4 };

export function brewmasterSessionSeed(id) {
  return Number.parseInt(id.slice(0, 8), 16) || 1;
}

export function brewmasterDuration(ticks) {
  return Math.round(ticks * BREWMASTER_TICK * 1000);
}

export function applyBrewmasterCommand(state, type, value) {
  if (state.phase !== "playing") return null;
  const { player } = state;
  switch (type) {
    case BREWMASTER_COMMAND.act: return interactAtTarget(state);
    case BREWMASTER_COMMAND.dash: return triggerDash(state);
    case BREWMASTER_COMMAND.station: {
      const station = getStationsForState(state).find(({ id }) => id === value);
      return station && Math.hypot(player.x - station.ax, player.y - station.ay) <= 130
        ? interactByStationId(state, station.id) : null;
    }
    case BREWMASTER_COMMAND.serve: {
      const slot = CUSTOMER_SLOTS[value];
      return slot && Math.hypot(player.x - slot.ax, player.y - slot.ay) <= 130
        ? serveCustomerSlot(state, slot.slot) : null;
    }
    default: return null;
  }
}

/** Rebuild a ranked run from its session seed and the controls used at each tick. */
export function replayBrewmaster(input) {
  if (!input || typeof input.sessionId !== "string" ||
      !["cafe", "lab"].includes(input.mode) ||
      !CEFR_OPTIONS.some(({ id }) => id === input.cefr) ||
      typeof input.heroId !== "string" || !Object.hasOwn(HEROES_BY_ID, input.heroId) ||
      !Number.isSafeInteger(input.ticks) || input.ticks < 0 || input.ticks > BREWMASTER_MAX_TICKS ||
      !Number.isSafeInteger(input.ms) || input.ms !== brewmasterDuration(input.ticks) ||
      !Number.isSafeInteger(input.score) || input.score < 0 ||
      !Array.isArray(input.events) || input.events.length > BREWMASTER_MAX_EVENTS) return null;

  const state = createGameState({
    mode: input.mode, cefr: input.cefr, heroId: input.heroId, seed: brewmasterSessionSeed(input.sessionId),
  });
  let tick = 0;
  const movement = { moveX: 0, moveY: 0 };
  function advance(until) {
    while (tick < until && state.phase === "playing") {
      stepGame(state, BREWMASTER_TICK, movement);
      state.events.length = 0;
      tick++;
    }
    return tick === until;
  }

  for (const event of input.events) {
    if (!Array.isArray(event) || event.length < 2 || event.length > 4) return null;
    const [at, type, a, b] = event;
    if (!Number.isSafeInteger(at) || at < tick || at > input.ticks || !advance(at) ||
        state.phase !== "playing") return null;
    if (type === BREWMASTER_COMMAND.move) {
      if (event.length !== 4 || !Number.isInteger(a) || !Number.isInteger(b) ||
          Math.max(Math.abs(a), Math.abs(b)) > BREWMASTER_INPUT_SCALE) return null;
      movement.moveX = a / BREWMASTER_INPUT_SCALE;
      movement.moveY = b / BREWMASTER_INPUT_SCALE;
    } else {
      const bare = event.length === 2 && (type === BREWMASTER_COMMAND.act || type === BREWMASTER_COMMAND.dash);
      const station = event.length === 3 && type === BREWMASTER_COMMAND.station &&
        typeof a === "string" && a.length <= 70;
      const serve = event.length === 3 && type === BREWMASTER_COMMAND.serve &&
        Number.isInteger(a) && a >= 0 && a < CUSTOMER_SLOTS.length;
      if (!bare && !station && !serve) return null;
      applyBrewmasterCommand(state, type, a);
      state.events.length = 0;
    }
  }

  if (!advance(input.ticks) || state.score !== input.score) return null;
  const { servedCount, errorsCount, walkoutsCount, paliersCleared } = state;
  const effort = Math.min(1, servedCount / 5);
  const accuracy = servedCount / Math.max(1, servedCount + errorsCount + walkoutsCount);
  return {
    score: state.score, served: servedCount, recordEligible: servedCount > 0,
    performance: Math.min(1.35, effort * (0.65 + 0.35 * accuracy) + Math.min(0.35, paliersCleared * 0.12)),
  };
}
