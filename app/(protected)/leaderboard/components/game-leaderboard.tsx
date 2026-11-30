"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { LeaderboardAvatar } from "@/components/play/leaderboard-avatar";
import {
  formatLeaderboardScore, getGameLeaderboardMeta, getWordRunBoard, WORD_RUN_LEVEL_BUCKETS, WORD_RUN_MODES,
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
  const isWordRun = selectedGame?.slug === "word-run";
  const initialBoard = getWordRunBoard(initialDifficulty, initialMode);
  const [mode, setMode] = useState(initialBoard.wordRunMode);
  const [selectedBucketKey, setSelectedBucketKey] = useState<string>(
    isWordRun ? initialBoard.key :
      meta.buckets.find((bucket) => bucket.difficulty === initialDifficulty)?.key ?? meta.buckets[0]?.key ?? "all"
  );
  const cacheKey = isWordRun ? `word-run/${mode}/${selectedBucketKey}` : selectedSlug;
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
    if (!compact || !isWordRun) return;
    function scoreSaved(event: Event) {
      const detail = (event as CustomEvent).detail;
      const level = WORD_RUN_LEVEL_BUCKETS.find(bucket => bucket.cefrLevel === detail?.level);
      if (!level || !Object.hasOwn(WORD_RUN_MODES, detail.mode)) return;
      setMode(detail.mode);
      setSelectedBucketKey(level.key);
      setRevision(value => value + 1);
      setCache(prev => {
        const next = { ...prev };
        delete next[`word-run/${detail.mode}/${level.key}`];
        return next;
      });
    }
    window.addEventListener("eq-word-run-score-saved", scoreSaved);
    return () => window.removeEventListener("eq-word-run-score-saved", scoreSaved);
  }, [compact, isWordRun]);

  useEffect(() => {
    if (!selectedGame || compact) return;
    const url = new URL(window.location.href);
    url.searchParams.set("game", selectedGame.slug);
    const bucket = meta.buckets.find((entry) => entry.key === selectedBucketKey);
    if (isWordRun) {
      url.searchParams.set("difficulty", selectedBucketKey);
      url.searchParams.set("mode", mode);
    } else {
      url.searchParams.delete("mode");
      if (bucket?.difficulty) url.searchParams.set("difficulty", bucket.difficulty);
      else url.searchParams.delete("difficulty");
    }
    if (url.href !== window.location.href) window.history.replaceState(null, "", url);
  }, [selectedGame, meta.buckets, selectedBucketKey, compact, isWordRun, mode]);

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
            <Link href={`/leaderboard?game=word-run&difficulty=${selectedBucketKey}&mode=${mode}`} className="eq-text-link text-xs">Tout voir →</Link>
          </div> : <div className="eq-board-head">
            <div>
              <h2 className="eq-h3">{selectedGame.name}</h2>
              {selectedGame.description ? <p className="eq-muted">{selectedGame.description}</p> : null}
            </div>
            <Link href={`/play/${selectedGame.slug}`} className="eq-btn eq-btn-primary eq-btn-sm">
              Jouer
            </Link>
          </div>}

          {isWordRun && <label className="flex flex-wrap items-center gap-2 text-sm">
            Parcours
            <select className="eq-input min-w-0 max-w-full" value={mode}
              onChange={event => setMode(getWordRunBoard(selectedBucketKey, event.target.value).wordRunMode)}>
              {Object.entries(WORD_RUN_MODES).map(([value, label]) => <option value={value} key={value}>{label}</option>)}
            </select>
          </label>}
          {meta.hasDifficultyTabs ? (
            <div className="eq-board-difficulty" role="tablist" aria-label={isWordRun ? "Niveau d’anglais" : "Difficulté"}>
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

          {isWordRun && <p className="eq-muted text-sm">Attrape une bonne lettre ou choisis une réponse juste pour entrer au classement.</p>}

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
                  className={`eq-board-row${compact ? " is-compact" : ""}${entry.user_id === currentUserId ? " is-me" : ""}${entry.rank <= 3 ? ` is-top-${entry.rank}` : ""}`}
                >
                  <span className="eq-board-rank">{entry.rank}</span>
                  <span className="eq-board-avatar">
                    <LeaderboardAvatar
                      equippedAvatar={entry.equipped_avatar ?? null}
                      equippedBackground={entry.equipped_background ?? null}
                      size={compact ? 36 : 48}
                    />
                  </span>
                  <span className="eq-board-name">
                    <b>
                      {entry.username}
                      {entry.user_id === currentUserId ? <span className="eq-league-you"> (toi)</span> : null}
                    </b>
                    <small>
                      {entry.equipped_title ? `${entry.equipped_title.name} · ` : ""}
                      {entry.games_played} partie{entry.games_played > 1 ? "s" : ""}
                    </small>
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
