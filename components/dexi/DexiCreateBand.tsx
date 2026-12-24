import { AnimateIn } from "@/components/ui/AnimateIn";
import { CodeSnippet } from "@/components/ui/CodeSnippet";
import { Band, Eyebrow, H2, Lead } from "@/components/apps/Product";
import { DexiModel } from "@/components/dexi/DexiModel";

/** /create's example band: Dexi, the mascot, as a live model (David, Interlace #3723, 2026-12-24). */
export function DexiCreateBand() {
  return (
      <Band>
        <div className="grid items-center gap-10 md:grid-cols-[minmax(0,420px)_1fr]">
          <DexiModel className="aspect-[4/5] w-full rounded-2xl border border-border" />
          <AnimateIn>
            <Eyebrow>An example</Eyebrow>
            <H2>Meet Dexi.</H2>
            <Lead className="mb-6">
              Dexi is the DisplayXR mascot. This card is the kind of page you can ask for: one 3D
              model you can turn by dragging. In the DisplayXR Browser on a spatial display, you see
              Dexi in 3D.
            </Lead>
            <p className="mb-3 text-sm text-text-secondary">To make one with your own model, ask:</p>
            <CodeSnippet
              code="Make a page that shows my 3D model in 3D, on a plain gray background, and lets me turn it by dragging."
              label="ask"
            />
          </AnimateIn>
        </div>
      </Band>
  );
}
