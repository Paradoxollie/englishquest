import { createGameState, stepGame, fireWeapon, triggerDash, triggerSuper, chooseUpgrade,
  answerBossQuestion, setViewportMode, CEFR_OPTIONS, endEndlessRun } from "./engine.mjs";
import { HEROES_BY_ID } from "./characters.mjs";
import { ARENAS_BY_ID } from "./arenas.mjs";
import { VOCAB_TOPICS } from "./content-bank.mjs";

export const SURGE_HZ = 30;
const MAX_TICKS = SURGE_HZ * 7200;
const MAX_BYTES = 680000;
export const SURGE_OP = Object.freeze({ input: 0, fire: 1, dash: 2, super: 3, upgrade: 4, boss: 5, resize: 6, end: 7 });

export function surgeSettingsOK(cfg) {
  if (!cfg || !CEFR_OPTIONS.some(level => level.id === cfg.cefr) ||
      !Object.hasOwn(HEROES_BY_ID, cfg.heroId) || !Object.hasOwn(ARENAS_BY_ID, cfg.arenaId) ||
      typeof cfg.isCompact !== "boolean") return false;
  return cfg.vocabId === null || (Number.isSafeInteger(cfg.vocabId) && cfg.vocabId >= 1 &&
    VOCAB_TOPICS[cfg.vocabId - 1]?.cefr === cfg.cefr);
}

export function surgeAngle(angle) {
  return Number.isFinite(angle) ? ((Math.round(angle * 128 / (2 * Math.PI)) % 128) + 128) % 128 : 255;
}
const fromAngle = value => value === 255 ? null : value * (2 * Math.PI / 128);
const axis = value => 32 + Math.round(32 * Math.max(-1, Math.min(1, value || 0)));
export function surgeControls(input) {
  return [axis(input.moveX), axis(input.moveY), surgeAngle(input.aimAngle), input.firing ? 1 : 0];
}
function unpackControls([x, y, angle, firing]) {
  return { moveX: (x - 32) / 32, moveY: (y - 32) / 32, aimAngle: fromAngle(angle), firing: Boolean(firing) };
}
function surgeApply(state, op, args) {
  switch (op) {
    case SURGE_OP.fire:
      if (state.phase !== "playing") return false;
      if (args[1] && state.enemies.some(enemy => enemy.id === args[1])) state.player.lockedTargetId = args[1];
      return fireWeapon(state, fromAngle(args[0]));
    case SURGE_OP.dash: return triggerDash(state);
    case SURGE_OP.super: return triggerSuper(state);
    case SURGE_OP.upgrade: return chooseUpgrade(state, args[0]);
    case SURGE_OP.boss: return answerBossQuestion(state, args[0]);
    case SURGE_OP.resize: return setViewportMode(state, Boolean(args[0]));
    case SURGE_OP.end: return endEndlessRun(state);
  }
}
function putInt(bytes, n) {
  while (n >= 128) { bytes.push((n % 128) + 128); n = Math.floor(n / 128); }
  bytes.push(n);
}
export function surgeRecorder(state, ranked) {
  const bytes = [];
  let tick = 0, priorTick = 0, previous = [32, 32, 255, 0], input = unpackControls(previous);
  let overflow = false;
  function log(op, args) {
    if (!ranked || overflow) return;
    if (tick > MAX_TICKS || bytes.length + 12 > MAX_BYTES) { overflow = true; return; }
    putInt(bytes, tick - priorTick);
    priorTick = tick;
    bytes.push(op);
    if (op === SURGE_OP.fire) { bytes.push(args[0]); putInt(bytes, args[1]); }
    else bytes.push(...args);
  }
  return {
    step(controls) {
      if (state.phase !== "playing") return;
      const next = surgeControls(controls);
      if (next.some((value, i) => value !== previous[i])) {
        log(SURGE_OP.input, next);
        previous = next;
        input = unpackControls(next);
      }
      stepGame(state, 1 / SURGE_HZ, input);
      tick++;
    },
    action(op, ...args) {
      if (state.phase === "paused" && op !== SURGE_OP.resize && op !== SURGE_OP.end) return false;
      log(op, args);
      return surgeApply(state, op, args);
    },
    result() {
      let binary = "";
      if (ranked && !overflow) {
        for (let n = 0; n < bytes.length; n += 8192) binary += String.fromCharCode(...bytes.slice(n, n + 8192));
      }
      return { ticks: tick, ms: Math.round(tick * 1000 / SURGE_HZ), log: btoa(binary), overflow: overflow || tick > MAX_TICKS };
    },
  };
}

export function replaySurge(run, seed) {
  if (!surgeSettingsOK(run) || !Number.isSafeInteger(run.ticks) || run.ticks < 0 || run.ticks > MAX_TICKS ||
      run.ms !== Math.round(run.ticks * 1000 / SURGE_HZ) || !Number.isSafeInteger(run.score) || run.score < 0 ||
      typeof run.log !== "string" || run.log.length > Math.ceil(MAX_BYTES / 3) * 4) return null;
  try {
    const data = atob(run.log);
    let pos = 0, tick = 0, input = unpackControls([32, 32, 255, 0]);
    const state = createGameState({ cefr: run.cefr, heroId: run.heroId, arenaId: run.arenaId,
      vocabId: run.vocabId, isCompact: run.isCompact, seed });
    const byte = () => { if (pos >= data.length) throw Error("Incomplete command"); return data.charCodeAt(pos++); };
    function integer() {
      let value = 0;
      for (let shift = 0; shift <= 21; shift += 7) {
        const part = byte(); value += (part & 127) * 2 ** shift;
        if (part < 128) return value;
      }
      throw Error("Invalid integer");
    }
    function advance(to) {
      if (to > run.ticks) return false;
      while (tick < to) {
        if (state.phase !== "playing") return false;
        stepGame(state, 1 / SURGE_HZ, input);
        state.events.length = 0;
        tick++;
      }
      return true;
    }
    const angleOK = a => a < 128 || a === 255;
    while (pos < data.length) {
      if (!advance(tick + integer()) || state.phase === "ended") return null;
      const op = byte();
      if (op === SURGE_OP.input) {
        const values = [byte(), byte(), byte(), byte()];
        if (values[0] > 64 || values[1] > 64 || !angleOK(values[2]) || values[3] > 1) return null;
        input = unpackControls(values);
      } else {
        const args = [];
        if (op === SURGE_OP.fire) { args.push(byte(), integer()); if (!angleOK(args[0])) return null; }
        else if ([SURGE_OP.upgrade, SURGE_OP.boss, SURGE_OP.resize].includes(op)) {
          args.push(byte()); if (args[0] > (op === SURGE_OP.resize ? 1 : 2)) return null;
        } else if (![SURGE_OP.dash, SURGE_OP.super, SURGE_OP.end].includes(op)) return null;
        surgeApply(state, op, args);
      }
      state.events.length = 0;
    }
    if (!advance(run.ticks) || state.phase !== "ended" || state.score !== run.score) return null;
    return { score: state.score, correct: state.hitsOk + state.bossesDefeated };
  } catch { return null; }
}
