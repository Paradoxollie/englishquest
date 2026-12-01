import assert from "node:assert/strict";
import { createGameState, CUSTOMER_SLOTS, stepGame } from "./engine.mjs";
import {
  applyBrewmasterCommand, brewmasterDuration, brewmasterSessionSeed, replayBrewmaster,
  BREWMASTER_COMMAND as commands, BREWMASTER_TICK as tickDuration, BREWMASTER_INPUT_SCALE as scale,
} from "./replay.mjs";

const sessionId = "00000328-0000-4000-8000-000000000001";
const mode = "lab";
const cefr = "A1";
const heroId = "ollie";
const state = createGameState({ mode, cefr, heroId, seed: brewmasterSessionSeed(sessionId) });
const events = [];
let ticks = 0;
let horizontal = 0;
let vertical = 0;

function frame(x = 0, y = 0) {
  if (x !== horizontal || y !== vertical) {
    events.push([ticks, commands.move, x, y]);
    horizontal = x;
    vertical = y;
  }
  stepGame(state, tickDuration, { moveX: x / scale, moveY: y / scale });
  ticks++;
}

function approach(x, y, reach = 95) {
  for (let count = 0; count < 180; count++) {
    const dx = x - state.player.x;
    const dy = y - state.player.y;
    const distance = Math.hypot(dx, dy);
    if (distance <= reach) return;
    frame(Math.round(dx / distance * scale), Math.round(dy / distance * scale));
  }
  assert.fail("Could not reach the service station");
}

function interact(kind, target) {
  events.push([ticks, kind, target]);
  return applyBrewmasterCommand(state, kind, target);
}

function atStation(id) {
  const station = state.stations.find(item => item.id === id);
  assert.ok(station);
  approach(station.ax, station.ay);
  return interact(commands.station, id);
}

for (let frameNumber = 0; frameNumber < 45; frameNumber++) frame();
const customer = state.customers.find(Boolean);
assert.ok(customer);
atStation("verb-" + customer.order.recipe.verb);
atStation("part-" + customer.order.recipe.particle);
if (!state.player.tray.potion) atStation("cauldron");
const slot = CUSTOMER_SLOTS[customer.slot];
approach(slot.ax, slot.ay);
assert.equal(interact(commands.serve, customer.slot)?.action, "served");
const run = { sessionId, mode, cefr, heroId, ticks, events, ms: brewmasterDuration(ticks), score: state.score };
const replay = replayBrewmaster(run);
assert.ok(replay?.recordEligible);
assert.equal(replay.served, 1);
assert.equal(replay.score, state.score);
assert.ok(replay.performance > 0);
assert.equal(replayBrewmaster({ ...run, score: run.score + 1 }), null);
assert.equal(replayBrewmaster({ ...run, ms: run.ms + 1 }), null);
assert.equal(replayBrewmaster({ ...run, ticks: 0, ms: 0, score: 0, events: [] })?.recordEligible, false);
console.log("PASS Brewmaster replays movement, brewing and a correct service at the same score and duration");
