"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { useClassActivity } from "@/components/classes/live-activity-context";
import { recordClassAnswer } from "@/components/classes/live-activity-events";
import { playSoundEffect } from "@/lib/games/audio";
import { SALVO_LEVELS } from "@/lib/games/blaster-cards";
import { IMPACT_MS, RECALLS_PER_SECTOR, SHOTS_PER_SECTOR, salvoPoints } from "@/lib/games/blaster-salvo-rules";
import { advanceSalvo, answerRecall, currentRecall, fireSalvo, launchSalvo, nextRecall, type SalvoFlight } from "@/lib/games/blaster-salvos";
import { recentGameItems, rememberGameItem } from "@/lib/games/recent-items";

interface Props {
  initial: SalvoFlight;
  shipImage: string | null;
  missionTarget: number | null;
  onFinish: (flight: SalvoFlight) => void;
  onLeave: () => void;
}
function sentence(text: string) {
  const [before, term, after] = text.split(/\[([^\]]+)\]/);
  return term ? <>{before}<strong>{term}</strong>{after}</> : text;
}

export function BlasterSalvoFlight({ initial, shipImage, missionTarget, onFinish, onLeave }: Props) {
  const [flight, setFlight] = useState(initial);
  const live = useRef(initial);
  const [paused, setPaused] = useState(false);
  const [sound, setSound] = useState(false);
  const [typed, setTyped] = useState("");
  const [beam, setBeam] = useState({ x: 50, y: 50 });
  const stage = useRef<HTMLDivElement>(null);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const pauseButton = useRef<HTMLButtonElement>(null);
  const classActivity = useClassActivity();
  const round = flight.rounds[flight.step];
  const recall = currentRecall(flight);
  const isDocked = !round && !recall;
  const tier = SALVO_LEVELS.find(t => t.value === flight.level)!;
  const score = salvoPoints(flight.counts);
  const put = useCallback((next: SalvoFlight) => {
    live.current = next;
    setFlight(next);
  }, []);

  useEffect(() => { rememberGameItem("space-lex", flight.packKey); }, [flight.packKey]);
  const shoot = useCallback((slot: number) => {
    if (paused) return;
    const before = live.current;
    const next = fireSalvo(before, slot, performance.now());
    if (next === before) return;
    const box = buttons.current[slot]?.getBoundingClientRect();
    const board = stage.current?.getBoundingClientRect();
    if (box && board) setBeam({
      x: 100 * (box.left + box.width / 2 - board.left) / board.width,
      y: 100 * (box.top + box.height / 2 - board.top) / board.height,
    });
    put(next);
    if (before.wrongSlots.length === 0) recordClassAnswer(Boolean(next.impact?.correct));
    playSoundEffect(next.impact?.correct ? "correct" : "wrong", sound);
  }, [paused, put, sound]);

  useEffect(() => {
    const hit = flight.impact;
    if (!hit?.correct || paused) return;
    const id = window.setTimeout(() => {
      const current = live.current;
      if (current.impact === hit) put(advanceSalvo(current, Math.max(hit.time + IMPACT_MS, performance.now())));
    }, Math.max(0, hit.time + IMPACT_MS - performance.now()));
    return () => window.clearTimeout(id);
  }, [flight.impact, paused, put]);

  useEffect(() => {
    function keydown(e: KeyboardEvent) {
      if (e.altKey || e.ctrlKey || e.metaKey || e.repeat) return;
      if (e.key === "Escape") {
        e.preventDefault();
        setPaused(p => !p);
        return;
      }
      if (paused || !live.current.rounds[live.current.step] || (e.target instanceof HTMLElement &&
        ["INPUT", "SELECT", "TEXTAREA"].includes(e.target.tagName))) return;
      const digit = /^(?:Digit|Numpad)([123])$/.exec(e.code);
      if (digit) { e.preventDefault(); shoot(Number(digit[1]) - 1); return; }
      if (["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp"].includes(e.key)) {
        e.preventDefault();
        const slots = buttons.current.filter(b => b && b.getAttribute("aria-disabled") !== "true");
        const current = slots.findIndex(b => b === document.activeElement);
        const forward = e.key === "ArrowRight" || e.key === "ArrowDown";
        if (slots.length) slots[current < 0 ? (forward ? 0 : slots.length - 1) : (current + (forward ? 1 : -1) + slots.length) % slots.length]?.focus();
      }
    }
    window.addEventListener("keydown", keydown);
    return () => window.removeEventListener("keydown", keydown);
  }, [paused, shoot]);

  function submitRecall(answer: string | null) {
    const before = live.current;
    const next = answerRecall(before, answer);
    if (before === next || paused) return;
    put(next);
    recordClassAnswer(Boolean(next.recallResult));
    playSoundEffect(next.recallResult ? "correct" : "tick", sound);
  }
  function undock() {
    const next = launchSalvo(flight.level, recentGameItems("space-lex"), live.current);
    setTyped("");
    put(next);
  }
  const context = round?.kind === "french" ? round.target.word.example : undefined;
  const caption = round?.kind === "picture" ? "Vise l’objet" : round?.kind === "english" ? "Vise le mot anglais"
    : context ? "Vise le sens du passage en gras" : "Vise la traduction française";
  const targetName = round?.kind === "english" ? round.target.word.fr : round?.target.word.en;
  const textFor = (i: number) => round.kind === "english" ? round.choices[i].en : round.choices[i].fr;
  const longTargets = round && round.kind !== "picture" && round.choices.some((_, i) => textFor(i).length > 19);
  const sectorWords = flight.rounds.slice(0, 3).map(r => r.target.word);
  return <div className="eq-game-play eq-salvo">
    <header className="eq-salvo-hud">
      <div><b>Lexicon Blaster</b><span>{tier.cefr} · Secteur {flight.sector}</span></div>
      <strong aria-label={score + " points"}>{score.toLocaleString("fr-FR")} <small>pts</small></strong>
      <button type="button" ref={pauseButton} className="eq-salvo-pause" aria-expanded={paused}
        onClick={() => setPaused(!paused)}>{paused ? "Reprendre" : "Pause"}</button>
    </header>
    {paused ? <section className="eq-salvo-panel">
      <h2>Vol en pause</h2>
      <p>Trois cibles par salve. Touche celle que tu choisis, ou utilise les touches 1, 2 et 3.</p>
      <div className="eq-salvo-actions">
        <button className="eq-btn eq-btn-primary" onClick={() => {setPaused(false); pauseButton.current?.focus();}}>Reprendre le vol</button>
        <button className="eq-btn eq-btn-ghost" aria-pressed={sound} onClick={() => setSound(!sound)}>Bruitages {sound ? "activés" : "coupés"}</button>
        {!classActivity && (flight.counts.hits || flight.counts.recalls
          ? <button className="eq-btn eq-btn-ghost" onClick={() => onFinish(live.current)}>Terminer et garder mon score</button>
          : <button className="eq-btn eq-btn-ghost" onClick={onLeave}>Retour aux réglages</button>)}
      </div></section> : round ? <>
      <div className="eq-salvo-orders">
        <img src="/art/personnages/maya-visage.webp" alt="" width="58" height="58" />
        <div><small>{caption} <span>· {flight.step + 1}/{SHOTS_PER_SECTOR}</span></small>
          <h2 data-testid="game-prompt" lang={round.kind === "english" ? "fr" : "en"}>{context ? sentence(context) : targetName}</h2></div>
      </div>
      <div className="eq-salvo-sky" ref={stage} data-pictures={round.kind === "picture"} data-long={Boolean(longTargets)}>
        <span className="eq-salvo-planet" aria-hidden="true" />
        <div className="eq-salvo-formation" role="group" aria-label="Cibles de la salve">
          {round.choices.map((word, i) => {
            const hit = flight.impact?.correct && flight.impact.slot === i;
            const missed = flight.wrongSlots.includes(i);
            return <button key={flight.sector + "-" + flight.step + "-" + i} type="button"
              ref={elem => { buttons.current[i] = elem; }} data-testid="salvo-target" data-slot={i}
              aria-disabled={missed || Boolean(flight.impact?.correct)} aria-label={round.kind === "picture" ? "Cible " + (i + 1) + ", " + word.fr : undefined}
              className={"eq-salvo-target" + (hit ? " is-hit" : "") + (missed ? " is-spent" : "")}
              onClick={() => shoot(i)}>
              <span className="eq-salvo-cargo">
                {round.kind === "picture" ? <img src={word.art} alt="" draggable={false} /> : <span lang={round.kind === "english" ? "en" : "fr"}>{textFor(i)}</span>}
              </span><small aria-hidden="true">{missed ? "×" : i + 1}</small>
              {hit && <span className="eq-salvo-sparks" aria-hidden="true"><i/><i/><i/><i/></span>}
            </button>;
          })}
        </div>
        <img className="eq-salvo-rocket" src={shipImage || "/art/collection/vaisseau-comete.webp"} alt="" draggable={false}
          style={{ "--aim": (flight.impact ? (beam.x - 50) * .43 : 0) + "deg" } as CSSProperties} />
        {flight.impact && <svg key={flight.impact.time} className="eq-salvo-beam" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <line x1="50" y1="89" x2={beam.x} y2={beam.y} stroke="#ffb642" strokeWidth="6" vectorEffect="non-scaling-stroke"/>
          <line x1="50" y1="89" x2={beam.x} y2={beam.y} stroke="#fffae7" strokeWidth="2" vectorEffect="non-scaling-stroke"/>
        </svg>}
      </div>
      <div className="eq-salvo-log" role="status" aria-live="polite"><b>{flight.impact && !flight.impact.correct ? "À revoir" : "Radio"}</b>
        <span>{flight.message || "Choisis ta cible pour tirer."}</span></div>
    </> : recall ? <section className="eq-salvo-panel eq-salvo-recall">
      <p className="eq-salvo-section">Retour à bord · Rappel {flight.step - SHOTS_PER_SECTOR + 1}/{RECALLS_PER_SECTOR}</p>
      <h2>{recall.word.gap ? "Complète la nouvelle phrase" : "Retrouve le mot anglais"}</h2>
      {recall.word.art && <img className="eq-salvo-recall-object" src={recall.word.art} alt="" />}
      {recall.word.gap && <p className="eq-salvo-gap" lang="en">{recall.word.gap}</p>}
      <p className="eq-salvo-french">{recall.word.fr}</p>
      {flight.recallResult === null ? <form onSubmit={e => {e.preventDefault(); submitRecall(typed);}}>
        <label htmlFor="salvo-recall">Ta réponse en anglais</label>
        <input id="salvo-recall" lang="en" autoComplete="off" autoCorrect="off" autoCapitalize="none" spellCheck={false} maxLength={120}
          value={typed} onChange={e => setTyped(e.target.value)} enterKeyHint="done" />
        <div className="eq-salvo-actions"><button className="eq-btn eq-btn-primary" disabled={!typed.trim()}>Vérifier</button>
          <button type="button" className="eq-btn eq-btn-ghost" onClick={() => submitRecall(null)}>Voir la réponse</button></div>
      </form> : <div className="eq-salvo-answer"><p role="status"><b>{flight.recallResult ? "Retrouvé sans aide !" : "À retenir"}</b><br/>{flight.message}</p>
        <button className="eq-btn eq-btn-primary" onClick={() => {setTyped(""); put(nextRecall(live.current));}}>Continuer</button></div>}
    </section> : isDocked && <section className="eq-salvo-panel">
      <p className="eq-salvo-section">Escale {flight.sector}</p><h2>Les mots de ce secteur</h2>
      <ul className="eq-salvo-notebook">{sectorWords.map(w => <li key={w.en}><b lang="en">{w.en}</b><span>{w.fr}</span></li>)}</ul>
      <p>{flight.counts.recalled} / {flight.counts.recalls} rappels réussis sans aide depuis le décollage.
        {missionTarget ? " Objectif de mission : " + missionTarget + " points." : ""}</p>
      <div className="eq-salvo-actions">
        <button className="eq-btn eq-btn-primary" onClick={undock}>Secteur suivant</button>
        <button className="eq-btn eq-btn-ghost" onClick={() => onFinish(live.current)}>Terminer la sortie</button>
      </div>
    </section>}
  </div>;
}
