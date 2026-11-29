"use client";

import { useState } from "react";
import type { SalvoMemory } from "@/lib/games/blaster-salvos";

export function PatrolReview({ memory }: { memory: Record<string, SalvoMemory> }) {
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const words = Object.values(memory).sort((a,b) => Number(b.missed && !b.associated) - Number(a.missed && !a.associated));
  const item = words[index];
  return <details className="pt-recall">
    <summary>Me tester sans chronomètre</summary>
    {item ? <div aria-live="polite">
      <small>Mot {index + 1} sur {words.length} · Retrouve l’anglais à voix haute.</small>
      <p lang="fr">{item.word.fr}</p>
      {revealed && <p className="pt-recall-en" lang="en">{item.word.en}</p>}
      <button type="button" onClick={() => {
        if (revealed) setIndex(index + 1);
        setRevealed(!revealed);
      }}>{revealed ? index === words.length - 1 ? "Terminer ma révision" : "Mot suivant" : "Voir l’anglais"}</button>
    </div> : <div><p>{words.length === 1 ? "Tu as revu le mot de ton vol." : `Tu as revu les ${words.length} mots de ton vol.`}</p>
      <button type="button" onClick={() => {setIndex(0);setRevealed(false);}}>Recommencer</button></div>}
  </details>;
}
