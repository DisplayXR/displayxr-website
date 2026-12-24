"use client";

import { memo, useEffect, useRef, useState } from "react";
import Image from "next/image";

/**
 * Dexi, the DisplayXR mascot, as a live inline-3D model (David said yes on
 * Interlace #3723, 2026-12-24). In the DisplayXR Browser on a spatial display
 * Dexi is in depth; everywhere else it is an ordinary orbitable 2D view.
 *
 * Asset: from dxr-mv, meshopt + webp, three clips (Idle, Wave, Boop), with plain
 * float positions: the first lite file kept each mesh in a -1..1 cube and its
 * scale in 19 skins, which PlayCanvas framed and drew as a small lens. We loop Idle. Animated models do not auto-rotate
 * (David, 2026-12-18), so idleSpin is 0; dragging still orbits.
 *
 * Backdrop: the card, the clear colour and the poster's own backdrop are the
 * same mid gray (#767676), so there is no dark edge to ghost on the panel.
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
export const DEXI_GRAY = "#767676";

type Phase = "poster" | "loading" | "live" | "failed";

type AnimEntity = {
  addComponent: (type: string, data?: Record<string, unknown>) => unknown;
  anim?: { assignAnimation: (path: string, track: unknown, layer?: string, speed?: number, loop?: boolean) => void };
};
type ContainerLike = { animations?: { resource?: { name?: string } }[] };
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

function playIdle(handle: ModelHandleLike) {
  try {
    const ent = handle.model as AnimEntity | null;
    const clips = (handle.container as ContainerLike | undefined)?.animations ?? [];
    const idle = clips.find((a) => a.resource?.name === "Idle") ?? clips[0];
    if (!ent || !idle?.resource) return;
    ent.addComponent("anim", { activate: true });
    ent.anim?.assignAnimation("Idle", idle.resource, undefined, 1, true);
  } catch (err) {
    // A still Dexi is fine; never break the page over the animation.
    console.warn("[dexi] idle animation unavailable:", err);
  }
}

export function DexiModel({
  className = "",
  priority = false,
  label = "Dexi, the DisplayXR mascot: a small gray, big-eared creature with large amber eyes.",
}: {
  className?: string;
  priority?: boolean;
  label?: string;
}) {
  const boxRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const handleRef = useRef<ModelHandleLike | null>(null);
  const startedRef = useRef(false);
  const [phase, setPhase] = useState<Phase>("poster");
  const [posterGone, setPosterGone] = useState(false);

  async function start() {
    if (startedRef.current || !canvasRef.current) return;
    startedRef.current = true;
    setPhase("loading");
    try {
      const [{ sharedInline3D }, { addModel }] = await Promise.all([
        import("@displayxr/inline3d"),
        import("@displayxr/inline3d/model"),
      ]);
      const wall = await sharedInline3D();
      const handle = addModel(wall, canvasRef.current, GLB, {
        engine: "playcanvas",
        orbit: true,
        idleSpin: 0,
        clearColor: DEXI_GRAY,
        margin: 0.8,
        depth: "auto",
      }) as unknown as ModelHandleLike;
      handleRef.current = handle;
      await handle.ready;
      playIdle(handle);
      if (wall.supported && handle.firstWoven) await handle.firstWoven;
      setPhase("live");
      if (wall.supported) {
        setPosterGone(true);
        document.documentElement.dataset.inline3d = "woven";
      } else {
        window.setTimeout(() => setPosterGone(true), 600);
      }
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
      handleRef.current?.remove?.();
      handleRef.current = null;
    };
  }, []);

  return (
    <div
      ref={boxRef}
      role="img"
      aria-label={label}
      className={`relative overflow-hidden ${className}`}
      style={{ backgroundColor: DEXI_GRAY }}
    >
      <DexiCanvas canvasRef={canvasRef} />
      {!posterGone && (
        <Image
          src={POSTER}
          alt=""
          fill
          sizes="(min-width: 1024px) 480px, 100vw"
          priority={priority}
          className={`pointer-events-none object-contain transition-opacity duration-500 ${
            phase === "live" ? "opacity-0" : "opacity-100"
          }`}
        />
      )}
      {phase === "live" && (
        <span className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-black/55 px-3 py-1 text-xs text-white">
          Drag to turn Dexi
        </span>
      )}
    </div>
  );
}
