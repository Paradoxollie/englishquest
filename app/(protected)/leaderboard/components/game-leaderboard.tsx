"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { LeaderboardAvatar } from "@/components/play/leaderboard-avatar";
import {
  formatLeaderboardScore, getGameLeaderboardMeta, getModeLeaderboard,
} from "@/lib/games/leaderboard-config";
import { getGameLeaderboard, type LeaderboardData } from "../actions";

export interface LeaderboardGameInfo {
  slug: string;
  name: string;
  description: string | null;
}

export function GameLeaderboard({
  games,
  currentUserId,
  initialSlug,
  initialDifficulty,
  initialMode,
  initialData,
  compact = false,
}: {
  games: LeaderboardGameInfo[];
  currentUserId?: string;
  initialSlug?: string;
  initialDifficulty?: string;
  initialMode?: string;
  initialData?: LeaderboardData;
  compact?: boolean;
}) {
  const initialGame =
    games.find((game) => game.slug === initialSlug) ?? games[0] ?? null;

  const [selectedSlug, setSelectedSlug] = useState<string>(initialGame?.slug ?? "");
  const selectedGame = games.find((game) => game.slug === selectedSlug) ?? games[0] ?? null;

  const meta = getGameLeaderboardMeta(selectedGame?.slug ?? "");
  const initialBoard = getModeLeaderboard(initialGame?.slug ?? "", initialDifficulty, initialMode);
  const [chosenMode, setMode] = useState<string>(initialBoard?.mode ?? "");
  const [selectedBucketKey, setSelectedBucketKey] = useState<string>(
    initialBoard?.bucket.key ??
      meta.buckets.find((bucket) => (bucket.difficulty ?? bucket.key) === initialDifficulty)?.key ?? meta.buckets[0]?.key ?? "all"
  );
  const modeBoard = getModeLeaderboard(selectedSlug, selectedBucketKey, chosenMode);
  const mode = modeBoard?.mode;
  const modeOptions = modeBoard?.modes;
  const cacheKey = modeBoard ? `${selectedSlug}/${mode}/${selectedBucketKey}` : selectedSlug;
  const [cache, setCache] = useState<Record<string, LeaderboardData>>(() =>
    initialData?.slug ? { [cacheKey]: initialData } : {}
  );
  const [revision, setRevision] = useState(0);
  const activeData = cache[cacheKey];
  useEffect(() => {
    if (!selectedSlug || activeData) return;

    let cancelled = false;
    getGameLeaderboard(selectedSlug, selectedBucketKey, mode)
      .then((data) => {
        if (!cancelled) {
          setCache((prev) => ({ ...prev, [cacheKey]: data }));
        }
      })
      .catch(() => {
        if (!cancelled) {
          setCache((prev) => ({ ...prev, [cacheKey]: { slug: selectedSlug, buckets: {} } }));
        }
      });

    return () => {
      cancelled = true;
    };
  }, [selectedSlug, cacheKey, activeData, mode, selectedBucketKey, revision]);

  useEffect(() => {
    if (!compact || !modeOptions) return;
    function scoreSaved(event: Event) {
      const detail = (event as CustomEvent).detail;
      const level = meta.buckets.find(bucket => bucket.cefrLevel === detail?.level);
      if (!level || !modeOptions || !Object.hasOwn(modeOptions, detail.mode)) return;
      setMode(detail.mode);
      setSelectedBucketKey(level.key);
      setRevision(value => value + 1);
      setCache(prev => {
        const next = { ...prev };
        delete next[`${selectedSlug}/${detail.mode}/${level.key}`];
        return next;
      });
    }
    const eventType = `eq-${selectedSlug}-score-saved`;
    window.addEventListener(eventType, scoreSaved);
    return () => window.removeEventListener(eventType, scoreSaved);
  }, [compact, modeOptions, meta.buckets, selectedSlug]);

  useEffect(() => {
    if (!selectedGame || compact) return;
    const url = new URL(window.location.href);
    url.searchParams.set("game", selectedGame.slug);
    const bucket = meta.buckets.find((entry) => entry.key === selectedBucketKey);
    if (mode) {
      if (meta.hasDifficultyTabs) url.searchParams.set("difficulty", selectedBucketKey);
      else url.searchParams.delete("difficulty");
      url.searchParams.set("mode", mode);
    } else {
      url.searchParams.delete("mode");
      if (bucket?.difficulty) url.searchParams.set("difficulty", bucket.difficulty);
      else if (bucket?.cefrLevel) url.searchParams.set("difficulty", bucket.key);
      else url.searchParams.delete("difficulty");
    }
    if (url.href !== window.location.href) window.history.replaceState(null, "", url);
  }, [selectedGame, meta.buckets, meta.hasDifficultyTabs, selectedBucketKey, compact, mode]);

  if (games.length === 0) {
    return (
      <div className="eq-card">
        <p className="eq-muted">Aucun jeu disponible pour le moment.</p>
      </div>
    );
  }

  const activeBucket = meta.buckets.find((bucket) => bucket.key === selectedBucketKey) ?? meta.buckets[0];
  const standings = activeBucket ? activeData?.buckets[activeBucket.key] : undefined;
  const entries = standings?.entries ?? [];
  const loading = Boolean(selectedGame && !activeData);
  const myRank = standings?.myRank ?? null;
  const totalPlayers = standings?.totalPlayers ?? 0;
  const personalBest = standings?.personalBest ?? null;

  return (
    <div className={compact ? undefined : "eq-board"}>
      {!compact && <div className="eq-board-tabs" role="tablist" aria-label="Jeu">
        {games.map((game) => (
          <button
            key={game.slug}
            type="button"
            role="tab"
            aria-selected={selectedGame?.slug === game.slug}
            onClick={() => {
              if (game.slug !== selectedSlug) {
                setSelectedSlug(game.slug);
                setSelectedBucketKey(getGameLeaderboardMeta(game.slug).buckets[0]?.key ?? "all");
              }
            }}
            className={`eq-board-tab${selectedGame?.slug === game.slug ? " is-active" : ""}`}
          >
            {game.name}
          </button>
        ))}
      </div>}

      {selectedGame ? (
        <section className={compact ? "eq-card eq-game-board" : "eq-card eq-board-panel"} aria-label={compact ? "Classement" : undefined} aria-live="polite">
          {compact ? <div className="flex flex-wrap items-center justify-between gap-2">
            <h3>Classement</h3>
            <Link prefetch={false} href={`/leaderboard?game=${selectedSlug}&difficulty=${selectedBucketKey}&mode=${mode}`} className="eq-text-link text-xs">Tout voir →</Link>
          </div> : <div className="eq-board-head">
            <div>
              <h2 className="eq-h3">{selectedGame.name}</h2>
              {selectedGame.description ? <p className="eq-muted">{selectedGame.description}</p> : null}
            </div>
            <Link prefetch={false} href={`/play/${selectedGame.slug}`} className="eq-btn eq-btn-primary eq-btn-sm">
              Jouer
            </Link>
          </div>}

          {modeBoard && <label className="flex flex-wrap items-center gap-2 text-sm">
            {modeBoard.label}
            <select className="eq-input min-w-0 max-w-full" value={mode}
              onChange={event => setMode(event.target.value)}>
              {Object.entries(modeBoard.modes).map(([value, label]) => <option value={value} key={value}>{label}</option>)}
            </select>
          </label>}
          {meta.hasDifficultyTabs ? (
            <div className="eq-board-difficulty" role="tablist" aria-label={modeBoard ? "Niveau d’anglais" : "Difficulté"}>
              {meta.buckets.map((bucket) => (
                <button
                  key={bucket.key}
                  type="button"
                  role="tab"
                  aria-selected={activeBucket?.key === bucket.key}
                  onClick={() => setSelectedBucketKey(bucket.key)}
                  className={`eq-chip ${activeBucket?.key === bucket.key ? "eq-chip-cyan" : "eq-chip-muted"}`}
                >
                  {bucket.label}
                </button>
              ))}
            </div>
          ) : null}

          {selectedSlug === "word-run" && <p className="eq-muted text-sm">Attrape une bonne lettre ou choisis une réponse juste pour entrer au classement.</p>}
          {selectedSlug === "hero-surge" && <p className="eq-muted text-sm">Touche une bonne cible ou réponds juste à un boss pour entrer au classement de ton niveau.</p>}
          {selectedSlug === "mind-the-track" && <p className="eq-muted text-sm">Aiguille au moins un train vers le bon quai pour entrer au classement de ta compétence et de ton niveau.</p>}
          {selectedSlug === "brewmaster" && <p className="eq-muted text-sm">Sers au moins une commande pour entrer au classement de ton atelier et de ton niveau de départ.</p>}
          {selectedSlug === "soundcaster" && <p className="eq-muted text-sm">Brise au moins un sceau pour inscrire ton score au classement de cette salle.</p>}

          {!loading && currentUserId && personalBest != null ? (
            <p className="eq-game-board-me">
              Ton record : <b className="eq-num">{formatLeaderboardScore(meta.format, personalBest)}</b>
              {myRank != null && totalPlayers > 0 ? (
                <span className="eq-muted">
                  {" "}
                  · {myRank}
                  {myRank === 1 ? "re" : "e"} place sur {totalPlayers}
                </span>
              ) : null}
            </p>
          ) : null}

          {loading ? (
            <p className="eq-muted eq-board-empty">Chargement du classement…</p>
          ) : entries.length === 0 ? (
            <p className="eq-muted eq-board-empty">
              Aucun score enregistré{meta.hasDifficultyTabs ? " pour cette catégorie" : ""}. Sois le premier.
            </p>
          ) : (
            <ol className="eq-board-list">
              {entries.map((entry) => (
                <li
                  key={entry.user_id}
                  className={`eq-board-row${compact ? " is-compact" : ""}${entry.user_id === currentUserId ? " is-me" : ""}${entry.rank <= 3 ? ` is-top-${entry.rank}` : ""}${entry.equipped_ornament ? " has-ornament" : ""}`}
                >
                  <span className="eq-board-rank">{entry.rank}</span>
                  <span className="eq-board-avatar">
                    <LeaderboardAvatar
                      equippedAvatar={entry.equipped_avatar ?? null}
                      equippedBackground={entry.equipped_background ?? null}
                      equippedOrnament={entry.equipped_ornament ?? null}
                      size={compact ? 34 : 44}
                    />
                  </span>
                  <span className="eq-board-name">
                    <b>
                      {entry.username}
                      {entry.user_id === currentUserId ? <span className="eq-league-you"> (toi)</span> : null}
                    </b>
                    <span className="eq-board-meta">
                      <small>
                        {entry.equipped_title ? `${entry.equipped_title.name} · ` : ""}
                        {entry.games_played} partie{entry.games_played > 1 ? "s" : ""}
                      </small>
                      {entry.equipped_ornament ? (
                        <span className="eq-ornament-tag">{entry.equipped_ornament.name}</span>
                      ) : null}
                    </span>
                  </span>
                  <span className="eq-board-score">{formatLeaderboardScore(meta.format, entry.best_score)}</span>
                </li>
              ))}
            </ol>
          )}
        </section>
      ) : null}
    </div>
  );
}
