"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useGameFrameTheme } from "@/components/play/use-game-frame-theme";
import { GameFrame } from "@/components/play/game-frame";
import { useGameSession } from "@/components/play/use-game-session";
import { recordClassAnswer } from "@/components/classes/live-activity-events";
import { getModeLeaderboard } from "@/lib/games/leaderboard-config";
import type { BrewmasterSubmission } from "@/lib/games/brewmaster-score";
import { BREWMASTER_STARTERS } from "@/prototypes/brewmaster/characters.mjs";
import { buildGameRewardDetail, dispatchReward } from "@/lib/profile/reward-events";
import { submitBrewmasterScore } from "./actions";

const channel = "englishquest-brewmaster-v1";
type SiteRun = {
  id: string;
  phase: "opening" | "playing" | "finished";
  sessionId: string | null;
  cefr: BrewmasterSubmission["cefr"];
  mode: BrewmasterSubmission["mode"];
  heroId: string;
};

export function BrewmasterGame({ userId, classroom = false, heroIds = null }: {
  userId: string | null;
  classroom?: boolean;
  heroIds?: readonly string[] | null;
}) {
  const frame = useRef<HTMLIFrameElement>(null);
  useGameFrameTheme(frame);
  const run = useRef<SiteRun | null>(null);
  const ready = useRef(false);
  const lastScreen = useRef("lobby");
  const [loadFailed, setLoadFailed] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [height, setHeight] = useState(610);
  const account = Boolean(userId) && !classroom;
  const availableHeroIds = account ? heroIds : BREWMASTER_STARTERS;
  const { begin, finish, finishGuest, cancel, retryScore } = useGameSession("brewmaster", account);
  const router = useRouter();
  const post = useCallback((type: string, fields: Record<string, unknown> = {}) => {
    frame.current?.contentWindow?.postMessage({ channel, type, ...fields }, location.origin);
  }, []);
  const configure = useCallback(() => post("configure", {
    mode: classroom ? "classroom" : account ? "account" : "guest",
    storageScope: classroom ? "classroom" : userId || "guest",
    heroIds: availableHeroIds,
  }), [post, classroom, account, userId, availableHeroIds]);

  useEffect(() => {
    async function receive(event: MessageEvent) {
      const message = event.data;
      if (event.origin !== location.origin || event.source !== frame.current?.contentWindow || message?.channel !== channel) return;
      if (message.type === "ready") { configure(); return; }
      if (message.type === "configured") { ready.current = true; setLoadFailed(false); return; }
      if (message.type === "layout") {
        if (!["lobby", "play", "summary"].includes(message.screen)) return;
        setPlaying(message.screen === "play");
        if (message.screen !== "play" && Number.isSafeInteger(message.height)) {
          setHeight(Math.max(180, Math.min(14000, message.height)));
        }
        if (message.screen === "summary" && lastScreen.current === "play") {
          requestAnimationFrame(() => frame.current?.scrollIntoView({ block: "start" }));
        }
        lastScreen.current = message.screen;
        return;
      }
      if (typeof message.runId !== "string" || message.runId.length > 80) return;
      if (message.type === "begin") {
        if (run.current?.id === message.runId || !["A1", "A2", "B1", "B2"].includes(message.cefr) ||
            !["cafe", "lab"].includes(message.mode) || typeof message.heroId !== "string" || message.heroId.length > 30) return;
        if (!availableHeroIds?.includes(message.heroId)) {
          post("start-failed", { runId: message.runId, error: "Ce personnage ne fait pas partie de ta collection." });
          return;
        }
        const current: SiteRun = {
          id: message.runId, phase: "opening", sessionId: null,
          cefr: message.cefr, mode: message.mode, heroId: message.heroId,
        };
        run.current = current;
        current.sessionId = classroom ? null : await begin(userId ?? undefined, current.heroId);
        if (run.current !== current) return;
        if (account && !current.sessionId) {
          run.current = null;
          post("start-failed", { runId: current.id });
          router.refresh();
          return;
        }
        current.phase = "playing";
        const query = new URLSearchParams({ game: "brewmaster", difficulty: current.cefr.toLowerCase(), mode: current.mode });
        post("started", {
          runId: current.id, sessionId: current.sessionId, seed: Date.now(),
          rankingUrl: classroom ? null : "/leaderboard?" + query,
        });
        return;
      }

      const current = run.current;
      if (!current || current.id !== message.runId) return;
      if (message.type === "abandon" && current.phase !== "finished") {
        run.current = null;
        cancel();
        return;
      }
      if (message.type === "answer" && classroom && current.phase === "playing" && typeof message.correct === "boolean") {
        recordClassAnswer(message.correct);
        return;
      }
      if (message.type === "retry" && current.phase === "finished") { retryScore?.(); return; }
      if (message.type !== "finish" || current.phase !== "playing") return;
      current.phase = "finished";
      if (!account) {
        if (!classroom) finishGuest();
        post("receipt", { runId: current.id, state: classroom ? "classroom" : "guest" });
        return;
      }
      if (message.overflow) {
        cancel();
        post("receipt", { runId: current.id, state: "error", error: "Le service dépasse la durée d’enregistrement des classements." });
        return;
      }
      try {
        const completed = await finish(message.ms);
        if (!completed.sessionId || completed.sessionId !== current.sessionId) throw Error("session");
        const result = await completed.save(() => submitBrewmasterScore({
          sessionId: completed.sessionId!, ms: completed.durationMs,
          cefr: current.cefr, mode: current.mode, heroId: current.heroId,
          ticks: message.ticks, score: message.score, events: message.events,
        }));
        if (run.current !== current) return;
        if (!result.success) {
          post("receipt", { runId: current.id, state: "error", error: result.error });
          return;
        }
        post("receipt", {
          runId: current.id, state: "saved", rewards: result.rewards, personalBest: result.personalBest,
          recordEligible: result.recordEligible, isNewPersonalBest: result.isNewPersonalBest,
        });
        dispatchReward(buildGameRewardDetail({ ...result.rewards, dailyChallenge: result.dailyChallenge, newBadges: result.newBadges }));
        const board = getModeLeaderboard("brewmaster", current.cefr.toLowerCase(), current.mode);
        window.dispatchEvent(new CustomEvent("eq-brewmaster-score-saved", {
          detail: { level: board?.bucket.cefrLevel, mode: current.mode },
        }));
        router.refresh();
      } catch {
        if (run.current === current) post("receipt", { runId: current.id, state: "error", error: "Le service n’a pas pu être enregistré." });
      }
    }
    window.addEventListener("message", receive);
    configure();
    return () => window.removeEventListener("message", receive);
  }, [account, availableHeroIds, begin, cancel, classroom, configure, finish, finishGuest, post, retryScore, router, userId]);

  useEffect(() => {
    if (retryScore && run.current?.phase === "finished") post("receipt", {
      runId: run.current.id, state: "error", retryable: true, error: "La connexion a été interrompue. Tu peux renvoyer ton score.",
    });
  }, [post, retryScore]);
  useEffect(() => {
    const timer = window.setTimeout(() => { if (!ready.current) setLoadFailed(true); }, 20000);
    return () => { window.clearTimeout(timer); run.current = null; };
  }, []);

  return <>
    {account && heroIds === null && <p role="status">Ta collection est temporairement indisponible.{" "}
      <button className="eq-btn eq-btn-ghost" onClick={() => router.refresh()}>Réessayer</button></p>}
    {loadFailed && <p role="status">Le jeu tarde à charger.{" "}
      <button className="eq-btn eq-btn-ghost" onClick={() => {
        if (frame.current) frame.current.src = frame.current.src;
      }}>Recharger le jeu</button></p>}
    <GameFrame playing={playing} onBack={classroom ? undefined : () => post("return-to-setup")}>
      <iframe ref={frame} title="Brewmaster" className="eq-brewmaster-frame" data-playing={playing || undefined}
        src="/essais/brewmaster/index.html?embed=1&v=7" allow="autoplay" referrerPolicy="no-referrer"
        style={{ height: playing ? undefined : height }} onLoad={configure} onError={() => setLoadFailed(true)} />
    </GameFrame>
  </>;
}
