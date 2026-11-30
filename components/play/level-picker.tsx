"use client";

import { useId, useRef, type KeyboardEvent } from "react";
import { GAME_LEVELS, getGameLevelLabel, type GameLevel } from "@/lib/games/levels";

/**
 * Choix du niveau de vocabulaire sur l'écran de démarrage d'un jeu.
 * Un joueur connecté voit le niveau de son chapitre en cours, qu'il peut
 * changer pour la partie ; un invité commence au niveau Débutant.
 */
export function LevelPicker({
  value,
  onChange,
  suggested,
  label = "Niveau du vocabulaire",
}: {
  value: GameLevel;
  onChange: (level: GameLevel) => void;
  suggested: GameLevel | null;
  label?: string;
}) {
  const groupRef = useRef<HTMLDivElement>(null);
  const labelId = useId();
  const selected = GAME_LEVELS.find(level => level.value === value);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : event.key === "ArrowLeft" || event.key === "ArrowUp" ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const index = GAME_LEVELS.findIndex((level) => level.value === value);
    const next = GAME_LEVELS[(index + step + GAME_LEVELS.length) % GAME_LEVELS.length];
    onChange(next.value);
    window.requestAnimationFrame(() => {
      groupRef.current?.querySelector<HTMLButtonElement>(`[data-level="${next.value}"]`)?.focus();
    });
  };

  return (
    <div className="eq-level-picker">
      <p className="eq-level-picker-label">
        <span id={labelId}>{label}</span>
        <span className="launch-current-level">{selected?.label}</span>
      </p>
      <div
        ref={groupRef}
        className="eq-level-picker-row"
        role="radiogroup"
        aria-labelledby={labelId}
        onKeyDown={onKeyDown}
      >
        {GAME_LEVELS.map((level) => {
          const checked = level.value === value;
          return (
            <button
              key={level.value}
              type="button"
              role="radio"
              aria-checked={checked}
              aria-label={`${level.cefr} · ${level.label}`}
              tabIndex={checked ? 0 : -1}
              data-level={level.value}
              className="eq-level-chip"
              onClick={() => onChange(level.value)}
            >
              <b>{level.cefr}</b>
              <span>{level.label}</span>
            </button>
          );
        })}
      </div>
      {suggested && <p className="eq-level-picker-note">
        {suggested === value ? "C’est le niveau de ton chapitre en cours." : `Ton chapitre en cours correspond au niveau ${getGameLevelLabel(suggested)}.`}
      </p>}
    </div>
  );
}
