import type { Metadata } from "next";
import { HeroSplat } from "@/components/browser/HeroSplat";
import { DexiNotFoundView } from "@/components/dexi/DexiNotFoundView";
import { DexiCreateBand } from "@/components/dexi/DexiCreateBand";
import { Inline3DNextProvider } from "@/components/sdk-preview/Inline3DNext";

// Hidden tester page: the /browser hero and Dexi on the web SDK version under
// test (the "inline3d-next" alias), next to the live pages on the pinned one.
// Delete once the site moves to that version.
export const metadata: Metadata = {
  title: "SDK preview",
  robots: { index: false, follow: false },
};

export default function SdkPreviewPage() {
  return (
    <Inline3DNextProvider>
      <div className="bg-[#050507]">
        <section className="relative min-h-[88vh] overflow-hidden">
          <HeroSplat />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#050507]/85 via-[#050507]/45 to-transparent"
          />
          <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-[#050507]" />
          <div aria-hidden className="pointer-events-none absolute inset-y-0 right-0 w-[12%] bg-gradient-to-l from-[#050507]/80 to-transparent" />
          <div aria-hidden className="pointer-events-none absolute inset-y-0 left-0 w-[6%] bg-gradient-to-r from-[#050507] to-transparent" />
          {/* Wide, low hero (past ~1.8:1, e.g. a tablet in landscape): the splat's far edges show at the
              top corners, so a wider, stronger side fade covers them (web-sdk, 2026-12-29). */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 hidden bg-[linear-gradient(90deg,#050507_3%,#050507d0_7%,#05050780_11%,#05050738_15%,#05050710_19%,transparent_23%,transparent_77%,#05050710_81%,#05050738_85%,#05050780_89%,#050507d0_93%,#050507_97%)] [@media(min-aspect-ratio:9/5)]:block"
          />
          <div className="pointer-events-none relative z-10 mx-auto flex min-h-[88vh] max-w-[1200px] items-center px-6 md:px-12 py-24">
            <h1 className="text-5xl md:text-7xl font-display tracking-tight text-white leading-[1.02]">
              SDK preview
            </h1>
          </div>
        </section>
      </div>
      <DexiNotFoundView />
      <DexiCreateBand />
    </Inline3DNextProvider>
  );
}
