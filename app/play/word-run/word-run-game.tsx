"use client";

import { useGameFrameTheme } from "@/components/play/use-game-frame-theme";
import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { recordClassAnswer } from "@/components/classes/live-activity-events";
import { GameFrame } from "@/components/play/game-frame";
import { useGameSession } from "@/components/play/use-game-session";
import { WORD_RUN_LEVEL_BUCKETS } from "@/lib/games/leaderboard-config";
import type { WordRunSubmission } from "@/lib/games/word-run-score";
import { buildGameRewardDetail, dispatchReward } from "@/lib/profile/reward-events";
import { submitWordRunScore } from "./actions";

const channel = "englishquest-word-run-v1";
type SiteRun = {
  id: string;
  phase: "opening" | "playing" | "finished";
  sessionId: string | null;
  level: WordRunSubmission["level"];
  mode: WordRunSubmission["mode"];
};

export function WordRunGame({ userId, classroom = false }: { userId: string | null; classroom?: boolean }) {
  const frame = useRef<HTMLIFrameElement>(null);
  useGameFrameTheme(frame);
  const run = useRef<SiteRun | null>(null);
  const ready = useRef(false);
  const lastScreen = useRef("home");
  const [loadFailed, setLoadFailed] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [height, setHeight] = useState(580);
  const account = Boolean(userId) && !classroom;
  const { begin, finish, finishGuest, cancel, retryScore } = useGameSession("word-run", account);
  const router = useRouter();
  const post = useCallback((type: string, fields: Record<string, unknown> = {}) => {
    frame.current?.contentWindow?.postMessage({ channel, type, ...fields }, location.origin);
  }, []);
  const configure = useCallback(() => post("configure", {
    mode: classroom ? "classroom" : userId ? "account" : "guest",
    storageScope: classroom ? "classroom" : userId || "guest",
  }), [post, classroom, userId]);

  useEffect(() => {
    async function receive(event: MessageEvent) {
      const message = event.data;
      if (event.origin !== location.origin || event.source !== frame.current?.contentWindow || message?.channel !== channel) return;
      if (message.type === "ready") { configure(); return; }
      if (message.type === "configured") {
        ready.current = true;
        setLoadFailed(false);
        return;
      }
      if (message.type === "layout") {
        if (message.screen === "play") setPlaying(true);
        else if (message.screen === "home" || message.screen === "end") {
          setPlaying(false);
          if (Number.isSafeInteger(message.height) && message.height > 0) {
            setHeight(Math.max(160, Math.min(18000, message.height)));
          }
          if (message.screen === "end" && lastScreen.current === "play") {
            requestAnimationFrame(() => frame.current?.scrollIntoView({ block: "start" }));
          }
        }
        lastScreen.current = message.screen;
        return;
      }
      if (typeof message.runId !== "string") return;
      if (message.type === "begin") {
        if (run.current?.id === message.runId || !Number.isInteger(message.level) ||
          message.level < 1 || message.level > 7 || !["adventure","letters","words","riddles"].includes(message.mode)) return;
        const current: SiteRun = { id: message.runId, phase: "opening", level: message.level, mode: message.mode, sessionId: null };
        run.current = current;
        current.sessionId = classroom ? null : await begin(userId ?? undefined);
        if (run.current !== current) return;
        if (account && !current.sessionId) {
          post("start-failed", { runId: current.id });
          return;
        }
        current.phase = "playing";
        const params = new URLSearchParams({ game: "word-run", difficulty: WORD_RUN_LEVEL_BUCKETS[current.level - 1].key, mode: current.mode });
        post("started", { runId: current.id, rankingUrl: "/leaderboard?" + params });
        return;
      }
      const current = run.current;
      if (!current || current.id !== message.runId) return;
      if (message.type === "abandon" && current.phase !== "finished") {
        run.current = null;
        cancel();
        return;
      }
      if (message.type === "answer" && current.phase === "playing" && classroom && typeof message.correct === "boolean") {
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
      try {
        const completed = await finish(message.ms);
        if (!completed.sessionId || completed.sessionId !== current.sessionId) throw Error("session");
        const submission: WordRunSubmission = {
          sessionId: completed.sessionId, ms: completed.durationMs, level: current.level, mode: current.mode,
          startPlace: message.startPlace, character: message.character, score: message.score, events: message.events,
        };
        const result = await completed.save(() => submitWordRunScore(submission));
        if (run.current !== current) return;
        if (!result.success) {
          post("receipt", { runId: current.id, state: "error", error: result.error });
          return;
        }
        post("receipt", {
          runId: current.id, state: "saved", rewards: result.rewards, personalBest: result.personalBest,
          recordEligible: result.recordEligible, isNewPersonalBest: result.isNewPersonalBest,
          isNewGlobalBest: result.isNewGlobalBest, dailyChallenge: result.dailyChallenge,
        });
        dispatchReward(buildGameRewardDetail({ ...result.rewards, dailyChallenge: result.dailyChallenge, newBadges: result.newBadges }));
        window.dispatchEvent(new CustomEvent("eq-word-run-score-saved", { detail: { level: current.level, mode: current.mode } }));
        router.refresh();
      } catch {
        if (run.current === current) post("receipt", { runId: current.id, state: "error", error: "La partie n’a pas pu être enregistrée." });
      }
    }
    window.addEventListener("message", receive);
    configure();
    return () => window.removeEventListener("message", receive);
  }, [account, begin, cancel, classroom, configure, finish, finishGuest, post, retryScore, router, userId]);

  useEffect(() => {
    if (retryScore && run.current?.phase === "finished") {
      post("receipt", { runId: run.current.id, state: "error", retryable: true, error: "La connexion a été interrompue. Tu peux renvoyer ton score." });
    }
  }, [retryScore, post]);
  useEffect(() => {
    const timer = window.setTimeout(() => { if (!ready.current) setLoadFailed(true); }, 20000);
    return () => { window.clearTimeout(timer); run.current = null; };
  }, []);

  return <>
    {loadFailed && <p role="status">Le jeu tarde à charger. <button className="eq-btn eq-btn-ghost" onClick={() => {
      const player = frame.current;
      if (player) player.src = player.src;
    }}>Recharger le jeu</button></p>}
    <GameFrame playing={playing} onBack={classroom ? undefined : () => post("return-to-setup")}>
      <iframe ref={frame} title="Word Run" className="eq-word-run-frame" data-playing={playing || undefined}
        src="/essais/word-run/index.html?embed=1&v=23" allow="autoplay" referrerPolicy="no-referrer"
        style={{ height: playing ? undefined : height }} onLoad={configure} onError={() => setLoadFailed(true)} />
    </GameFrame>
  </>;
}
