"use client";

import { courseNumberForDisplay } from "@/lib/courses/number";
import Link from "next/link";
import { Burst } from "@/components/comic/burst";
import { Mascot } from "@/components/comic/mascot";
import { useEffect, useId, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { useClassActivity } from "@/components/classes/live-activity-context";
import { GAME_MAX_GOLD, GOLD_PER_XP } from "@/lib/profile/economy";
import { wordAudioUrl } from "@/lib/games/word-recordings";
import {
  canSpeakEnglish,
  isSoundMuted,
  setSoundMuted,
  speakEnglish,
} from "@/lib/games/audio";
import { buildGameRewardDetail, dispatchReward, type RewardBadge } from "@/lib/profile/reward-events";
import { GameBackButton } from "./game-back-button";
import { CatalogueReturnLink } from "./catalogue-return-link";
import { LaunchDialog } from "./launch-dialog";

/* Écrans partagés par les jeux : démarrage, fin de partie, HUD. */

export type RewardSummary = {
  xpEarned: number;
  goldEarned: number;
  newLevel?: number | null;
  reduced?: boolean;
  breakdown?: {
    base: number;
    personalBest: number;
    globalBest: number;
  };
  playsUsedToday?: number;
  isNewPersonalBest?: boolean;
  isNewGlobalBest?: boolean;
  courseCompleted?: {
    courseNumber: number;
    courseTitle: string;
    rewards: { xp: number; gold: number };
    newLevel?: number | null;
  } | null;
  dailyChallenge?: {
    bonusGranted: boolean;
    xpBonus: number;
    goldBonus: number;
    dailyGoalReached: boolean;
    dailyPlayedGames?: string[];
    requiredGames?: string[];
    newLevel?: number | null;
  } | null;
  /** Badges obtenus grâce à cette partie. */
  newBadges?: RewardBadge[];
  /** Entraînement ciblé sur un cours (Grammar Rush ouvert avec ?cours=N). */
  practice?: {
    courseId: number;
    focusCorrect: number;
    target: number;
    starReached: boolean;
    newlyEarned: boolean;
  } | null;
};

type ScoreActionResultLike = {
  rewards?: {
    xpEarned: number;
    goldEarned: number;
    newLevel?: number;
    reduced?: boolean;
    breakdown?: { base: number; personalBest: number; globalBest: number };
    playsUsedToday?: number;
  };
  isNewPersonalBest?: boolean;
  isNewGlobalBest?: boolean;
  courseCompleted?: {
    courseNumber: number;
    courseTitle: string;
    rewards: { xp: number; gold: number };
    newLevel?: number | null;
  } | null;
  dailyChallenge?: {
    bonusGranted: boolean;
    xpBonus: number;
    goldBonus: number;
    dailyGoalReached: boolean;
    dailyPlayedGames?: string[];
    requiredGames?: string[];
    newLevel?: number | null;
  } | null;
  newBadges?: RewardBadge[];
  practice?: {
    courseId: number;
    focusCorrect: number;
    target: number;
    starReached: boolean;
    newlyEarned: boolean;
  } | null;
};

/** Normalise la réponse serveur de n'importe quel jeu vers RewardSummary. */
export function mapScoreResultToRewards(result: ScoreActionResultLike): RewardSummary {
  return {
    xpEarned: result.rewards?.xpEarned ?? 0,
    goldEarned: result.rewards?.goldEarned ?? 0,
    newLevel: result.rewards?.newLevel ?? null,
    reduced: result.rewards?.reduced,
    breakdown: result.rewards?.breakdown,
    playsUsedToday: result.rewards?.playsUsedToday,
    isNewPersonalBest: result.isNewPersonalBest,
    isNewGlobalBest: result.isNewGlobalBest,
    courseCompleted: result.courseCompleted
      ? {
          courseNumber: result.courseCompleted.courseNumber,
          courseTitle: result.courseCompleted.courseTitle,
          rewards: result.courseCompleted.rewards,
          newLevel: result.courseCompleted.newLevel,
        }
      : null,
    dailyChallenge: result.dailyChallenge ?? null,
    newBadges: result.newBadges ?? [],
    practice: result.practice ?? null,
  };
}

/** Compteur qui monte de 0 à la valeur en quelques dixièmes de seconde. */
function useCountUp(target: number, durationMs = 900) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || target <= 0) {
      setValue(target);
      return;
    }
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(target * eased));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, durationMs]);
  return value;
}

function RewardCounters({ xp, gold }: { xp: number; gold: number }) {
  const xpValue = useCountUp(xp);
  const goldValue = useCountUp(gold, 700);
  return (
    <>
      <div>
        <small>Expérience</small>
        <b className="eq-num">+ {xpValue} XP</b>
      </div>
      <div>
        <small>Or</small>
        <b className="eq-num">+ {goldValue}</b>
      </div>
    </>
  );
}

export function SoundToggleButton() {
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    setMuted(isSoundMuted());
  }, []);

  const toggle = () => {
    const next = setSoundMuted(!muted);
    setMuted(next);
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={!muted}
      aria-label={muted ? "Activer les effets sonores" : "Couper les effets sonores"}
      className={`eq-sound-btn ${muted ? "is-muted" : ""}`}
      title={muted ? "Activer les effets sonores (les voix restent actives)" : "Couper les effets sonores (les voix restent actives)"}
    >
      <svg
        viewBox="0 0 24 24"
        width="18"
        height="18"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
        {muted ? (
          <>
            <line x1="22" y1="9" x2="16" y2="15" />
            <line x1="16" y1="9" x2="22" y2="15" />
          </>
        ) : (
          <>
            <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
            <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
          </>
        )}
      </svg>
      <span>{muted ? "Effets coupés" : "Effets sonores"}</span>
    </button>
  );
}

// Playback support is fixed for the lifetime of the page.
const subscribeToPlaybackSupport = () => () => {};

export function SpeakButton({
  text,
  label = "Écouter",
  className = "",
  slow = false,
}: {
  text: string;
  label?: string;
  className?: string;
  slow?: boolean;
}) {
  const mp3Url = wordAudioUrl(text, slow);
  const supported = useSyncExternalStore(
    subscribeToPlaybackSupport,
    () => Boolean(mp3Url && typeof Audio !== "undefined") || canSpeakEnglish(),
    () => Boolean(mp3Url),
  );

  if (!supported || !text.trim()) {
    return null;
  }

  return (
    <button
      type="button"
      onClick={() => speakEnglish(text, { mp3Url })}
      className={`eq-speak-btn ${className}`.trim()}
      aria-label={`Écouter la prononciation anglaise de ${text}`}
      title="Écouter la prononciation anglaise"
    >
      <svg
        viewBox="0 0 24 24"
        width="16"
        height="16"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
        <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
      </svg>
      <span>{label}</span>
    </button>
  );
}

export function GameHud({
  children,
  onQuit,
  showSoundToggle = true,
}: {
  children: ReactNode;
  onQuit?: () => void;
  showSoundToggle?: boolean;
}) {
  const classActivity = useClassActivity();
  const showQuit = onQuit && !classActivity;
  return (
    <div className="eq-game-hud-wrap">
      <div className="eq-game-hud">{children}</div>
      {showSoundToggle || showQuit ? (
        <div className="eq-game-hud-actions">
          {showSoundToggle ? <SoundToggleButton /> : null}
          {showQuit ? <GameBackButton onBack={onQuit} /> : null}
        </div>
      ) : null}
    </div>
  );
}

export function HudStat({
  label,
  value,
  tone = "default",
  hint,
}: {
  label: string;
  value: ReactNode;
  tone?: "default" | "gold" | "mint" | "coral" | "cyan";
  hint?: string;
}) {
  return (
    <div className={`eq-game-stat is-${tone}`}>
      <small>{label}</small>
      <b className="eq-num">{value}</b>
      {hint ? <span>{hint}</span> : null}
    </div>
  );
}

export function TimeBar({ percent, low = false }: { percent: number; low?: boolean }) {
  return (
    <div className={`eq-game-timebar ${low ? "is-low" : ""}`} aria-hidden="true">
      <i style={{ width: `${Math.max(0, Math.min(100, percent))}%` }} />
    </div>
  );
}

export function GameStartPanel({ title, onStart, startDisabled = false, className = "", children }: {
  title: string;
  onStart: () => void;
  startDisabled?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const classActivity = useClassActivity();
  const startedForClass = useRef(false);
  useEffect(() => {
    if (classActivity && !startDisabled && !startedForClass.current) {
      startedForClass.current = true;
      onStart();
    }
  }, [classActivity, startDisabled, onStart]);
  if (classActivity) return <p role="status" className="eq-muted">Le jeu se prépare…</p>;
  return (
    <section className={`launch-panel ${className}`.trim()} aria-label={`Préparer la partie de ${title}`}>
      {children}
    </section>
  );
}

export function GameStartButton({ onStart, disabled = false, scroll = "smooth", describedBy, children }: {
  onStart: () => void;
  disabled?: boolean;
  scroll?: ScrollBehavior;
  describedBy?: string;
  children: ReactNode;
}) {
  return (
    <button type="button" className="launch-play" data-testid="game-start"
      disabled={disabled} aria-busy={disabled || undefined} aria-describedby={describedBy}
      onClick={() => {
        onStart();
        window.requestAnimationFrame(() => {
          const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : scroll;
          document.querySelector(".eq-game-main")?.scrollIntoView({ block: "start", behavior });
        });
      }}>
      {children}
    </button>
  );
}

export function GameStart({
  title,
  intro,
  rules,
  ready,
  children,
  onStart,
  startLabel = "Jouer",
  startDisabled = false,
  startScroll = "smooth",
}: {
  title: string;
  intro: string;
  rules: string[];
  ready: ReactNode;
  children?: ReactNode;
  onStart: () => void;
  startLabel?: string;
  /** Bouton inactif, par exemple pendant le chargement d'un dictionnaire. */
  startDisabled?: boolean;
  startScroll?: ScrollBehavior;
}) {
  const introId = useId();
  return (
    <GameStartPanel title={title} onStart={onStart} startDisabled={startDisabled} className="launch-layout">
      <div className="launch-brief">
        <div className="launch-intro">
          <h2>But du jeu</h2>
          <p id={introId}>{intro}</p>
        </div>
        {children && <div className="launch-settings">{children}</div>}
        <div className="launch-tools">
          <LaunchDialog label="Règles du jeu">
            <ul>{rules.map(rule => <li key={rule}>{rule}</li>)}</ul>
          </LaunchDialog>
        </div>
      </div>
      <section className="launch-ready" aria-label="Ta partie">
        <h2>Ta partie</h2>
        {ready}
        <GameStartButton onStart={onStart} disabled={startDisabled} scroll={startScroll} describedBy={introId}>
          {startLabel}
        </GameStartButton>
      </section>
    </GameStartPanel>
  );
}

export function GameEnd({
  title,
  score,
  scoreLabel = "points",
  lines,
  rewards,
  rewardStatus,
  rewardError,
  retryScore,
  missionReached,
  gameSlug,
  ratio,
  onReplay,
  children,
}: {
  title: string;
  score: ReactNode;
  scoreLabel?: string;
  lines?: string[];
  rewards: RewardSummary | null;
  rewardStatus?: "idle" | "saving" | "saved" | "error" | "guest";
  rewardError?: string | null;
  retryScore?: (() => void) | null;
  missionReached?: boolean | null;
  gameSlug?: string;
  /** Part de bonnes réponses (0 à 1) : règle le message de fin (« Bien joué », « Pas mal », « Continue »). */
  ratio?: number;
  onReplay: () => void;
  children?: ReactNode;
}) {
  const isZeroScore = score === 0 || score === "0";
  const classActivity = useClassActivity();
  const replayRef = useRef(onReplay);
  useEffect(() => { replayRef.current = onReplay; }, [onReplay]);
  useEffect(() => {
    if (!classActivity) return;
    const timer = setTimeout(() => replayRef.current(), 3200);
    return () => clearTimeout(timer);
  }, [classActivity]);
  const mood: "great" | "ok" | "low" =
    typeof ratio === "number" ? (ratio >= 0.7 ? "great" : ratio >= 0.4 ? "ok" : "low") : isZeroScore ? "low" : "great";
  // Une seule célébration par résultat enregistré (XP, or, niveau, badges, étoiles).
  const celebratedRef = useRef<RewardSummary | null>(null);
  useEffect(() => {
    if (!rewards || rewardStatus !== "saved" || celebratedRef.current === rewards) return;
    celebratedRef.current = rewards;
    dispatchReward(buildGameRewardDetail(rewards));
  }, [rewards, rewardStatus]);

  if (classActivity) {
    return <div className="eq-game-end" role="status">
      <h2 className="eq-h3">{title}</h2>
      {lines?.[0] && <p>{lines[0]}</p>}
      <p className="eq-muted">La manche continue. Une nouvelle partie va démarrer.</p>
    </div>;
  }
  return (
    <div className="eq-game-end eq-slam" data-testid="game-end">
      <div className="eq-game-end-head">
        <Mascot pose={mood === "low" ? "sam-oups" : "sam-bravo"} size={104} />
        <Burst color={mood === "low" ? "white" : "yellow"} className="eq-pop-in">
          {mood === "great" ? "Bien joué !" : mood === "ok" ? "Pas mal !" : "Continue, ça vient !"}
        </Burst>
        <div>
          <p className="eq-kicker">{title}</p>
          <p className="eq-game-end-score">
            {score} <span>{scoreLabel}</span>
          </p>
        </div>
      </div>
      {lines && lines.length > 0 ? (
        <ul className="eq-game-end-lines">
          {lines.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      ) : null}

      {rewardStatus === "guest" ? (
        <p className="eq-game-end-note">
          Avec un compte, tes prochaines parties peuvent te rapporter de l&apos;XP et des pièces d&apos;or pour ta collection.{" "}
          <Link prefetch={false} href="/recompenses" className="eq-text-link">
            Découvrir les récompenses
          </Link>{" · "}
          <Link prefetch={false} href="/auth/signup" className="eq-text-link">
            Créer un compte
          </Link>
        </p>
      ) : rewardStatus === "saving" && retryScore ? (
        <p className="eq-game-end-note is-error" role="status">
          La connexion a été interrompue. <button type="button" className="eq-text-link" onClick={retryScore}>Réessayer la sauvegarde</button>
        </p>
      ) : rewardStatus === "saving" ? (
        <p className="eq-game-end-note">Enregistrement du score…</p>
      ) : rewardStatus === "error" ? (
        <p className="eq-game-end-note is-error">
          {rewardError || "Le score n'a pas pu être enregistré. Réessaie dans un instant."}
        </p>
      ) : rewards ? (
        (() => {
          const dailyBonusXp = rewards.dailyChallenge?.bonusGranted ? rewards.dailyChallenge.xpBonus : 0;
          const dailyBonusGold = rewards.dailyChallenge?.bonusGranted ? rewards.dailyChallenge.goldBonus : 0;
          const missionXp = rewards.courseCompleted?.rewards.xp ?? 0;
          const missionGold = rewards.courseCompleted?.rewards.gold ?? 0;
          const totalXp = rewards.xpEarned + dailyBonusXp + missionXp;
          const totalGold = rewards.goldEarned + dailyBonusGold + missionGold;
          const reachedLevel =
            Math.max(
              0,
              rewards.newLevel ?? 0,
              rewards.dailyChallenge?.bonusGranted ? (rewards.dailyChallenge.newLevel ?? 0) : 0,
              rewards.courseCompleted?.newLevel ?? 0
            ) || null;
          const requiredDaily = rewards.dailyChallenge?.requiredGames ?? [];
          const playedDaily = rewards.dailyChallenge?.dailyPlayedGames ?? [];
          const dailyDoneCount = requiredDaily.filter((slug) => playedDaily.includes(slug)).length;
          const breakdown = rewards.breakdown;
          const parts: string[] = [];
          if (breakdown && breakdown.base > 0) {
            parts.push(`Partie : + ${breakdown.base} XP`);
          } else if (rewards.xpEarned > 0) {
            parts.push(`Partie : + ${rewards.xpEarned} XP${rewards.goldEarned > 0 ? `, + ${rewards.goldEarned} or` : ""}`);
          }
          if (breakdown?.globalBest) {
            parts.push(`Record du site : + ${breakdown.globalBest} XP, + 3 or`);
          } else if (breakdown?.personalBest) {
            parts.push(`Record personnel : + ${breakdown.personalBest} XP, + 1 or`);
          }
          if (dailyBonusXp > 0 || dailyBonusGold > 0) {
            parts.push(`Défi du jour : + ${dailyBonusXp} XP, + ${dailyBonusGold} or`);
          }
          if (rewards.courseCompleted && (missionXp > 0 || missionGold > 0)) {
            parts.push(`Mission ${courseNumberForDisplay(rewards.courseCompleted.courseNumber)} : + ${missionXp} XP, + ${missionGold} or`);
          }
          const baseXpForGoldHint = breakdown?.base ?? rewards.xpEarned;
          const xpMissingForGold =
            !rewards.reduced && rewards.xpEarned > 0 && rewards.goldEarned === 0 && baseXpForGoldHint < GOLD_PER_XP
              ? GOLD_PER_XP - baseXpForGoldHint
              : 0;

          return (
            <div className="eq-game-rewards">
              <RewardCounters xp={totalXp} gold={totalGold} />
              {rewards.isNewGlobalBest ? (
                <p className="eq-chip eq-chip-gold">Record du site</p>
              ) : rewards.isNewPersonalBest ? (
                <p className="eq-chip eq-chip-gold-soft">Record personnel</p>
              ) : null}
              {rewards.dailyChallenge?.bonusGranted ? (
                <p className="eq-chip eq-chip-mint">
                  Défi du jour réussi : + {rewards.dailyChallenge.xpBonus} XP, + {rewards.dailyChallenge.goldBonus} or
                </p>
              ) : requiredDaily.length > 0 && !rewards.dailyChallenge?.dailyGoalReached ? (
                <p className="eq-chip eq-chip-cyan">
                  Défi du jour : {dailyDoneCount} / {requiredDaily.length} jeux
                </p>
              ) : null}
              {parts.length > 0 ? (
                <p className="eq-game-end-note eq-game-reward-breakdown">{parts.join(" · ")}</p>
              ) : rewards.xpEarned === 0 ? (
                <p className="eq-game-end-note eq-game-reward-breakdown">
                  Aucune bonne réponse enregistrée : 0 XP et 0 or sur cette partie.
                </p>
              ) : null}
              {xpMissingForGold > 0 ? (
                <p className="eq-game-end-note eq-game-reward-breakdown">
                  L&apos;or de partie se débloque dès {GOLD_PER_XP} XP en une partie (1 or par palier de {GOLD_PER_XP} XP, jusqu&apos;à {GAME_MAX_GOLD}).
                </p>
              ) : null}
              {rewards.reduced ? (
                <p className="eq-game-end-note eq-game-reward-breakdown">
                  Après 5 parties sur ce jeu dans la journée ({rewards.playsUsedToday ? `${rewards.playsUsedToday}e partie` : "quota dépassé"}), les gains de partie sont réduits (1/4 d&apos;XP, 0 or ; les records et le défi du jour restent payés).
                </p>
              ) : rewards.playsUsedToday && rewards.playsUsedToday <= 5 ? (
                <p className="eq-game-end-note eq-game-reward-breakdown">
                  Plein tarif du jour sur ce jeu : {rewards.playsUsedToday} / 5 parties.
                </p>
              ) : null}
              {reachedLevel ? (
                <p className="eq-game-levelup eq-pop" role="status">
                  <b>Niveau {reachedLevel}</b> atteint.
                </p>
              ) : null}
              {totalXp > 0 || totalGold > 0 ? (
                <p className="eq-game-end-note eq-game-reward-breakdown">
                  <Link prefetch={false} href="/recompenses?vue=mes-objets" className="eq-text-link">Voir mes objets</Link>
                </p>
              ) : null}
              {rewards.newBadges && rewards.newBadges.length > 0 ? (
                <p className="eq-game-badges">
                  {rewards.newBadges.length > 1 ? "Badges débloqués : " : "Badge débloqué : "}
                  <b>{rewards.newBadges.map((badge) => badge.name).join(", ")}</b>.{" "}
                  <Link prefetch={false} href="/profile#badges">Voir mes badges</Link>
                </p>
              ) : null}
            </div>
          );
        })()
      ) : null}

      {rewards?.practice ? (
        <p className={`eq-game-practice${rewards.practice.starReached ? " is-earned" : ""}`}>
          {rewards.practice.starReached
            ? `Étoile d'entraînement gagnée pour le cours ${courseNumberForDisplay(rewards.practice.courseId)}.`
            : `Cours ${courseNumberForDisplay(rewards.practice.courseId)} : ${rewards.practice.focusCorrect} bonne${rewards.practice.focusCorrect > 1 ? "s" : ""} réponse${rewards.practice.focusCorrect > 1 ? "s" : ""} sur ses questions. Il en faut ${rewards.practice.target} dans une partie pour l'étoile d'entraînement.`}
        </p>
      ) : null}

      {rewards?.courseCompleted ? (
        <div className="eq-game-mission-done">
          <b>Mission {courseNumberForDisplay(rewards.courseCompleted.courseNumber)} validée.</b> {rewards.courseCompleted.courseTitle} :
          + {rewards.courseCompleted.rewards.xp} XP, + {rewards.courseCompleted.rewards.gold} or. La mission suivante est
          ouverte.
          <Link prefetch={false} href="/tous-les-cours/parcours" className="eq-btn eq-btn-gold eq-btn-sm">
            Voir la carte
          </Link>
        </div>
      ) : missionReached === false ? (
        <p className="eq-game-end-note">Objectif de mission pas encore atteint. Tu peux retenter tout de suite.</p>
      ) : null}

      {children}

      <div className="eq-game-end-actions">
        <button type="button" onClick={onReplay} className="eq-btn eq-btn-primary">
          Rejouer
        </button>
        {gameSlug && rewardStatus !== "guest" ? (
          <Link prefetch={false} href={`/leaderboard?game=${gameSlug}`} className="eq-btn eq-btn-ghost">
            Classement
          </Link>
        ) : null}
        <CatalogueReturnLink className="eq-btn eq-btn-ghost">
          Autres jeux
        </CatalogueReturnLink>
      </div>
    </div>
  );
}
