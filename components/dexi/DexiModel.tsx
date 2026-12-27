"use client";

import { memo, useEffect, useImperativeHandle, useRef, useState } from "react";
import { loadModelSdk, useInline3DNext } from "@/components/sdk-preview/Inline3DNext";

/**
 * Dexi, the DisplayXR mascot, as a live inline-3D model (David said yes on
 * Interlace #3723, 2026-12-24). In the DisplayXR Browser on a spatial display
 * Dexi is in depth; everywhere else it is an ordinary orbitable 2D view.
 *
 * Asset: from dxr-mv, meshopt + webp, three clips (Idle, Wave, Boop), with plain
 * float positions: the first lite file kept each mesh in a -1..1 cube and its
 * scale in 19 skins, which PlayCanvas framed and drew as a small lens. Idle
 * loops; `play()` runs Wave or Boop once and returns to Idle. Animated models do
 * not auto-rotate (David, 2026-12-18), so idleSpin is 0; dragging still orbits.
 *
 * No card (David, 2026-12-25): the canvas clears to transparent and its edges are
 * feathered by the SDK, per eye. Dexi stands on a DexiStage, a full-width band
 * of mid gray (#767676) that fades into the page above and below, so nothing
 * frames the model and no dark edge ghosts on the panel. Never put a mask, a
 * radius or an opacity on the canvas or an ancestor: those break the weave.
 *
 * Woven-canvas rules (displayxr-web docs/woven-canvas-rules.md): one session
 * per document (sharedInline3D), the poster stays until the first woven frame
 * and then leaves the DOM (a hard cut, no fade over the weave), and the canvas
 * lives in a memoized child React never re-renders.
 *
 * Loading: the poster is what paints first. The model loads only once the
 * card is on screen and the browser is idle, and not on Save-Data or a
 * 2g-class link.
 */

const GLB = "/models/dexi/dexi.glb";
const POSTER = "/models/dexi/dexi-poster.webp";
const DEXI_GRAY = "#767676";

/** The band Dexi stands on. The fades are eased by hand: a two-stop one shows a line where the gray starts. */
export function DexiStage({
  page,
  className = "",
  children,
}: {
  /** The color of the page above and below. */
  page: string;
  className?: string;
  children: React.ReactNode;
}) {
  const mix = (pct: number) => `color-mix(in srgb, ${DEXI_GRAY} ${pct}%, ${page})`;
  const fade = [[0, 0], [30, 8], [70, 35], [110, 70], [145, 93], [180, 100]];
  const stops = [
    ...fade.map(([px, pct]) => `${mix(pct)} ${px}px`),
    ...[...fade].reverse().map(([px, pct]) => `${mix(pct)} calc(100% - ${px}px)`),
  ];
  return (
    <section
      className={`px-6 py-[180px] md:px-12 ${className}`}
      style={{ background: `linear-gradient(to bottom, ${stops.join(", ")})` }}
    >
      {children}
    </section>
  );
}

export type DexiClip = "Wave" | "Boop";
export type DexiHandle = {
  /** Play a clip once, then go back to Idle. */
  play: (clip: DexiClip) => void;
};

type Phase = "poster" | "loading" | "live" | "failed";

type AnimEntity = {
  addComponent: (type: string, data?: Record<string, unknown>) => unknown;
  anim?: {
    assignAnimation: (path: string, track: unknown, layer?: string, speed?: number, loop?: boolean) => void;
    baseLayer?: { transition: (to: string, time?: number) => void };
  };
};
type ContainerLike = { animations?: { resource?: { name?: string; duration?: number } }[] };
type ModelHandleLike = {
  ready: Promise<unknown>;
  firstWoven?: Promise<unknown>;
  model: unknown;
  container?: unknown;
  remove?: () => void;
};

const DexiCanvas = memo(function DexiCanvas({
  canvasRef,
}: {
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
}) {
  return <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" aria-hidden />;
});

/** Loads the clips, starts Idle, and returns the lengths (s) of the ones that can be played. */
function setUpClips(handle: ModelHandleLike): Partial<Record<DexiClip, number>> {
  const lengths: Partial<Record<DexiClip, number>> = {};
  try {
    const ent = handle.model as AnimEntity | null;
    const clips = (handle.container as ContainerLike | undefined)?.animations ?? [];
    const find = (name: string) => clips.find((a) => a.resource?.name === name)?.resource;
    const idle = find("Idle") ?? clips[0]?.resource;
    if (!ent || !idle) return lengths;
    ent.addComponent("anim", { activate: true });
    ent.anim?.assignAnimation("Idle", idle, undefined, 1, true);
    for (const name of ["Wave", "Boop"] as const) {
      const clip = find(name);
      if (!clip) continue;
      ent.anim?.assignAnimation(name, clip, undefined, 1, false);
      lengths[name] = clip.duration ?? 5;
    }
  } catch (err) {
    // A still Dexi is fine; never break the page over the animation.
    console.warn("[dexi] animation unavailable:", err);
  }
  return lengths;
}

export function DexiModel({
  className = "",
  greet = false,
  onTap,
  ref,
  label = "Dexi, the DisplayXR mascot: a small gray, big-eared creature with large amber eyes.",
}: {
  className?: string;
  /** Wave once when Dexi first appears (skipped with reduced motion). */
  greet?: boolean;
  /** A click or tap on Dexi; a drag turns the model instead. */
  onTap?: () => void;
  ref?: React.Ref<DexiHandle>;
  label?: string;
}) {
  const nextSdk = useInline3DNext();
  const boxRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const handleRef = useRef<ModelHandleLike | null>(null);
  const startedRef = useRef(false);
  const lengthsRef = useRef<Partial<Record<DexiClip, number>>>({});
  const backRef = useRef(0);
  const downRef = useRef<{ x: number; y: number } | null>(null);
  const [phase, setPhase] = useState<Phase>("poster");
  const [posterGone, setPosterGone] = useState(false);

  function play(clip: DexiClip) {
    const layer = (handleRef.current?.model as AnimEntity | null | undefined)?.anim?.baseLayer;
    const length = lengthsRef.current[clip];
    if (!layer || !length) return;
    window.clearTimeout(backRef.current);
    layer.transition(clip, 0.3);
    backRef.current = window.setTimeout(() => layer.transition("Idle", 0.4), (length - 0.4) * 1000);
  }
  useImperativeHandle(ref, () => ({ play }));

  async function start() {
    if (startedRef.current || !canvasRef.current) return;
    startedRef.current = true;
    setPhase("loading");
    try {
      const [{ sharedInline3D }, { addModel }] = await loadModelSdk(nextSdk);
      const wall = await sharedInline3D();
      const handle = addModel(wall, canvasRef.current, GLB, {
        engine: "playcanvas",
        orbit: true,
        idleSpin: 0,
        margin: 0.8,
        depth: "auto",
        feather: 48,
      }) as unknown as ModelHandleLike;
      handleRef.current = handle;
      await handle.ready;
      lengthsRef.current = setUpClips(handle);
      if (wall.supported && handle.firstWoven) await handle.firstWoven;
      setPhase("live");
      if (greet && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) play("Wave");
      setPosterGone(true);
      if (wall.supported) document.documentElement.dataset.inline3d = "woven";
    } catch (err) {
      console.warn("[dexi] model unavailable, keeping the poster:", err);
      setPhase("failed");
    }
  }

  useEffect(() => {
    const conn = (navigator as Navigator & {
      connection?: { saveData?: boolean; effectiveType?: string };
    }).connection;
    const slow = !!conn && (conn.saveData === true || conn.effectiveType === "2g" || conn.effectiveType === "slow-2g");
    if (slow || !boxRef.current) return;
    const ric =
      (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number })
        .requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 800));
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          ric(() => void start(), { timeout: 2000 });
        }
      },
      { rootMargin: "200px" },
    );
    io.observe(boxRef.current);
    return () => {
      io.disconnect();
      window.clearTimeout(backRef.current);
      handleRef.current?.remove?.();
      handleRef.current = null;
    };
  }, []);

  return (
    <div
      ref={boxRef}
      role="img"
      aria-label={label}
      data-dexi={phase}
      className={`relative ${onTap ? "cursor-pointer" : "cursor-grab"} ${className}`}
      onPointerDown={(e) => {
        downRef.current = { x: e.clientX, y: e.clientY };
      }}
      onPointerUp={(e) => {
        const d = downRef.current;
        downRef.current = null;
        if (d && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 6) onTap?.();
      }}
    >
      <DexiCanvas canvasRef={canvasRef} />
      {/* Covers the canvas until the first woven frame, in the stage's own gray, so the hard cut
          shows no seam. 0.996, never 1: a fully hidden canvas is never woven. */}
      {!posterGone && (
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            opacity: 0.996,
            backgroundColor: DEXI_GRAY,
            backgroundImage: `url(${POSTER})`,
            backgroundSize: "contain",
            backgroundPosition: "center",
            backgroundRepeat: "no-repeat",
          }}
        />
      )}
    </div>
  );
}
