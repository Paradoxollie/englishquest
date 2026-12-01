"use client";

import { useId, useRef, type KeyboardEvent } from "react";
import { GAME_LEVELS, getGameLevelLabel, type GameLevel } from "@/lib/games/levels";

type LevelPickerProps<T extends number> = {
  value: T;
  onChange: (level: T) => void;
  suggested: GameLevel | null;
};

export function LevelPicker(props: LevelPickerProps<GameLevel>) {
  return <LevelChoices {...props} levels={GAME_LEVELS} />;
}

export function LevelChoices<T extends number>({ value, onChange, suggested, levels }: LevelPickerProps<T> & {
  levels: readonly { value: T; label: string; cefr: string }[];
}) {
  const groupRef = useRef<HTMLDivElement>(null);
  const labelId = useId();
  const selected = levels.find(level => level.value === value);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : event.key === "ArrowLeft" || event.key === "ArrowUp" ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const index = levels.findIndex((level) => level.value === value);
    const next = levels[(index + step + levels.length) % levels.length];
    onChange(next.value);
    window.requestAnimationFrame(() => {
      groupRef.current?.querySelector<HTMLButtonElement>(`[data-level="${next.value}"]`)?.focus();
    });
  };

  return (
    <div className="eq-level-picker">
      <div className="launch-level-heading">
        <p id={labelId} className="eq-level-picker-label">Choisis ton niveau d’anglais</p>
        {selected && <span className="launch-selection" aria-live="polite">{selected.label}</span>}
      </div>
      <div
        ref={groupRef}
        className="eq-level-picker-row"
        role="radiogroup"
        aria-labelledby={labelId}
        onKeyDown={onKeyDown}
      >
        {levels.map((level) => {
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
