"use client";

import { useSyncExternalStore } from "react";
import { LessonAudio } from "./lesson-audio";

type Mode = "listen" | "read";
const preferenceKey = "eq.course.listening-mode";
let sessionMode: Mode = "listen";

function getMode(): Mode {
  try {
    const saved = localStorage.getItem(preferenceKey);
    return saved === "listen" || saved === "read" ? saved : sessionMode;
  }
  catch { return sessionMode; }
}

function subscribe(notify: () => void) {
  window.addEventListener("storage", notify);
  window.addEventListener(preferenceKey, notify);
  return () => {
    window.removeEventListener("storage", notify);
    window.removeEventListener(preferenceKey, notify);
  };
}

function setMode(mode: Mode) {
  sessionMode = mode;
  try { localStorage.setItem(preferenceKey, mode); } catch { /* The choice still applies on this page. */ }
  window.dispatchEvent(new Event(preferenceKey));
}

export type ListeningActivityProps = {
  title: string;
  prompt: string;
  spokenPrompt?: string;
  tracks: { src: string; label: string }[];
  lines: { speaker: string; text: string }[];
  answer: string;
  answerLanguage?: "en" | "fr";
};

export function ListeningActivity({ title, prompt, spokenPrompt, tracks, lines, answer, answerLanguage = "en" }: ListeningActivityProps) {
  const preference = useSyncExternalStore(subscribe, getMode, () => "listen");
  const mode = tracks.length ? preference : "read";
  const transcript = lines.map((line, i) => <p key={i}><b>{line.speaker}</b> · <span lang="en">{line.text}</span></p>);
  return <section className="eq-lesson-practice" id="ecoute" aria-labelledby="titre-ecoute">
    <h2 id="titre-ecoute">À l’écoute ou à l’écrit</h2>
    <p>Les deux modes permettent de faire l’activité et de valider le cours.</p>
    <div className="my-3 flex flex-wrap gap-2" role="group" aria-label="Choisir le mode de l’activité">
      {([["listen", "Écouter"], ["read", "Lire sans son"]] as const).map(([value, label]) =>
        <button key={value} type="button" className={`eq-btn eq-btn-sm ${mode === value ? "eq-btn-primary" : "eq-btn-ghost"}`}
          aria-pressed={mode === value} disabled={value === "listen" && !tracks.length}
          onClick={() => setMode(value)}>{label}</button>)}
    </div>
    <h3 className="eq-h3">{title}</h3>
    <p>{mode === "listen" && spokenPrompt ? spokenPrompt : prompt}</p>
    {mode === "read" ? <div aria-label="Texte de l’activité">{transcript}</div> : <>
      {tracks.map(track => <div key={track.src} className="my-2">
        {tracks.length > 1 && <p>{track.label}</p>}
        <LessonAudio label={track.label} src={track.src} />
      </div>)}
      <details><summary>Lire la transcription anglaise</summary>{transcript}</details>
    </>}
    <details key={title}><summary>Comparer ma réponse</summary><p lang={answerLanguage}>{answer}</p></details>
  </section>;
}
