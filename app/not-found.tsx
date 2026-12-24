import { Metadata } from "next";
import { Button } from "@/components/ui/Button";
import { DexiModel } from "@/components/dexi/DexiModel";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <section className="px-6 md:px-12 pt-28 pb-20 md:pt-36 md:pb-28">
      <div className="mx-auto grid max-w-[1100px] items-center gap-10 md:grid-cols-[1fr_minmax(0,440px)]">
        <div>
          <p className="mb-4 text-sm font-medium uppercase tracking-wider text-accent">404</p>
          <h1 className="mb-6 text-4xl md:text-6xl font-display tracking-tight text-text-primary leading-[1.05]">
            This page isn&rsquo;t here.
          </h1>
          <p className="mb-10 max-w-md text-base leading-relaxed text-text-secondary">
            The link may be old or mistyped. Dexi is here, though. On a spatial display, open this
            page in the DisplayXR Browser to see Dexi in 3D.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button href="/">Go to the home page</Button>
            <Button variant="secondary" href="/get">Get DisplayXR</Button>
          </div>
        </div>
        <DexiModel priority className="aspect-[4/5] w-full rounded-2xl border border-border" />
      </div>
    </section>
  );
}
