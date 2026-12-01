"use client";

import { useGameFrameTheme } from "@/components/play/use-game-frame-theme";
import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { recordClassAnswer } from "@/components/classes/live-activity-events";
import { GameFrame } from "@/components/play/game-frame";
import { useGameSession } from "@/components/play/use-game-session";
import { buildGameRewardDetail, dispatchReward } from "@/lib/profile/reward-events";
import type { ArenaSubmission } from "@/lib/games/inkbound-arena-score";
import { submitInkboundArenaScore } from "./actions";

const channel = "englishquest-inkbound-v1";
type Run = {
  id: string;
  phase: "opening" | "playing" | "finished";
  sessionId: string | null;
  difficulty: ArenaSubmission["difficulty"];
};

export function InkboundArenaGame({ userId, classroom = false }: { userId: string | null; classroom?: boolean }) {
  const frame = useRef<HTMLIFrameElement>(null);
  useGameFrameTheme(frame);
  const active = useRef<Run | null>(null);
  const router = useRouter();
  const { begin, finish, finishGuest, cancel, retryScore } = useGameSession("inkbound-arena", Boolean(userId) && !classroom);
  const [loadFailed, setLoadFailed] = useState(false);
  const [screen, setScreen] = useState("setup");
  const [height, setHeight] = useState(680);
  const playing = !classroom && (screen === "battle" || screen === "review");
  const ready = useRef(false);
  const send = useCallback((type: string, data: Record<string, unknown> = {}) => {
    frame.current?.contentWindow?.postMessage({ channel, type, ...data }, location.origin);
  }, []);
  const configure = useCallback(() => send("configure", {
    mode: classroom ? "classroom" : userId ? "account" : "guest",
    storageScope: classroom ? "classroom" : userId ?? "guest",
  }), [send, userId, classroom]);

  useEffect(() => {
    async function receive(event: MessageEvent) {
      const message = event.data;
      if (event.origin !== location.origin || event.source !== frame.current?.contentWindow || message?.channel !== channel) return;
      if (message.type === "ready") {
        configure();
        return;
      }
      if (message.type === "configured") {
        ready.current = true;
        setLoadFailed(false);
        return;
      }
      if (message.type === "resize") {
        if (!["setup", "battle", "review", "ending"].includes(message.screen)) return;
        setScreen(message.screen);
        if (Number.isSafeInteger(message.height) && message.height > 0 && message.height < 15000) {
          setHeight(Math.max(200, message.height));
        }
        return;
      }
      if (typeof message.runId !== "string") return;
      if (message.type === "begin") {
        if (active.current?.id === message.runId || !["beginner", "intermediate", "advanced"].includes(message.difficulty)) return;
        const run: Run = { id: message.runId, phase: "opening", sessionId: null, difficulty: message.difficulty };
        active.current = run;
        run.sessionId = classroom ? null : await begin(userId ?? undefined);
        if (active.current !== run) return;
        if (userId && !classroom && !run.sessionId) {
          send("start-failed", { runId: run.id });
          return;
        }
        run.phase = "playing";
        send("started", { runId: run.id, sessionId: run.sessionId });
        return;
      }
      const run = active.current;
      if (!run || run.id !== message.runId) return;
      if (message.type === "abandon" && run.phase !== "finished") {
        active.current = null;
        cancel();
        return;
      }
      if (message.type === "answer" && classroom && run.phase === "playing" && typeof message.correct === "boolean") {
        recordClassAnswer(message.correct);
      }
      if (message.type === "retry" && run.phase === "finished") retryScore?.();
      if (message.type !== "finish" || run.phase !== "playing") return;
      run.phase = "finished";
      if (classroom || !userId) {
        if (!classroom) finishGuest();
        send("receipt", { runId: run.id, state: classroom ? "classroom" : "guest" });
        return;
      }
      try {
        const completed = await finish(message.ms);
        if (!completed.sessionId || completed.sessionId !== run.sessionId) throw Error("session");
        const evidence: ArenaSubmission = {
          sessionId: completed.sessionId,
          difficulty: run.difficulty,
          rulesVersion: message.rulesVersion,
          score: message.score,
          initial: message.initial,
          moves: message.moves,
          ms: completed.durationMs,
        };
        const result = await completed.save(() => submitInkboundArenaScore(evidence));
        if (active.current !== run) return;
        if (!result.success) {
          send("receipt", { runId: run.id, state: "error", error: result.error });
          return;
        }
        send("receipt", {
          runId: run.id,
          state: "saved",
          rewards: result.rewards,
          personalBest: result.personalBest,
          isNewPersonalBest: result.isNewPersonalBest,
          isNewGlobalBest: result.isNewGlobalBest,
          bestBosses: result.bestBosses,
          fastestWinMs: result.fastestWinMs,
          dailyChallenge: result.dailyChallenge,
        });
        dispatchReward(buildGameRewardDetail({
          ...result.rewards, dailyChallenge: result.dailyChallenge, newBadges: result.newBadges,
        }));
        router.refresh();
      } catch {
        if (active.current === run) send("receipt", { runId: run.id, state: "error", error: "Cette partie n’a pas pu être enregistrée." });
      }
    }
    window.addEventListener("message", receive);
    configure();
    return () => window.removeEventListener("message", receive);
  }, [begin, cancel, classroom, configure, finish, finishGuest, retryScore, router, send, userId]);

  useEffect(() => {
    if (retryScore && active.current?.phase === "finished") {
      send("receipt", { runId: active.current.id, state: "error", retryable: true, error: "Connexion interrompue. Tu peux renvoyer ce résultat." });
    }
  }, [retryScore, send]);
  useEffect(() => {
    const timer = window.setTimeout(() => { if (!ready.current) setLoadFailed(true); }, 20000);
    return () => { window.clearTimeout(timer); active.current = null; };
  }, []);

  return <>
    {loadFailed && <p role="status">Le jeu tarde à charger. <button className="eq-btn eq-btn-ghost" onClick={() => {
      const player = frame.current;
      if (player) player.src = player.src;
    }}>Recharger le jeu</button></p>}
    <GameFrame playing={playing} onBack={classroom ? undefined : () => send("return-to-setup")}>
      <iframe className="eq-inkbound-frame" ref={frame} src="/inkbound-arena/index.html?v=5" title="Inkbound Arena"
        data-screen={screen} referrerPolicy="no-referrer" onLoad={configure} onError={() => setLoadFailed(true)}
        style={{ height: playing ? undefined : height }} />
    </GameFrame>
  </>;
}
