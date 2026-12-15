"use client";

import { courseNumberForDisplay } from "@/lib/courses/number";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { MissionStarsLegend, MissionStarsRow } from "@/components/rewards/mission-stars";
import { CharacterFace } from "@/components/rewards/character-face";
import { OrnamentArt } from "@/components/rewards/ornament-art";
import type { EquippedOrnamentBadge } from "@/lib/shop/equipped-portrait";
import styles from "./guided-map.module.css";
import { CourseIllustration } from "@/components/courses/course-illustration";
import type { MissionSummary } from "@/lib/courses/mission-summary";
import type { CourseStatus } from "@/lib/courses/progress";
import { describeMissionStars, PRACTICE_STAR_TARGET, type MissionStars } from "@/lib/courses/stars";

export type MapNode = {
  courseId: number;
  title: string;
  objective: string;
  shortName: string;
  status: CourseStatus;
  /** Validé par le test de niveau, pas joué. */
  placed?: boolean;
  /** Étoiles du joueur connecté (null pour un invité). */
  stars?: MissionStars | null;
  /** Meilleur entraînement ciblé sur ce cours (bonnes réponses dans une partie). */
  practiceBest?: number;
  isCurrent: boolean;
  estimatedMinutes: number;
  rewardXp: number;
  rewardGold: number;
  gameName: string | null;
  gameSlug: string | null;
  challengeCompact: string | null;
};

export type MapChapter = {
  id: number;
  name: string;
  level: string;
  tagline: string;
  accent: string;
  gradient: [string, string];
  artSrc: string | null;
  completedCount: number;
  nodes: MapNode[];
  exam: { status: "locked" | "open" | "passed"; bestCorrect: number | null; total: number; rewardXp: number; rewardGold: number } | null;
};

export type MapMission = MissionSummary;

type AdventureMapProps = {
  chapters: MapChapter[];
  mission: MapMission | null;
  playerFaceUrl: string;
  playerOrnament: EquippedOrnamentBadge | null;
  isLoggedIn: boolean;
};

const ROW_HEIGHT = 96;
const TOP_PADDING = 96;
const BOTTOM_PADDING = 70;
const X_POSITIONS = [22, 50, 78, 50]; // pourcentages, route en lacets

function nodePosition(index: number) {
  return {
    x: X_POSITIONS[index % X_POSITIONS.length],
    y: TOP_PADDING + index * ROW_HEIGHT,
  };
}

function buildPath(points: { x: number; y: number }[]) {
  if (points.length === 0) {
    return "";
  }
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length; i += 1) {
    const prev = points[i - 1];
    const next = points[i];
    const midY = (prev.y + next.y) / 2;
    d += ` C ${prev.x} ${midY}, ${next.x} ${midY}, ${next.x} ${next.y}`;
  }
  return d;
}

function statusLabel(node: MapNode) {
  if (node.status === "completed") return node.placed ? "Acquise au test" : "Validée";
  if (node.isCurrent) return "En cours";
  if (node.status === "unlocked" || node.status === "in_progress") return "Ouverte";
  return "À venir";
}

export function AdventureMap({ chapters, mission, playerFaceUrl, playerOrnament, isLoggedIn }: AdventureMapProps) {
  const currentNode = useMemo(
    () => chapters.flatMap((chapter) => chapter.nodes).find((node) => node.isCurrent) ?? null,
    [chapters]
  );
  const lastNode = chapters.at(-1)?.nodes.at(-1);
  const playerCourseId = currentNode?.courseId ?? (lastNode?.status === "completed" ? lastNode.courseId : null);
  const mapRef = useRef<HTMLDivElement>(null);
  const [selectedId, setSelectedId] = useState<number | null>(currentNode?.courseId ?? null);
  const selected = chapters.flatMap((chapter) => chapter.nodes).find((node) => node.courseId === selectedId) ?? null;

  function showMission(courseId: number) {
    setSelectedId(courseId);
    requestAnimationFrame(() => {
      const panel = document.getElementById(`detail-mission-${courseId}`);
      panel?.focus({ preventScroll: true });
      panel?.scrollIntoView({ block: "center", behavior: "instant" });
    });
  }

  useEffect(() => {
    // The map can arrive after the browser has already looked for the chapter in the URL.
    function showLinkedChapter() {
      const hash = window.location.hash;
      if (/^#chapitre-\d+$/.test(hash)) {
        mapRef.current?.querySelector<HTMLElement>(hash)?.scrollIntoView({ block: "start", behavior: "instant" });
      }
    }
    const frame = window.requestAnimationFrame(showLinkedChapter);
    window.addEventListener("hashchange", showLinkedChapter);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("hashchange", showLinkedChapter);
    };
  }, []);

  /* La caméra glisse jusqu'à la mission en cours quand elle est hors de l'écran. */
  useEffect(() => {
    if (!currentNode || typeof window === "undefined") return;
    // Au tout début du parcours, l'en-tête montre déjà la mission et son bouton : on ne bouge pas.
    if (courseNumberForDisplay(currentNode.courseId) <= 2) return;
    if (window.location.hash !== "#mission-courante") return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setTimeout(() => {
      const target = mapRef.current?.querySelector<HTMLElement>("#mission-courante");
      if (!target) return;
      const rect = target.getBoundingClientRect();
      if (rect.top > window.innerHeight * 0.85 || rect.top < 0) {
        target.scrollIntoView({ block: "center", behavior: reduced ? "auto" : "smooth" });
      }
    }, 500);
    return () => window.clearTimeout(timer);
  }, [currentNode]);

  return (
    <div className="eq-map" ref={mapRef}>
      {chapters.map((chapter) => {
        const points = chapter.nodes.map((_, index) => nodePosition(index));
        const trackHeight = TOP_PADDING + Math.max(0, chapter.nodes.length - 1) * ROW_HEIGHT + BOTTOM_PADDING;
        const firstUpcoming = chapter.nodes.findIndex((node) => node.status !== "completed" && !node.isCurrent);
        const lastDoneIndex = firstUpcoming === -1 ? chapter.nodes.length - 1 : firstUpcoming - 1;
        const basePath = buildPath(points);
        const donePath = lastDoneIndex >= 0 ? buildPath(points.slice(0, lastDoneIndex + 1)) : "";
        const hasSelectedHere = selected ? chapter.nodes.some((node) => node.courseId === selected.courseId) : false;

        return (
          <section
            key={chapter.id}
            className="eq-map-chapter"
            style={
              {
                "--chapter-a": chapter.gradient[0],
                "--chapter-b": chapter.gradient[1],
                "--chapter-accent": chapter.accent,
              } as React.CSSProperties
            }
            aria-labelledby={`chapter-${chapter.id}`}
            id={`chapitre-${chapter.id}`}
          >
            <header className="eq-map-chapter-head">
              <div className="eq-map-chapter-text">
                <p className="eq-map-chapter-kicker">
                  Chapitre {chapter.id} · {chapter.level}
                </p>
                <h2 id={`chapter-${chapter.id}`} className="eq-map-chapter-title">
                  {chapter.name}
                </h2>
                <p className="eq-map-chapter-tagline">{chapter.tagline}</p>
                <div className="eq-map-chapter-progress">
                  <span className="eq-bar eq-bar-mint" aria-hidden="true">
                    <i style={{ width: `${chapter.nodes.length ? (chapter.completedCount / chapter.nodes.length) * 100 : 0}%` }} />
                  </span>
                  <span>
                    {chapter.completedCount} / {chapter.nodes.length}
                  </span>
                </div>
              </div>
              {chapter.artSrc ? (
                <div className="eq-map-vignette">
                  <Image src={chapter.artSrc} alt="" fill unoptimized sizes="(max-width: 640px) 40vw, 220px" className="object-cover" />
                </div>
              ) : null}
            </header>

            <div className={`eq-map-track ${styles.track}`} style={{ height: trackHeight }}>
              {chapter.artSrc && <Image src={chapter.artSrc} alt="" fill unoptimized sizes="(max-width: 760px) 100vw, 760px" className={styles.landscape} />}
              <div aria-hidden="true" className={styles.paper} />
              <svg
                className="eq-map-path"
                viewBox={`0 0 100 ${trackHeight}`}
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <path className={styles.routePaper} d={basePath} />
                <path className="eq-map-path-base" d={basePath} />
                {donePath ? <path className="eq-map-path-done" d={donePath} /> : null}
              </svg>

              {chapter.nodes.map((node, index) => {
                const { x, y } = points[index];
                const isSelected = selected?.courseId === node.courseId;
                // Étoiles visibles dès qu'une est gagnée, ou sur une mission validée en jouant.
                const showStars = Boolean(
                  node.stars && (node.stars.count > 0 || (node.status === "completed" && !node.placed))
                );
                return (
                  <div
                    key={node.courseId}
                    className={`eq-node-slot${showStars ? " has-stars" : ""}`}
                    style={{ left: `${x}%`, top: y }}
                    id={node.isCurrent ? "mission-courante" : undefined}
                  >
                    <button
                      type="button"
                      className={`eq-node is-${node.status} ${node.isCurrent ? "is-current" : ""}`}
                      id={`bouton-mission-${node.courseId}`}
                      onClick={() => showMission(node.courseId)}
                      aria-pressed={isSelected}
                      aria-controls={isSelected ? `detail-mission-${node.courseId}` : undefined}
                      aria-label={`Mission ${courseNumberForDisplay(node.courseId)}, ${node.title}, ${statusLabel(node)}${
                        showStars && node.stars ? `, ${describeMissionStars(node.stars)}` : ""
                      }`}
                    >
                      {node.courseId === playerCourseId ? (
                        <span className={`eq-node-player ${styles.player}`} aria-hidden="true">
                          <OrnamentArt item={playerOrnament} variant="leaderboard" />
                          <span className={styles.portrait}><CharacterFace src={playerFaceUrl} size={40} /></span>
                        </span>
                      ) : null}
                      <span className={styles.stampFace}><CourseIllustration course={node.courseId} /></span>
                      <span className={styles.number} aria-hidden="true">{node.status === "completed" ? "✓ " : ""}{courseNumberForDisplay(node.courseId)}</span>
                      {showStars && node.stars ? (
                        <span className="eq-node-stars" aria-hidden="true">
                          <MissionStarsRow stars={node.stars} />
                        </span>
                      ) : null}
                    </button>
                    <span className={`eq-node-label ${styles.label}`}>{node.shortName}</span>
                  </div>
                );
              })}
            </div>

            {chapter.exam ? (
              <div className="px-4 pb-4 md:px-6">
                <div className={`eq-map-exam is-${chapter.exam.status}`}>
                  <div>
                    <p className="eq-map-card-kicker">Examen du chapitre</p>
                    <p className="eq-map-exam-text">
                      {chapter.exam.status === "passed"
                        ? `Réussi, ${chapter.exam.bestCorrect} / ${chapter.exam.total}. Tu peux le repasser pour le score.`
                        : chapter.exam.status === "open"
                          ? `Les dix missions sont validées : quinze questions, + ${chapter.exam.rewardXp} XP et + ${chapter.exam.rewardGold} or à la réussite.`
                          : `S'ouvre quand les dix missions sont validées (${chapter.completedCount} / ${chapter.nodes.length}).`}
                    </p>
                  </div>
                  {chapter.exam.status !== "locked" ? (
                    <Link prefetch={false} href={`/examen/${chapter.id}`} className={`eq-btn ${chapter.exam.status === "open" ? "eq-btn-gold" : "eq-btn-ghost"} eq-btn-sm`}>
                      {chapter.exam.status === "open" ? "Passer l'examen" : "Repasser"}
                    </Link>
                  ) : null}
                </div>
              </div>
            ) : null}

            {hasSelectedHere && selected ? (
              <div className="px-4 pb-5 md:px-6">
                <div className="eq-map-card mx-auto" role="region" tabIndex={-1}
                  id={`detail-mission-${selected.courseId}`} aria-label={`Détail de la mission ${courseNumberForDisplay(selected.courseId)}`}>
                  <p className="eq-map-card-kicker">
                    Mission {courseNumberForDisplay(selected.courseId)} · {statusLabel(selected)}
                  </p>
                  <p className="eq-map-card-title">{selected.title}</p>
                  <p className="eq-map-card-note">{selected.objective}</p>
                  {selected.stars && !selected.placed ? (
                    <MissionStarsLegend
                      stars={selected.stars}
                      practiceBest={selected.practiceBest ?? 0}
                      practiceTarget={PRACTICE_STAR_TARGET}
                    />
                  ) : null}
                  <div className="eq-map-card-chips">
                    <span className="eq-chip eq-chip-muted">{selected.estimatedMinutes} min</span>
                    <span className="eq-chip eq-chip-gold-soft">
                      + {selected.rewardXp} XP, + {selected.rewardGold} or
                    </span>
                    {selected.gameName ? (
                      <span className="eq-chip eq-chip-cyan">
                        {selected.gameName}
                        {selected.challengeCompact ? `, ${selected.challengeCompact}` : ""}
                      </span>
                    ) : null}
                  </div>

                  {selected.isCurrent && mission ? (
                    <>
                      <ol className="eq-map-steps">
                        <li className={mission.readingDone ? "is-done" : "is-now"}>Lire le cours</li>
                        <li className={mission.quizDone ? "is-done" : mission.readingDone ? "is-now" : ""}>
                          {mission.quizLabel}
                        </li>
                        <li>{mission.gameLabel}</li>
                      </ol>
                      <p className="eq-map-card-note">{mission.note}</p>
                      <div className="eq-map-card-actions">
                        <Link prefetch={false} href={mission.cta.href} className={`eq-btn eq-btn-${mission.cta.tone}`}>
                          {mission.cta.label}
                        </Link>
                        {mission.secondary ? (
                          <Link prefetch={false} href={mission.secondary.href} className="eq-btn eq-btn-ghost">
                            {mission.secondary.label}
                          </Link>
                        ) : null}
                      </div>
                    </>
                  ) : (
                    <>
                      <p className="eq-map-card-note">
                        {selected.status === "completed"
                          ? selected.placed
                            ? "Acquise au test de niveau. Le cours reste lisible si tu veux vérifier un point."
                            : "Mission validée. Tu peux relire le cours ou t'entraîner encore sur la notion."
                          : isLoggedIn
                            ? "Le cours se lit librement. Il deviendra ta mission quand les précédentes seront validées."
                            : "Tu peux ouvrir ce cours et réussir son quiz pour le retrouver sur ta carte."}
                      </p>
                      <div className="eq-map-card-actions">
                        <Link prefetch={false} href={`/cours/${selected.courseId}`} className="eq-btn eq-btn-ghost">
                          {selected.status === "completed" ? "Relire le cours" : "Lire en révision libre"}
                        </Link>
                        {selected.gameSlug ? (
                          <Link prefetch={false} href={`/play/${selected.gameSlug}?cours=${selected.courseId}`} className="eq-btn eq-btn-ghost">
                            S&apos;entraîner sur la notion
                          </Link>
                        ) : null}
                      </div>
                    </>
                  )}
                  <button type="button" className="eq-text-link mt-3"
                    onClick={() => document.getElementById(`bouton-mission-${selected.courseId}`)?.focus()}>
                    Revenir aux missions
                  </button>
                </div>
              </div>
            ) : null}
          </section>
        );
      })}
    </div>
  );
}
