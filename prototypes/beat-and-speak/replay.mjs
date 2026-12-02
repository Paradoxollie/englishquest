import { SONG_META } from "./audio.mjs";
import { HEROES_BY_ID } from "./characters.mjs";
import {
  createGameState, endRunVoluntarily, getActiveWave, getWavesEncountered, getWordsCleared,
  setGameSongBpm, stepGame, triggerLaneSlash,
} from "./engine.mjs";
import { TRACKS_BY_ID } from "./phonology-bank.mjs";

/** @typedef {"song-rock" | "song-electro" | "song-rap" | "song-funk" | null} SoundcasterSong */
/** @typedef {[number, "tap", number] | [number, "song", SoundcasterSong] | [number, "offset", number]} SoundcasterEvent */
/**
 * @typedef {object} SoundcasterSubmission
 * @property {string} sessionId
 * @property {"ed-beatbox" | "stress-tap" | "silent-snipe" | "minimal-pairs"} trackId
 * @property {string} heroId
 * @property {SoundcasterSong} songId
 * @property {number} offsetMs
 * @property {number} ms Wall-clock duration, including pauses.
 * @property {number} playedMs Musical time in milliseconds, including completed loops.
 * @property {"hearts" | "cashout"} endReason
 * @property {number} score
 * @property {SoundcasterEvent[]} events Successful and incorrect strikes, song switches and calibration changes in input order.
 */

const TICKS_PER_SECOND = 60;
const MAX_SESSION_MS = 2 * 60 * 60 * 1000;
const CLOCK_TOLERANCE_MS = 3000;
export const MAX_SOUNDCASTER_EVENTS = 30000;
const SESSION_UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function seedFromSession(id) {
  return typeof id === "string" && SESSION_UUID.test(id) ? Number.parseInt(id.slice(0, 8), 16) || 1 : null;
}

function isSoundcasterSong(id) {
  return id === null || (typeof id === "string" && Object.hasOwn(SONG_META, id));
}

function isSoundcasterOffset(value) {
  return Number.isInteger(value) && value >= -120 && value <= 120;
}

/** Drive the same simulation from irregular media frames on a phone or from recorded inputs on the server. */
export function advanceSoundcaster(state, seconds) {
  const previousMs = state.playedMs || 0;
  if (state.phase !== "playing" || !Number.isFinite(seconds)) return previousMs;
  const ms = Math.max(previousMs, Math.round(seconds * 1000));
  const until = Math.floor(ms * TICKS_PER_SECOND / 1000);
  let tick = Math.round(state.songTimeSec * TICKS_PER_SECOND);
  while (tick < until && state.phase === "playing") {
    tick++;
    stepGame(state, 1 / TICKS_PER_SECOND, tick / TICKS_PER_SECOND);
  }
  // A backgrounded tab can wake well after the last heart was lost.
  state.playedMs = state.phase === "ended" ? Math.ceil(tick * 1000 / TICKS_PER_SECOND) : ms;
  return state.playedMs;
}

/**
 * Advance to atMs first. Taps return the engine's hit result. A settings change returns true.
 * A tap in empty space or too early does not alter any later outcome and can be omitted from the log.
 */
export function applySoundcasterCommand(state, type, value, atMs) {
  if (state.phase === "ended") return null;
  if (type === "song" && isSoundcasterSong(value)) {
    setGameSongBpm(state, value === null ? 0 : SONG_META[value].bpm);
    return true;
  }
  if (type === "offset" && isSoundcasterOffset(value)) {
    state.audioOffsetMs = value;
    return true;
  }
  if (type !== "tap" || state.phase !== "playing" || !Number.isInteger(value) || value < 0 ||
      value >= (getActiveWave(state)?.lanes ?? TRACKS_BY_ID[state.trackId].lanes)) return null;
  return triggerLaneSlash(state, value, atMs / 1000);
}

/** @param {SoundcasterSubmission} input */
export function replaySoundcaster(input) {
  if (!input || typeof input !== "object") return null;
  const seed = seedFromSession(input.sessionId);
  if (seed === null || typeof input.trackId !== "string" || !Object.hasOwn(TRACKS_BY_ID, input.trackId) ||
      typeof input.heroId !== "string" || !Object.hasOwn(HEROES_BY_ID, input.heroId) ||
      !isSoundcasterSong(input.songId) || !isSoundcasterOffset(input.offsetMs) ||
      !Number.isSafeInteger(input.ms) || input.ms < 0 || input.ms > MAX_SESSION_MS ||
      !Number.isSafeInteger(input.playedMs) || input.playedMs < 0 || input.playedMs > MAX_SESSION_MS ||
      input.playedMs > input.ms + CLOCK_TOLERANCE_MS ||
      !Number.isSafeInteger(input.score) || input.score < 0 ||
      (input.endReason !== "hearts" && input.endReason !== "cashout") ||
      !Array.isArray(input.events) || input.events.length > MAX_SOUNDCASTER_EVENTS) return null;

  const state = createGameState({
    seed, trackId: input.trackId, heroId: input.heroId,
    songBpm: input.songId === null ? 0 : SONG_META[input.songId].bpm,
    audioOffsetMs: input.offsetMs,
  });
  let lastMs = 0;
  for (const event of input.events) {
    if (!Array.isArray(event) || event.length !== 3) return null;
    const [atMs, type, value] = event;
    if (!Number.isSafeInteger(atMs) || atMs < lastMs || atMs > input.playedMs) return null;
    advanceSoundcaster(state, atMs / 1000);
    const result = applySoundcasterCommand(state, type, value, atMs);
    if (!result || (result !== true && !result.hit)) return null;
    lastMs = atMs;
    state.pendingEvents.length = 0;
  }
  if (advanceSoundcaster(state, input.playedMs / 1000) !== input.playedMs) return null;
  if (input.endReason === "cashout") endRunVoluntarily(state);
  if (state.phase !== "ended" || state.endReason !== input.endReason || state.score !== input.score) return null;
  const correct = getWordsCleared(state);
  return { score: state.score, correct, encountered: getWavesEncountered(state), recordEligible: correct > 0 };
}
