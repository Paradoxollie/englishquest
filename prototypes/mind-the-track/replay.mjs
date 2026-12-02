import { newRun, stepRun, togglePoint, boostTrain, useSignal, STEP } from "./engine.mjs";
import { LEVELS, MODES } from "./curriculum-bank.mjs";
import { heroById } from "./characters.mjs";

// A command is logged after its tick has advanced, before the next simulation step.
export function replayTrack(bank, input, seed) {
  if (!input || !Object.hasOwn(MODES,input.mode) || !Object.hasOwn(heroById,input.heroId) ||
      !Number.isInteger(input.level) || !LEVELS[input.level-1] ||
      (input.course !== null && (input.mode!=="grammar" || !Number.isInteger(input.course) ||
        bank.courses.find(c=>c.id===input.course)?.chapter!==input.level)) ||
      !Array.isArray(input.openings) || input.openings.length>50 ||
      input.openings.some(theme=>typeof theme!=="string" || theme.length>100) ||
      !Number.isSafeInteger(input.ticks) || input.ticks<0 || input.ticks>2*60*60*60 ||
      !Number.isSafeInteger(input.ms) || input.ms!==Math.round(input.ticks*STEP*1000) ||
      !Number.isSafeInteger(input.score) || input.score<0 ||
      !Array.isArray(input.events) || input.events.length>30000) return null;
  const state=newRun(bank,{...input,hero:input.heroId},seed);
  function advance(tick) {
    while(state.ticks<tick && !state.ended){stepRun(state);state.events.length=0;}
    return state.ticks===tick;
  }
  for(const entry of input.events) {
    if(!Array.isArray(entry) || entry.length!==3) return null;
    const [tick,kind,value]=entry;
    if(!Number.isSafeInteger(tick) || tick<state.ticks || tick>input.ticks || !Number.isSafeInteger(value) ||
       !advance(tick) || state.ended) return null;
    const applied=kind==="point"?togglePoint(state,value):kind==="boost"?boostTrain(state,value):
      kind==="signal" && value===0 && useSignal(state);
    if(!applied)return null;
  }
  if(!advance(input.ticks) || state.score!==input.score) return null;
  return {score:state.score,correct:state.correct,recordEligible:state.correct>0};
}
