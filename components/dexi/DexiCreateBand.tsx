"use client";

import { useRef, useState } from "react";
import { AnimateIn } from "@/components/ui/AnimateIn";
import { CodeSnippet } from "@/components/ui/CodeSnippet";
import { H2, Lead } from "@/components/apps/Product";
import { DexiModel, DexiStage, type DexiClip, type DexiHandle } from "@/components/dexi/DexiModel";

const ASKS: { ask: string; clip: DexiClip }[] = [
  { ask: "Make Dexi wave", clip: "Wave" },
  { ask: "Boop Dexi\u2019s nose", clip: "Boop" },
];

/** /create's example: pick something to ask for, and Dexi does it. */
export function DexiCreateBand() {
  const dexi = useRef<DexiHandle>(null);
  const [asked, setAsked] = useState<string | null>(null);
  return (
    <DexiStage page="#050507">
      <div className="mx-auto max-w-[1200px] text-center">
        <AnimateIn className="flex flex-col items-center">
          <H2>Ask, and Dexi does it.</H2>
          <Lead className="mx-auto !mb-0 !text-white">Say what should happen in your page. Try one.</Lead>
        </AnimateIn>
        {/* Outside AnimateIn: opacity or a transform on an ancestor breaks the weave. */}
        <DexiModel
          ref={dexi}
          className="mx-auto aspect-square w-full max-w-[640px]"
        />
        <div className="relative z-10 mb-14 flex flex-wrap justify-center gap-3">
          {ASKS.map(({ ask, clip }) => (
            <button
              key={ask}
              type="button"
              aria-pressed={asked === ask}
              onClick={() => {
                setAsked(ask);
                dexi.current?.play(clip);
              }}
              data-umami-event="create-dexi-ask"
              className={`rounded-full border px-5 py-3 text-base transition-colors ${
                asked === ask
                  ? "border-white bg-white text-black"
                  : "border-transparent bg-black/70 text-white hover:bg-black"
              }`}
            >
              {ask}
            </button>
          ))}
        </div>
        <div className="mx-auto max-w-2xl text-left">
          <p className="mb-3 text-center text-sm text-white">Have a 3D model of your own? Ask for this:</p>
          <CodeSnippet
            wrap
            code="Make a page that shows my 3D model in 3D, on a plain gray background, and lets me turn it by dragging."
            label="ask"
          />
        </div>
      </div>
    </DexiStage>
  );
}
