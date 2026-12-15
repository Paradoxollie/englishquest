"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import type { LessonVideos } from "@/lib/courses/lesson-videos";
import styles from "./lesson-video-player.module.css";

const formats = [
  { key: "lesson", title: "Cours complet" },
  { key: "review", title: "Révision express" },
  { key: "challenge", title: "Mini-défi" },
] as const;
type Format = (typeof formats)[number];

function timestamp(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

export function LessonVideoPlayer({ videos }: { videos: LessonVideos }) {
  const panel = useRef<HTMLDialogElement>(null);
  const [format, setFormat] = useState<Format>(formats[0]);
  const [playing, setPlaying] = useState(false);
  const [start, setStart] = useState(0);
  const current = videos[format.key];
  const portrait = format.key === "challenge";
  const directUrl = portrait
    ? `https://www.youtube.com/shorts/${current.id}`
    : `https://www.youtube.com/watch?v=${current.id}${start ? `&t=${start}s` : ""}`;

  function choose(choice: Format) {
    setFormat(choice);
    setStart(0);
    setPlaying(false);
    panel.current?.showModal();
  }

  function enablePlayer() {
    // Une seule source de son, y compris si un exemple audio était encore en cours.
    panel.current?.closest("article")?.querySelectorAll("audio").forEach(audio => audio.pause());
    window.speechSynthesis?.cancel();
    panel.current?.focus();
    setPlaying(true);
  }

  return (
    <section id="videos" aria-labelledby="video-title" className={styles.section}>
      <div className={styles.heading}>
        <h2 id="video-title"><small>Partie 1</small>En vidéo ou à l’écrit ?</h2>
        <a className={styles.read} href="#lecon">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 6C9 4 5 4 2 5v14c3-1 7-1 10 1 3-2 7-2 10-1V5c-3-1-7-1-10 1Zm0 0v14" />
          </svg>
          Lire le cours
        </a>
      </div>
      <p className={styles.guide}>
        Regarde la leçon expliquée en français ou lis-la à ton rythme. Le quiz est le même.
      </p>
      <div className={styles.choices}>
        {formats.map(choice => {
          const video = videos[choice.key];
          return (
            <button type="button" className={styles.choice} key={choice.key}
              aria-haspopup="dialog" onClick={() => choose(choice)}>
              <Image src={video.poster} alt="" width={640} height={360} unoptimized />
              <span className={styles.caption}>
                <span className={styles.playIcon} aria-hidden="true" />
                <span>{choice.key === "lesson" ? "Regarder le cours" : choice.title}</span>
                <time dateTime={`PT${video.duration}S`}>{timestamp(video.duration)}</time>
              </span>
            </button>
          );
        })}
      </div>
      <div className={styles.source}>
        <span>Vidéos sous-titrées</span>
        <a href={`https://www.youtube.com/playlist?list=${videos.playlistId}`}
          target="_blank" rel="noopener noreferrer">
          Playlist YouTube <span aria-hidden="true">↗</span>
        </a>
      </div>

      <dialog ref={panel} className={styles.panel} aria-labelledby="video-dialog-title"
        data-playing={playing} data-portrait={portrait}
        onClose={() => setPlaying(false)}>
        <div className={styles.toolbar}>
          <h3 id="video-dialog-title">{format.title} · {timestamp(current.duration)}</h3>
          <button type="button" className={styles.close} onClick={() => panel.current?.close()}>
            Fermer <span aria-hidden="true">×</span>
          </button>
        </div>

        {current.chapters && (
          <label className={styles.chapters}>
            Chapitre
            <select value={start} onChange={event => setStart(Number(event.target.value))}>
              {current.chapters.map(([at, label]) => (
                <option key={at} value={at}>{timestamp(at)} · {label}</option>
              ))}
            </select>
          </label>
        )}

        {playing && <p className={styles.hint} role="status">Appuie sur ▶ dans le lecteur YouTube pour commencer.</p>}
        {playing ? (
          <iframe
            className={styles.player}
            key={current.id + "-" + start}
            title={format.title + " · English Quest"}
            src={`https://www.youtube-nocookie.com/embed/${current.id}?playsinline=1&rel=0&hl=fr&cc_lang_pref=fr&start=${start}`}
            referrerPolicy="strict-origin-when-cross-origin"
            allow="encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
          />
        ) : (
          <div className={styles.preview}>
            <p className={styles.objective}>{current.objective}</p>
            <p>
              Avec ton accord, YouTube charge son lecteur et peut utiliser des traceurs pour mesurer
              les vues et diffuser des publicités. Ferme le lecteur pour retirer ton accord.
              Tu peux lire le cours et faire le quiz sans YouTube.{" "}
              <a href="https://policies.google.com/privacy?hl=fr" target="_blank" rel="noopener noreferrer">
                Confidentialité Google
              </a>
            </p>
            <div className={styles.actions}>
              <button type="button" onClick={enablePlayer}>Activer YouTube</button>
              <button type="button" onClick={() => panel.current?.close()}>Continuer sans vidéo</button>
            </div>
          </div>
        )}

        <div className={styles.links}>
          <a href={directUrl} target="_blank" rel="noopener noreferrer">
            Voir sur YouTube <span aria-hidden="true">↗</span>
          </a>
          <a href="#entrainement" onClick={() => panel.current?.close()}>S’entraîner</a>
          <a href="#validation" onClick={() => panel.current?.close()}>Aller au quiz →</a>
        </div>
      </dialog>
    </section>
  );
}
