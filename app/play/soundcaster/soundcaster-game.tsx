"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { recordClassAnswer } from "@/components/classes/live-activity-events";
import { GameFrame } from "@/components/play/game-frame";
import { useGameFrameUi } from "@/components/play/use-game-frame-ui";
import { useGameSession } from "@/components/play/use-game-session";
import { SOUNDCASTER_POWERS, type SoundcasterPower, type SoundcasterSubmission } from "@/lib/games/soundcaster-score";
import { HEROES_BY_ID } from "@/prototypes/beat-and-speak/characters.mjs";
import { buildGameRewardDetail, dispatchReward } from "@/lib/profile/reward-events";
import { submitSoundcasterScore } from "./actions";

const channel = "englishquest-soundcaster-v1";
const heroIds = Object.keys(HEROES_BY_ID);
const guestCollection = { equippedHero: null, ownedOrnaments: [], equippedOrnament: null };
type Collection = { equippedHero: string | null; ownedOrnaments: string[]; equippedOrnament: string | null };
type Run = Pick<SoundcasterSubmission, "heroId" | "songId" | "offsetMs" | "trackId"> & {
  id: string; phase: "opening" | "playing" | "finished"; sessionId: string | null;
};

export function SoundcasterGame({ userId, classroom = false, collection = null, initialPower }: {
  userId: string | null; classroom?: boolean; collection?: Collection | null; initialPower?: SoundcasterPower;
}) {
  const account = Boolean(userId) && !classroom;
  const roster = account && collection ? collection : guestCollection;
  const frame = useRef<HTMLIFrameElement>(null);
  const run = useRef<Run | null>(null);
  const configured = useRef(false);
  const router = useRouter();
  const { begin, finish, finishGuest, cancel, retryScore } = useGameSession("soundcaster", account);
  const [playing, setPlaying] = useState(false);
  const [height, setHeight] = useState(700);
  const [loadFailed, setLoadFailed] = useState(false);
  useGameFrameUi(frame);
  const post = useCallback((type: string, fields: Record<string, unknown> = {}) => {
    frame.current?.contentWindow?.postMessage({ channel, type, ...fields }, location.origin);
  }, []);
  const configure = useCallback(() => post("configure", {
    ...roster, heroIds, mode: classroom ? "classroom" : account ? "account" : "guest",
    storageScope: classroom ? "classroom" : userId || "guest",
  }), [post, roster, classroom, account, userId]);

  useEffect(() => {
    async function receive(event: MessageEvent) {
      const m = event.data;
      if (event.source !== frame.current?.contentWindow || event.origin !== location.origin || m?.channel !== channel) return;
      if (m.type === "ready") { configure(); return; }
      if (m.type === "configured") { configured.current = true; setLoadFailed(false); return; }
      if (m.type === "layout") {
        setPlaying(m.screen === "play");
        if (m.screen !== "play" && Number.isSafeInteger(m.height)) setHeight(Math.min(14000, Math.max(240, m.height)));
        return;
      }
      if (typeof m.runId !== "string" || m.runId.length > 80) return;
      if (m.type === "begin") {
        if (run.current?.id === m.runId || !Object.hasOwn(SOUNDCASTER_POWERS, m.trackId)) return;
        if (typeof m.heroId !== "string" || !Object.hasOwn(HEROES_BY_ID, m.heroId)) {
          post("start-failed", { runId: m.runId, error: "Choisis un personnage de Soundcaster pour jouer." });
          return;
        }
        const current: Run = { id: m.runId, phase: "opening", sessionId: null, trackId: m.trackId,
          heroId: m.heroId, offsetMs: m.offsetMs, songId: m.songId };
        run.current = current;
        current.sessionId = classroom ? null : await begin(userId ?? undefined);
        if (run.current !== current) return;
        if (account && !current.sessionId) {
          run.current = null;
          post("start-failed", { runId: current.id, error: "La partie n’a pas pu démarrer. Tu peux réessayer." });
          return;
        }
        current.phase = "playing";
        post("started", { runId: current.id, sessionId: current.sessionId });
        return;
      }
      const current = run.current;
      if (!current || current.id !== m.runId) return;
      if (m.type === "abandon") { run.current = null; cancel(); return; }
      if (m.type === "answer" && classroom && current.phase === "playing" && typeof m.correct === "boolean") {
        recordClassAnswer(m.correct); return;
      }
      if (m.type === "retry" && current.phase === "finished") { retryScore?.(); return; }
      if (m.type !== "finish" || current.phase !== "playing") return;
      current.phase = "finished";
      if (!account) {
        if (!classroom) finishGuest();
        post("receipt", { runId: current.id, state: classroom ? "classroom" : "guest" });
        return;
      }
      if (m.overflow) {
        cancel();
        post("receipt", { runId: current.id, state: "error", error: "Cette partie dépasse la durée d’enregistrement du classement." });
        return;
      }
      try {
        const completed = await finish(m.ms);
        if (!current.sessionId || completed.sessionId !== current.sessionId) throw Error("session");
        const submission: SoundcasterSubmission = { sessionId: current.sessionId, trackId: current.trackId,
          heroId: current.heroId, songId: current.songId, offsetMs: current.offsetMs, ms: completed.durationMs,
          playedMs: m.playedMs, score: m.score, endReason: m.endReason, events: m.events };
        const result = await completed.save(() => submitSoundcasterScore(submission));
        if (run.current !== current) return;
        if (!result.success) { post("receipt", { runId: current.id, state: "error", error: result.error }); return; }
        post("receipt", { runId: current.id, state: "saved", rewards: result.rewards, personalBest: result.personalBest,
          isNewPersonalBest: result.isNewPersonalBest });
        dispatchReward(buildGameRewardDetail({ ...result.rewards, dailyChallenge: result.dailyChallenge, newBadges: result.newBadges }));
        router.refresh();
      } catch {
        if (current === run.current) post("receipt", { runId: current.id, state: "error", error: "La sauvegarde a échoué." });
      }
    }
    window.addEventListener("message", receive);
    return () => window.removeEventListener("message", receive);
  }, [account, begin, cancel, classroom, configure, finish, finishGuest, post, retryScore, roster, router, userId]);
  useEffect(() => { configure(); }, [configure]);
  useEffect(() => {
    if (retryScore && run.current?.phase === "finished") post("receipt", { runId: run.current.id, state: "error",
      retryable: true, error: "La connexion a été interrompue." });
  }, [retryScore, post]);
  useEffect(() => {
    const timer = setTimeout(() => { if (!configured.current) setLoadFailed(true); }, 20000);
    return () => { clearTimeout(timer); run.current = null; };
  }, []);

  return <>
    {account && !collection && <p role="status">Ta collection est temporairement indisponible.{" "}
      <button onClick={() => router.refresh()}>Recharger mes ornements</button></p>}
    {loadFailed && <p role="status">Le jeu tarde à charger.{" "}
      <button onClick={() => { if (frame.current) frame.current.src = frame.current.src; }}>Recharger</button></p>}
    <GameFrame playing={playing} onBack={classroom ? undefined : () => post("return-to-setup")}>
      <iframe ref={frame} title="Soundcaster" className="eq-brewmaster-frame" data-playing={playing || undefined}
        src={"/essais/beat-and-speak/index.html?embed=1&v=4" + (classroom ? "" : "&cover=page") + (initialPower ? "&track=" + initialPower : "")}
        allow="autoplay" onLoad={configure} style={{ height: playing ? undefined : height }} />
    </GameFrame>
  </>;
}
