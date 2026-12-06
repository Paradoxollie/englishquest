"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/** Héros disposant déjà de leur modèle 3D HD v3 optimisé dans `public/art/heros-3d/`. */
export const HEROES_3D = new Set(["atlas", "maya", "ollie", "sam", "sora", "toby"]);

export type Hero3DAnim = "repos" | "course" | "saut" | "glissade" | "victoire" | "attaque" | "esquive" | "marche" | "trot";

export function heroIdFromFaceUrl(imageUrl?: string | null): string | null {
  const id = imageUrl?.match(/^\/art\/personnages\/([a-z0-9-]+)-visage\.webp$/)?.[1] ?? null;
  return id && HEROES_3D.has(id) ? id : null;
}

const glbCache = new Map<string, Promise<Uint8Array | null>>();
function fetchHeroGlb(heroId: string): Promise<Uint8Array | null> {
  if (!HEROES_3D.has(heroId)) return Promise.resolve(null);
  let p = glbCache.get(heroId);
  if (!p) {
    p = fetch(`/art/heros-3d/${heroId}.glb`)
      .then((r) => (r.ok ? r.arrayBuffer() : null))
      .then((buf) => (buf ? new Uint8Array(buf) : null))
      .catch(() => null);
    glbCache.set(heroId, p);
  }
  return p;
}

// Charge dynamiquement Three.js et `lire-glb.mjs` depuis `public/` (zéro surpoids dans le bundle JS Next.js).
type RuntimeModules = {
  T: Record<string, unknown>;
  lirePersonnage: (T: unknown, octets: Uint8Array) => Promise<{
    personnage: unknown;
    melangeur: { update: (dt: number) => void; stopAllAction: () => void };
    mouvements: Record<string, {
      reset: () => void;
      play: () => void;
      setLoop: (mode: unknown, reps: number) => void;
      setEffectiveWeight: (w: number) => void;
      crossFadeTo: (other: unknown, dur: number, warp: boolean) => void;
      clampWhenFinished: boolean;
      getClip: () => { duration: number };
    }>;
  }>;
};
let runtimePromise: Promise<RuntimeModules> | null = null;
function loadRuntime(): Promise<RuntimeModules> {
  if (!runtimePromise) {
    const dynImport = (url: string) => (new Function("u", "return import(u)") as (u: string) => Promise<unknown>)(url);
    runtimePromise = Promise.all([
      dynImport("/essais/word-run/vendor/three.module.js"),
      dynImport("/art/heros-3d/lire-glb.mjs"),
    ]).then(([T, mod]) => ({
      T: T as Record<string, unknown>,
      lirePersonnage: (mod as { lirePersonnage: RuntimeModules["lirePersonnage"] }).lirePersonnage,
    }));
  }
  return runtimePromise;
}

export function Hero3D({
  heroId,
  animation = "repos",
  interactive = false,
  showControls = false,
  angle = -0.34,
  className = "",
  label,
  fallback = null,
}: {
  heroId: string;
  animation?: Hero3DAnim;
  interactive?: boolean;
  showControls?: boolean;
  angle?: number;
  className?: string;
  label?: string;
  fallback?: ReactNode;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [activeAnim, setActiveAnim] = useState<Hero3DAnim>(animation);
  const playRef = useRef<((name: Hero3DAnim) => void) | null>(null);
  const dragRef = useRef<{ x: number; moved: boolean } | null>(null);
  const yawRef = useRef(angle);

  useEffect(() => {
    setActiveAnim(animation);
    playRef.current?.(animation);
  }, [animation]);

  useEffect(() => {
    if (!HEROES_3D.has(heroId)) {
      setFailed(true);
      return;
    }
    if (typeof window === "undefined") return;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    let cancelled = false;
    let raf = 0;
    let visible = true;
    let cleanup: (() => void) | null = null;

    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;

    const io = typeof IntersectionObserver !== "undefined"
      ? new IntersectionObserver((entries) => {
          visible = entries[0]?.isIntersecting ?? true;
        }, { threshold: 0.05 })
      : null;
    io?.observe(host);

    (async () => {
      try {
        const [rt, bytes] = await Promise.all([loadRuntime(), fetchHeroGlb(heroId)]);
        if (cancelled || !bytes) {
          if (!cancelled) setFailed(true);
          return;
        }
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const T = rt.T as any;
        const model = await rt.lirePersonnage(T, bytes);
        if (cancelled) return;

        const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setClearColor(0x000000, 0);
        renderer.outputColorSpace = T.SRGBColorSpace;

        const scene = new T.Scene();
        const camera = new T.PerspectiveCamera(24, 1, 0.1, 60);
        scene.add(camera);

        const stage = new T.Group();
        stage.rotation.y = yawRef.current;
        stage.add(model.personnage);
        scene.add(stage);

        const box = new T.Box3().setFromObject(model.personnage);
        const height = Math.max(box.max.y - box.min.y, 0.5);
        const width = Math.max(box.max.x - box.min.x, box.max.z - box.min.z, 0.4);
        const centerY = box.min.y + height * 0.48;
        const dist = Math.max(height * 3.15, width * 3.0, 2.5);
        camera.position.set(0, centerY + dist * 0.09, dist);
        camera.lookAt(0, centerY, 0);

        const resize = () => {
          const w = Math.max(host.clientWidth, 96);
          const h = Math.max(host.clientHeight, 96);
          renderer.setSize(w, h, false);
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
        };
        resize();
        const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(resize) : null;
        ro?.observe(host);

        let currentAction: ReturnType<typeof Object.values>[number] | null = null;
        const play = (name: Hero3DAnim) => {
          const next = model.mouvements[name] || model.mouvements.repos || Object.values(model.mouvements)[0];
          if (!next) return;
          if (currentAction === next) return;
          next.reset();
          next.setLoop(T.LoopRepeat, Infinity);
          next.setEffectiveWeight(1);
          next.play();
          if (currentAction) currentAction.crossFadeTo(next, 0.18, false);
          currentAction = next;
        };
        playRef.current = play;
        play(activeAnim);

        let last = performance.now();
        // Rend 1 première image immédiate avant d'afficher le canvas.
        model.melangeur.update(0.016);
        renderer.render(scene, camera);
        if (!cancelled) setReady(true);

        const tick = (now: number) => {
          if (cancelled) return;
          raf = requestAnimationFrame(tick);
          if (!visible || document.hidden) {
            last = now;
            return;
          }
          const dt = Math.min(0.08, (now - last) / 1000);
          last = now;
          if (!reduced) {
            model.melangeur.update(dt);
            if (!dragRef.current && interactive) {
              // Douce respiration d'angle autour de la pose 3/4 pour faire vivre la 3D
              stage.rotation.y = yawRef.current + Math.sin(now * 0.0007) * 0.14;
            } else {
              stage.rotation.y = yawRef.current;
            }
          } else {
            stage.rotation.y = yawRef.current;
          }
          renderer.render(scene, camera);
        };
        raf = requestAnimationFrame(tick);

        cleanup = () => {
          cancelAnimationFrame(raf);
          ro?.disconnect();
          playRef.current = null;
          model.melangeur.stopAllAction();
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          (model.personnage as any).traverse((o: any) => {
            if (!o.isMesh) return;
            o.geometry?.dispose();
            o.material?.map?.dispose();
            o.material?.dispose();
          });
          renderer.dispose();
        };
      } catch {
        if (!cancelled) setFailed(true);
      }
    })();

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      io?.disconnect();
      cleanup?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [heroId]);

  const animChoices: Array<{ id: Hero3DAnim; label: string }> = [
    { id: "repos", label: "Repos" },
    { id: "course", label: "Course" },
    { id: "saut", label: "Saut" },
    { id: "glissade", label: "Glissade" },
    { id: "victoire", label: "Joie" },
  ];

  const triggerAnim = (next: Hero3DAnim) => {
    setActiveAnim(next);
    playRef.current?.(next);
  };

  return (
    <div
      ref={hostRef}
      className={className}
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        touchAction: interactive ? "none" : undefined,
        cursor: interactive ? "grab" : undefined,
      }}
      onPointerDown={interactive ? (e) => {
        dragRef.current = { x: e.clientX, moved: false };
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      } : undefined}
      onPointerMove={interactive ? (e) => {
        const d = dragRef.current;
        if (!d) return;
        const dx = e.clientX - d.x;
        if (Math.abs(dx) > 3) d.moved = true;
        yawRef.current += dx * 0.012;
        d.x = e.clientX;
      } : undefined}
      onPointerUp={interactive ? () => {
        const d = dragRef.current;
        dragRef.current = null;
        if (d && !d.moved) {
          triggerAnim(activeAnim === "victoire" ? "course" : "victoire");
        }
      } : undefined}
      onPointerCancel={interactive ? () => { dragRef.current = null; } : undefined}
    >
      {(!ready || failed) && fallback ? (
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
          {fallback}
        </div>
      ) : null}
      {!failed ? (
        <canvas
          ref={canvasRef}
          aria-label={label || undefined}
          aria-hidden={!label}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            display: "block",
            opacity: ready ? 1 : 0,
            transition: "opacity 220ms ease",
          }}
        />
      ) : null}
      {showControls && ready && !failed ? (
        <div
          role="group"
          aria-label="Animations 3D du personnage"
          onPointerDown={(e) => e.stopPropagation()}
          style={{
            position: "absolute",
            left: 4,
            right: 4,
            top: 6,
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            gap: 3,
            padding: "3px 4px",
            borderRadius: 12,
            background: "rgba(255, 250, 240, 0.92)",
            border: "1.5px solid rgba(23, 19, 31, 0.25)",
            boxShadow: "0 4px 12px rgba(23, 19, 31, 0.14)",
            zIndex: 5,
          }}
        >
          {animChoices.map((choice) => (
            <button
              key={choice.id}
              type="button"
              aria-pressed={activeAnim === choice.id}
              onClick={() => triggerAnim(choice.id)}
              style={{
                border: 0,
                borderRadius: 999,
                padding: "2px 6px",
                fontSize: 10,
                fontWeight: 700,
                cursor: "pointer",
                background: activeAnim === choice.id ? "#2463be" : "transparent",
                color: activeAnim === choice.id ? "#fff" : "#17131f",
              }}
            >
              {choice.label}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
