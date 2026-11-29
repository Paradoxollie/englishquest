// The browser and score verifier draw the same campaign from its server-issued ID.
export function arenaSessionRng(sessionId) {
  let state = 2166136261;
  for (const character of sessionId) {
    state = Math.imul(state ^ character.charCodeAt(0), 16777619);
  }
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}
