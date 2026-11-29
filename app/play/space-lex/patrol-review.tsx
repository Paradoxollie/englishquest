"use client";

import { useState } from "react";
import { SpeakButton } from "@/components/play/game-screens";
import type { FamilyMemoryWord } from "@/lib/games/blaster-family-flight";

export function PatrolReview({ memory }: { memory: Record<string, FamilyMemoryWord> }) {
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const words = Object.values(memory).sort((a,b) => Number(b.missed && !b.associated) - Number(a.missed && !a.associated));
  const item = words[index];
  return <details className="pt-recall">
    <summary>Me tester sans chronomètre</summary>
    {item ? <div aria-live="polite">
      <small>Mot {index + 1} sur {words.length} · Retrouve l’anglais à voix haute.</small>
      <span className="pt-recall-tag" data-intruder={!item.belongs ? "true" : undefined}>
        {item.belongs ? `Groupe · ${item.group}` : `Hors groupe · ${item.group}`}
      </span>
      <p lang="fr">{item.word.fr}</p>
      {revealed && <div className="pt-recall-row">
        <p className="pt-recall-en" lang="en">{item.word.en}</p>
        <SpeakButton text={item.word.en} label="Audio" />
      </div>}
      <button type="button" onClick={() => {
        if (revealed) setIndex(index + 1);
        setRevealed(!revealed);
      }}>{revealed ? index === words.length - 1 ? "Terminer ma révision" : "Mot suivant" : "Voir l’anglais"}</button>
    </div> : <div><p>{words.length === 1 ? "Tu as revu le mot de ton vol." : `Tu as revu les ${words.length} mots de ton vol.`}</p>
      <button type="button" onClick={() => {setIndex(0);setRevealed(false);}}>Recommencer</button></div>}
  </details>;
}
