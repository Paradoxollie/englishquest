"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useClassActivity } from "@/components/classes/live-activity-context";
import { recordClassAnswer } from "@/components/classes/live-activity-events";
import { GameBackButton } from "@/components/play/game-back-button";
import { isSoundMuted, playSoundEffect, setSoundMuted } from "@/lib/games/audio";
import { SALVO_LEVELS } from "@/lib/games/blaster-levels";
import { patrolArt } from "@/lib/games/blaster-patrol-art";
import type { PatrolEvent } from "@/lib/games/blaster-patrol";
import { FORMATIONS_PER_GROUP, SECTORS_PER_FLIGHT, salvoPoints } from "@/lib/games/blaster-salvo-rules";
import { advanceFamilyFormation, focusLabels, markFamilyEncounter, rememberAnswer, rememberGroup, type FamilyFlight } from "@/lib/games/blaster-family-flight";
import { PatrolStage } from "./patrol-stage";

interface Props {
  initial: FamilyFlight;
  shipImage: string | null;
  missionTarget: number | null;
  onFinish: (flight: FamilyFlight) => void;
  onLeave: () => void;
}

export function BlasterSalvoFlight({ initial, shipImage, missionTarget, onFinish, onLeave }: Props) {
  const [flight, setFlight] = useState(initial);
  const [paused, setPaused] = useState(false);
  const [sound, setSound] = useState(() => !isSoundMuted());
  const [meteorAlert, setMeteorAlert] = useState(false);
  const live = useRef(initial);
  const ended = useRef(false);
  const finishRef = useRef(onFinish);
  const damageTimer = useRef<number | null>(null);
  const classActivity = useClassActivity();
  const tier = SALVO_LEVELS.find(t => t.value === flight.level)!;
  const round = flight.rounds[flight.index];

  useEffect(() => { finishRef.current = onFinish; }, [onFinish]);
  useEffect(() => { rememberGroup(round.group); }, [round.group]);
  useEffect(() => () => { if (damageTimer.current !== null) clearTimeout(damageTimer.current); }, []);

  const finish = useCallback(() => {
    if (ended.current) return;
    ended.current = true;
    finishRef.current(live.current);
  }, []);
  const put = useCallback((next: FamilyFlight) => {
    live.current = next;
    setFlight(next);
  }, []);
  const reactToFlight = useCallback((event: PatrolEvent) => {
    const before = live.current;
    if (paused || ended.current || before.lives <= 0) return;
    if (event.kind === "shot") {
      if (sound) playSoundEffect("tick", true);
      return;
    }
    if (event.kind === "damage") {
      put({...before, lives: Math.max(0, before.lives - 1)});
      setMeteorAlert(true);
      if (damageTimer.current !== null) clearTimeout(damageTimer.current);
      damageTimer.current = window.setTimeout(() => setMeteorAlert(false), 2200);
      if (sound) playSoundEffect("wrong", true);
      return;
    }
    if (!("slot" in event)) return;
    const current = before.rounds[before.index];
    const next = markFamilyEncounter(before, event.slot, event.kind === "escape");
    if (next === before) return;
    setMeteorAlert(false);
    const correct = next.counts.hits > before.counts.hits;
    recordClassAnswer(correct);
    rememberAnswer(current.group, current.choices[event.slot], correct);
    put(next);
    if (sound) playSoundEffect(correct ? "correct" : "wrong", true);
  }, [put, paused, sound]);

  useEffect(() => {
    if (paused) return;
    if (!flight.lives) {
      const timer = window.setTimeout(finish, 640);
      return () => clearTimeout(timer);
    }
    if (!flight.resolved) return;
    const timer = window.setTimeout(() => {
      const before = live.current;
      if (before.index === before.rounds.length - 1) finish();
      else put(advanceFamilyFormation(before));
    }, 1050);
    return () => clearTimeout(timer);
  }, [flight.resolved, flight.lives, paused, finish, put]);

  useEffect(() => {
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape" && !event.repeat && live.current.lives) {
        event.preventDefault();
        setPaused(value => !value);
      }
    }
    const hidden = () => { if (document.hidden && live.current.lives > 0) setPaused(true); };
    window.addEventListener("keydown", escape);
    document.addEventListener("visibilitychange", hidden);
    return () => {
      window.removeEventListener("keydown", escape);
      document.removeEventListener("visibilitychange", hidden);
    };
  }, []);

  if (!round) return null;
  const remaining = round.correctSlots.filter(slot => !flight.handled.includes(slot)).length;
  const waveInSector = flight.index % FORMATIONS_PER_GROUP + 1;
  const newSector = flight.sector > 1 && waveInSector === 1;
  const currentWaveWords = new Set(round.choices.map(w => w.en));
  const notebookExamples = [
    ...round.group.members.filter(w => !currentWaveWords.has(w.en)),
    ...round.group.members.filter(w => currentWaveWords.has(w.en)),
  ].slice(0, 4);
  const orders = <div className="pt-brief" data-order-kind={round.group.kind}>
    <div className="pt-orders" id="pt-order" key={round.group.id} data-sector-shift={newSector ? "true" : undefined} aria-live="polite" aria-atomic="true">
      <img src={patrolArt.pilot} width="46" height="49" alt="" />
      <div>
        <small>{newSector && <span className="pt-sector-tag">Secteur {flight.sector} · Nouveau groupe</span>}Vise tous les mots du groupe · {focusLabels[round.group.kind]}</small>
        <h2 lang="fr" data-testid="game-prompt">{round.group.titleFr}</h2>
        <p lang="en">{round.group.titleEn}</p>
      </div>
      <span className="pt-remaining">{remaining ? <><b>{remaining}</b> à trouver</> : "Vague terminée"}</span>
    </div>
    <div className="pt-radio" role="status" aria-live="polite">
      {meteorAlert ? <span className="pt-radio-alert">Impact météore · -1 coque</span>
        : flight.radio.length ? flight.radio.map((item,i) => <span className="pt-radio-item" key={i}>
          <b>{item.result === "hit" ? "✓" : item.result === "intruder" ? "Hors groupe" : "Échappé"}</b>{" "}
          <strong lang="en">{item.word.en}</strong> · <span lang="fr">{item.word.fr}</span>
        </span>) : <span>Les mots interceptés et leur traduction apparaissent ici.</span>}
    </div>
  </div>;

  return <section className="eq-game-play pt-flight" data-damage={meteorAlert ? "true" : undefined}>
    <header className="pt-hud">
      {!classActivity && !paused && <GameBackButton onBack={onLeave} />}
      <div className="pt-callsign"><b>Lexicon Blaster</b>
        <small>{tier.cefr} · Secteur {flight.sector}/{SECTORS_PER_FLIGHT} · <span data-testid="flight-progress">Vague {waveInSector}/{FORMATIONS_PER_GROUP}</span></small>
      </div>
      <div className="pt-meters">
        <span className="pt-life" aria-label={flight.lives + " vies"}><small>Coque</small><span aria-hidden="true">{[1,2,3].map(n => <i key={n} data-full={n <= flight.lives}>♥</i>)}</span></span>
        <span className="pt-score" aria-label={salvoPoints(flight.counts) + " points"}><small>Score</small><b>{String(salvoPoints(flight.counts)).padStart(4,"0")}</b></span>
      </div>
      <button className="pt-pause" aria-label={paused ? "Reprendre" : "Pause"} aria-expanded={paused} disabled={!flight.lives} onClick={() => setPaused(!paused)}>{paused ? "▶" : "Ⅱ"}</button>
    </header>
    <PatrolStage round={round} level={flight.level} sector={flight.sector} paused={paused || !flight.lives}
      shipImage={shipImage} orders={orders} onEvent={reactToFlight} />
    {paused && <div className="pt-curtain"><section className="pt-card" role="dialog" aria-label="Vol en pause" aria-modal="true"
      onKeyDown={event => {
        if (event.key !== "Tab") return;
        const buttons = event.currentTarget.querySelectorAll<HTMLElement>("button:not(:disabled),summary");
        const first = buttons[0], last = buttons[buttons.length - 1];
        if (event.shiftKey && event.target === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && event.target === last) { event.preventDefault(); first.focus(); }
      }}>
      <h2>Vol en pause</h2>
      <p>Groupe en cours · {round.group.titleFr}. {round.group.tip}</p>
      <details className="pt-carnet"><summary>Carnet du secteur · quatre exemples</summary>
        <ul>{notebookExamples.map(word => <li key={word.en}>
          <strong lang="en">{word.en}</strong> · <span lang="fr">{word.fr}</span>
        </li>)}</ul>
      </details>
      <p>Une collision coûte une vie. Si des mots du groupe s’échappent, tu perds au maximum une vie pour la vague.</p>
      {missionTarget && <p>Objectif de la mission · {missionTarget} points</p>}
      <div className="pt-actions">
        <button autoFocus className="eq-btn eq-btn-primary" onClick={() => setPaused(false)}>Reprendre le vol</button>
        <button className="eq-btn eq-btn-ghost" aria-pressed={sound} onClick={() => {
          const next = !sound;
          setSound(next);
          setSoundMuted(!next);
        }}>Bruitages {sound ? "activés" : "coupés"}</button>
        {!classActivity && <button className="eq-btn eq-btn-ghost" onClick={finish}>Terminer et voir le bilan</button>}
        {!classActivity && <GameBackButton onBack={onLeave} />}
      </div>
    </section></div>}
  </section>;
}
