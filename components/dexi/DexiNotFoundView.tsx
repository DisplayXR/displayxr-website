"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { DexiModel, DexiStage, type DexiHandle } from "@/components/dexi/DexiModel";

/** The first line is what everybody sees; clicking Dexi goes on to the next one. */
const LINES = [
  "I looked everywhere. Even behind my ears.",
  "Hey! That\u2019s my nose, not the back button.",
  "Whoever took this page, I hope it\u2019s in good hands.",
  "Honestly? I\u2019m the best thing on this page.",
];

/** The 404 page's body: Dexi says it. Nothing is sold here (David, 2026-12-25). */
export function DexiNotFoundView() {
  const dexi = useRef<DexiHandle>(null);
  const [line, setLine] = useState(0);
  return (
    <DexiStage page="var(--color-background)" className="!pt-[120px]">
      <div className="mx-auto grid max-w-[1100px] items-center gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] md:gap-4">
        <div className="relative z-10 order-2 text-center md:order-1 md:text-left">
          <p className="mb-5 text-sm font-medium uppercase tracking-wider text-white">
            404 &middot; page not found
          </p>
          <h1
            aria-live="polite"
            className="mb-10 min-h-[2.2em] lg:min-h-[3.3em] font-display text-4xl leading-[1.08] tracking-tight text-white lg:text-6xl"
          >
            &ldquo;{LINES[line]}&rdquo;
          </h1>
          <Button href="/">Take me home</Button>
        </div>
        <DexiModel
          ref={dexi}
          greet
          onTap={() => {
            setLine((n) => (n + 1) % LINES.length);
            dexi.current?.play("Boop");
          }}
          className="order-1 mx-auto aspect-square w-full max-w-[640px] md:order-2"
        />
      </div>
    </DexiStage>
  );
}
