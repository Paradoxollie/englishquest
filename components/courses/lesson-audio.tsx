"use client";

import { useEffect, useRef, useState } from "react";

export function LessonAudio({ src, label }: { src: string; label: string }) {
  const blobUrl = useRef<string | null>(null);
  const [source, setSource] = useState(src);
  const [state, setState] = useState<"ready" | "failed" | "loading" | "unavailable">("ready");
  const pending = useRef<AbortController | null>(null);
  useEffect(() => () => {
    pending.current?.abort();
    if (blobUrl.current) URL.revokeObjectURL(blobUrl.current);
  }, []);

  async function reload() {
    if (pending.current) return;
    const controller = new AbortController();
    pending.current = controller;
    setState("loading");
    try {
      const response = await fetch(src, { signal: controller.signal });
      if (!response.ok) throw new Error("Audio unavailable");
      const blob = await response.blob();
      if (controller.signal.aborted) return;
      if (blobUrl.current) URL.revokeObjectURL(blobUrl.current);
      blobUrl.current = URL.createObjectURL(blob);
      setSource(blobUrl.current);
      setState("ready");
    } catch {
      if (!controller.signal.aborted) setState("unavailable");
    } finally { pending.current = null; }
  }

  return <>
    <audio controls preload="none" style={{ maxWidth: "100%" }} src={source} aria-label={label}
      onError={() => setState(blobUrl.current ? "unavailable" : "failed")} />
    {state === "failed" && <button type="button" className="eq-btn eq-btn-ghost eq-btn-sm" onClick={reload}>Recharger cet enregistrement</button>}
    {state === "loading" && <p role="status">Chargement de l’enregistrement…</p>}
    {state === "unavailable" && <p role="status">La lecture a échoué. Choisis « Lire sans son » ou ouvre la transcription pour continuer.</p>}
  </>;
}
