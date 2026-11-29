"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useClassActivity } from "@/components/classes/live-activity-context";
import { recordClassAnswer } from "@/components/classes/live-activity-events";
import { playSoundEffect } from "@/lib/games/audio";
import { SALVO_LEVELS } from "@/lib/games/blaster-cards";
import { patrolArt } from "@/lib/games/blaster-patrol-art";
import type { PatrolEvent } from "@/lib/games/blaster-patrol";
import { IMPACT_MS, SECTORS_PER_FLIGHT, WAVES_PER_SECTOR, salvoPoints } from "@/lib/games/blaster-salvo-rules";
import { advanceSalvo, escapeSalvo, fireSalvo, hitByMeteor, patrolHistory, patrolOrder, recordPatrolRecall, rememberPatrolTarget, type SalvoFlight } from "@/lib/games/blaster-salvos";
import { PatrolStage } from "./patrol-stage";

interface Props {
  initial: SalvoFlight;
  shipImage: string | null;
  missionTarget: number | null;
  onFinish: (flight: SalvoFlight) => void;
  onLeave: () => void;
}

export function BlasterSalvoFlight({ initial, shipImage, missionTarget, onFinish, onLeave }: Props) {
  const [flight, setFlight] = useState(initial);
  const [paused, setPaused] = useState(false);
  const [sound, setSound] = useState(false);
  const live = useRef(initial);
  const ended = useRef(false);
  const finishRef = useRef(onFinish);
  const classActivity = useClassActivity();
  const tier = SALVO_LEVELS.find(t => t.value === flight.level)!;
  const round = flight.rounds[flight.step];

  useEffect(() => { finishRef.current = onFinish; }, [onFinish]);
  useEffect(() => { if (round) rememberPatrolTarget(round.target); }, [round]);

  const finish = useCallback(() => {
    if (ended.current) return;
    ended.current = true;
    finishRef.current(live.current);
  }, []);
  const put = useCallback((next: SalvoFlight) => {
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
      put(hitByMeteor(before));
      if (sound) playSoundEffect("wrong", true);
      return;
    }
    const now = performance.now();
    const next = event.kind === "hit" ? fireSalvo(before, event.slot, now) : escapeSalvo(before, now);
    if (next === before) return;
    if (before.wrongSlots.length === 0) {
      recordClassAnswer(Boolean(next.impact?.correct));
      recordPatrolRecall(before.rounds[before.step], next.impact?.correct ? "clean" : "miss");
    }
    put(next);
    if (sound) playSoundEffect(next.impact?.correct ? "correct" : "wrong", true);
  }, [put, paused, sound]);

  useEffect(() => {
    if (paused) return;
    if (!flight.lives) {
      const timer = window.setTimeout(finish, 640);
      return () => clearTimeout(timer);
    }
    const impact = flight.impact;
    if (!impact || (!impact.correct && !impact.escaped)) return;
    const timer = window.setTimeout(() => {
      if (live.current.impact !== impact) return;
      const next = advanceSalvo(live.current, Math.max(impact.time + IMPACT_MS, performance.now()), patrolHistory());
      put(next);
      if (next.step === WAVES_PER_SECTOR) finish();
    }, IMPACT_MS);
    return () => clearTimeout(timer);
  }, [flight.impact, flight.lives, paused, finish, put]);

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
  const cue = patrolOrder(round);
  const orders = <div className="pt-brief" data-order-kind={round.kind}>
    <div className="pt-orders" id="pt-order" aria-live="polite" aria-atomic="true">
      <img src={patrolArt.pilot} width="46" height="49" alt="" />
      <div>
        <small>{cue.instruction}</small>
        <h2 lang={cue.lang} data-testid="game-prompt">{cue.text}</h2>
        {cue.detail && <p lang={cue.detailLang}>{cue.detail}</p>}
      </div>
      <span className="pt-language" aria-hidden="true">{cue.lang === "en" ? "EN" : "FR"}</span>
    </div>
    <div className="pt-radio" role="status" aria-live="polite">
      {flight.feedback ? <>
        <b>{flight.feedback.kind === "correct" ? "Bien vu" : flight.feedback.kind === "other" ? "Autre cible" : "À retenir"}</b>
        <span className="pt-pair"><strong lang="en">{flight.feedback.word.en}</strong><i aria-hidden="true"> = </i><span lang="fr">{flight.feedback.word.fr}</span></span>
      </> : flight.message || null}
    </div>
  </div>;

  return <section className="eq-game-play pt-flight">
    <header className="pt-hud">
      <div className="pt-callsign"><b>Lexicon Blaster</b>
        <small>{tier.cefr} · Secteur {flight.sector}/{SECTORS_PER_FLIGHT} · <span data-testid="flight-progress">Vague {flight.step + 1}/{WAVES_PER_SECTOR}</span></small>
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
        const buttons = event.currentTarget.querySelectorAll<HTMLButtonElement>("button:not(:disabled)");
        const first = buttons[0], last = buttons[buttons.length - 1];
        if (event.shiftKey && event.target === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && event.target === last) { event.preventDefault(); first.focus(); }
      }}>
      <h2>Vol en pause</h2>
      <p>Trois vies pour trois secteurs. Une collision ou une bonne cible qui s’échappe coûte une vie.</p>
      {missionTarget && <p>Objectif de la mission · {missionTarget} points</p>}
      <div className="pt-actions">
        <button autoFocus className="eq-btn eq-btn-primary" onClick={() => setPaused(false)}>Reprendre le vol</button>
        <button className="eq-btn eq-btn-ghost" aria-pressed={sound} onClick={() => setSound(!sound)}>Bruitages {sound ? "activés" : "coupés"}</button>
        {!classActivity && <button className="eq-btn eq-btn-ghost" onClick={finish}>Terminer et voir le bilan</button>}
        {!classActivity && !Object.keys(flight.memory).length && <button className="eq-btn eq-btn-ghost" onClick={onLeave}>Retour aux réglages</button>}
      </div>
    </section></div>}
  </section>;
}
