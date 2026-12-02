import assert from "node:assert/strict";
import { createGameState, CUSTOMER_SLOTS, stepGame } from "./engine.mjs";
import {
  applyBrewmasterCommand, brewmasterDuration, brewmasterSessionSeed, replayBrewmaster,
  BREWMASTER_COMMAND as commands, BREWMASTER_TICK as tickDuration, BREWMASTER_INPUT_SCALE as scale,
} from "./replay.mjs";

function verifyReplayRun({ sessionId, mode, cefr, heroId }) {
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
    let lastX = state.player.x;
    let lastY = state.player.y;
    let stuck = 0;
    for (let count = 0; count < 260; count++) {
      const dx = x - state.player.x;
      const dy = y - state.player.y;
      const distance = Math.hypot(dx, dy);
      if (distance <= reach) return;
      if (Math.hypot(state.player.x - lastX, state.player.y - lastY) < 0.8) stuck++;
      else stuck = 0;
      lastX = state.player.x;
      lastY = state.player.y;
      let vx = dx / distance;
      let vy = dy / distance;
      if (stuck >= 4) {
        // Steer cleanly around central cauldron island if heading straight into it
        const tx = -vy;
        const ty = vx;
        vx = tx;
        vy = ty;
      }
      frame(Math.round(vx * scale), Math.round(vy * scale));
    }
    assert.fail(`Could not reach the service station (${cefr} ${mode})`);
  }

  function interact(kind, target) {
    events.push([ticks, kind, target]);
    return applyBrewmasterCommand(state, kind, target);
  }

  function atStation(id) {
    const station = state.stations.find(item => item.id === id);
    assert.ok(station, `Missing station ${id}`);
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
}

verifyReplayRun({ sessionId: "00000328-0000-4000-8000-000000000001", mode: "lab", cefr: "A1", heroId: "ollie" });
verifyReplayRun({ sessionId: "00000328-0000-4000-8000-0000000000b2", mode: "lab", cefr: "B2", heroId: "maya" });
console.log("PASS Brewmaster replays movement, brewing and a correct service (A1 & B2 Lab) at the same score and duration");
