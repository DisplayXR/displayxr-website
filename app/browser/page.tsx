import { Metadata } from "next";
import Image from "next/image";
import { ArrowUpRight, Check, Minus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { AnimateIn } from "@/components/ui/AnimateIn";
import { CodeSnippet } from "@/components/ui/CodeSnippet";
import { UseCaseGrid } from "@/components/web/UseCaseGrid";
import { BrowserPlatforms } from "@/components/web/BrowserPlatforms";
import { BrowserDownload } from "@/components/browser/BrowserDownload";
import { CodeTabs } from "@/components/browser/CodeTabs";
import { HeroSplat } from "@/components/browser/HeroSplat";
import { HELLO_WORLD_INSTALL, SDK_MODULES, browser } from "@/lib/data/web";
import {
  CODE_TABS,
  FAQ,
  FLAGSHIPS,
  MATRIX,
  MATRIX_OS,
  PILLARS,
} from "@/lib/data/browser";
import { REPO_URLS, WEB_SAMPLES_URL } from "@/lib/constants";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "DisplayXR Browser",
  description:
    "A Chromium-based browser for spatial displays. 3D products, movies, photos and video calls appear right inside the page, and every other site works exactly as it does today.",
};

// A product page, not a docs page (design spec §1): full-bleed bands, big
// type, one idea per screen, with the developer layer underneath. DRAFT copy
// from the spec; David may still adjust it.

const Band = ({ children, className = "", id }: { children: ReactNode; className?: string; id?: string }) => (
  <section id={id} className={`scroll-mt-20 px-6 md:px-12 py-24 md:py-32 ${className}`}>
    <div className="mx-auto max-w-[1200px]">{children}</div>
  </section>
);

const Eyebrow = ({ children }: { children: ReactNode }) => (
  <p className="mb-4 text-sm font-medium uppercase tracking-wider text-accent">{children}</p>
);

const H2 = ({ children }: { children: ReactNode }) => (
  <h2 className="mb-6 max-w-3xl text-4xl md:text-5xl font-display tracking-tight text-text-primary leading-[1.08]">
    {children}
  </h2>
);

export default function BrowserPage() {
  return (
    <div className="bg-[#050507]">
      {/* S1 — Hero. The page demonstrates itself: an interactive splat of our
          own scene behind the copy, through the SDK this page advertises (in
          depth in the DisplayXR Browser, 2D everywhere else). Camera-shot
          footage of a real display can join it later (spec §5). */}
      <section className="relative min-h-[88vh] overflow-hidden">
        <HeroSplat />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#050507]/85 via-[#050507]/45 to-transparent"
        />
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-[#050507]" />
        {/* Soft right edge: a splat lifted from one photo has ragged borders on wide screens. */}
        <div aria-hidden className="pointer-events-none absolute inset-y-0 right-0 w-[12%] bg-gradient-to-l from-[#050507]/80 to-transparent" />
        <div aria-hidden className="pointer-events-none absolute inset-y-0 left-0 w-[6%] bg-gradient-to-r from-[#050507] to-transparent" />
        {/* Wide, low hero (past ~1.8:1, e.g. a tablet in landscape): the splat's far edges show at the
            top corners, so a wider, stronger side fade covers them (web-sdk, 2026-12-29). */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 hidden bg-[linear-gradient(90deg,#050507_3%,#050507d0_7%,#05050780_11%,#05050738_15%,#05050710_19%,transparent_23%,transparent_77%,#05050710_81%,#05050738_85%,#05050780_89%,#050507d0_93%,#050507_97%)] [@media(min-aspect-ratio:9/5)]:block"
        />
        <div className="pointer-events-none relative z-10 mx-auto flex min-h-[88vh] max-w-[1200px] items-center px-6 md:px-12 py-24">
          <div className="max-w-xl">
            <Eyebrow>DisplayXR Browser</Eyebrow>
            <h1 className="mb-6 text-5xl md:text-7xl font-display tracking-tight text-white leading-[1.02] drop-shadow-[0_2px_24px_rgba(0,0,0,0.45)]">
              The web, in depth.
            </h1>
            <p className="mb-10 text-lg md:text-xl leading-relaxed text-white/85 drop-shadow">
              A Chromium-based browser for spatial displays. 3D models, movies,
              photos and video calls appear right inside the page, and
              every other site works exactly as it does today.
            </p>
            <div className="pointer-events-auto mb-4 flex flex-wrap gap-4">
              <BrowserDownload browser={browser} />
              <Button variant="secondary" href="/create" className="bg-black/45">
                Make your own
              </Button>
            </div>
            <p className="pointer-events-auto mb-8 text-sm text-white/75">
              Install{" "}
              <a href="/download" className="text-white underline underline-offset-2 hover:text-accent-hover">
                DisplayXR
              </a>{" "}
              first: the browser needs your display&apos;s plug-in to show 3D.
            </p>
            <div className="pointer-events-auto">
              <BrowserPlatforms />
            </div>
          </div>
        </div>
      </section>

      {/* S2 — The contrast band: no "Enter VR". */}
      <Band className="bg-[#0b0c10]">
        <AnimateIn>
          <Eyebrow>No &ldquo;Enter VR&rdquo;</Eyebrow>
          <H2>3D becomes part of the page, like images and video did.</H2>
          <p className="mb-12 max-w-2xl text-lg leading-relaxed text-text-secondary">
            On the web today, 3D usually means a button that takes the page away
            and asks for a headset. In the DisplayXR Browser the 3D stays in its
            place, next to the text, the price and the buttons. You scroll,
            click and read around it like any other content.
          </p>
          <div className="relative overflow-hidden rounded-2xl border border-border">
            <Image
              src="/art/browser/contrast.webp"
              alt="Illustration. Left, crossed out: the web today, a page replaced by an 'Enter VR' button. Right: the DisplayXR Browser, the same page with a shoe coming out of its product card in 3D, the page still readable around it."
              width={1200}
              height={800}
              className="h-auto w-full"
            />
            {/* The left laptop is the behaviour we do NOT want: cross it out and
                label both sides. Coordinates are in the image's own 1200x800
                space, so the overlay scales with it. */}
            <svg
              aria-hidden
              viewBox="0 0 1200 800"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 h-full w-full"
            >
              <g strokeLinecap="round" fill="none">
                <path d="M100 185 L535 462 M535 185 L100 462" stroke="#000" strokeOpacity="0.35" strokeWidth="22" />
                <path d="M100 185 L535 462 M535 185 L100 462" stroke="#ef4444" strokeWidth="13" />
              </g>
              <g fontFamily="inherit" fontSize="24" fontWeight="600" textAnchor="middle">
                <rect x="198" y="92" width="240" height="44" rx="22" fill="#0b0c10" fillOpacity="0.82" stroke="#ef4444" strokeWidth="2" />
                <text x="318" y="122" fill="#fca5a5">✕ The web today</text>
                <rect x="722" y="92" width="290" height="44" rx="22" fill="#0b0c10" fillOpacity="0.82" stroke="#3b82f6" strokeWidth="2" />
                <text x="867" y="122" fill="#93c5fd">✓ DisplayXR Browser</text>
              </g>
            </svg>
          </div>
        </AnimateIn>
      </Band>

      {/* S3b — Flagships, front and centre. */}
      <Band>
        <AnimateIn>
          <Eyebrow>Built with the DisplayXR Browser</Eyebrow>
          <H2>Sites you can open right now.</H2>
          <p className="mb-12 max-w-2xl text-lg leading-relaxed text-text-secondary">
            Each one is an ordinary website. Open it in any browser to look
            around; open it in the DisplayXR Browser on a spatial display to see
            it in depth. More, including 3D video chat, are on the{" "}
            <a href="/apps" className="text-accent hover:text-accent-hover underline underline-offset-2">
              Apps
            </a>{" "}
            page.
          </p>
        </AnimateIn>
        <div className="grid gap-6 md:grid-cols-2">
          {FLAGSHIPS.map((f, i) => (
            <AnimateIn key={f.id} delay={i * 80}>
              <a
                href={f.url}
                target="_blank"
                rel="noopener noreferrer"
                data-umami-event="flagship-outbound"
                data-umami-event-site={f.id}
                data-status={f.status}
                className="card-interactive group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-surface"
              >
                <div className="relative aspect-[16/10] overflow-hidden">
                  <Image src={f.image} alt="" fill sizes="(min-width: 1024px) 33vw, 100vw" className="object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <h3 className="mb-2 flex items-center gap-2.5 text-xl font-semibold text-text-primary">
                    {f.icon && <Image src={f.icon} alt="" width={32} height={32} className="h-8 w-8 flex-none rounded-lg" />}
                    {f.name}
                  </h3>
                  <p className="mb-4 text-sm leading-relaxed text-text-secondary">{f.story}</p>
                  <ul className="mb-5 flex flex-wrap gap-1.5">
                    {f.uses.map((u) => (
                      <li key={u} className="rounded-full border border-border px-2.5 py-0.5 font-mono text-xs text-text-secondary">
                        {u}
                      </li>
                    ))}
                  </ul>
                  <span className="mt-auto inline-flex items-center gap-1 text-sm text-accent">
                    Open live <ArrowUpRight size={14} />
                  </span>
                </div>
              </a>
            </AnimateIn>
          ))}
        </div>
        <div className="mt-8">
          <Button variant="secondary" href={WEB_SAMPLES_URL}>Try the live samples →</Button>
        </div>
      </Band>

      {/* S3 — Pillars. */}
      <Band className="bg-[#0b0c10]">
        <AnimateIn>
          <Eyebrow>What it does</Eyebrow>
          <H2>What it does on a spatial display.</H2>
        </AnimateIn>
        <div className="mt-12 space-y-14">
          {PILLARS.map((p, i) => (
            <AnimateIn key={p.id} delay={i * 40}>
              <div className="grid gap-6 md:grid-cols-[120px_1fr] md:items-start">
                <Image src={p.icon} alt="" width={96} height={96} className="h-20 w-20 md:h-24 md:w-24" />
                <div className="max-w-2xl">
                  <h3 className="mb-3 text-2xl md:text-3xl font-semibold tracking-tight text-text-primary">{p.title}</h3>
                  <p className="mb-3 text-lg leading-relaxed text-text-secondary">{p.body}</p>
                  <p className="text-sm font-medium text-accent">{p.platforms}</p>
                  {p.footnote && <p className="mt-2 text-sm text-text-secondary">{p.footnote}</p>}
                  {p.link && (
                    <a
                      href={p.link.href}
                      {...(p.link.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      className="mt-3 inline-flex items-center gap-1 text-sm text-accent hover:text-accent-hover"
                    >
                      {p.link.label} →
                    </a>
                  )}
                </div>
              </div>
            </AnimateIn>
          ))}
        </div>
      </Band>

      {/* S4 — Examples, tiers 2 and 3 (flagships are tier 1, above). */}
      <Band id="examples">
        <AnimateIn>
          <Eyebrow>Examples</Eyebrow>
          <H2>What people do with it.</H2>
          <p className="mb-12 max-w-2xl text-lg leading-relaxed text-text-secondary">
            Every example below is safe to open in any browser: you get the
            ordinary 2D page, and depth on a spatial display.
          </p>
        </AnimateIn>
        <UseCaseGrid />
        <p className="mt-12 text-text-secondary">
          Want to make one yourself, with no code?{" "}
          <a href="/create" className="text-accent hover:text-accent-hover underline underline-offset-2">
            Make 3D by asking
          </a>
          . Developers: small samples, one SDK feature each, are on the{" "}
          <a href={WEB_SAMPLES_URL} target="_blank" rel="noopener noreferrer" className="text-accent hover:text-accent-hover underline underline-offset-2">
            samples page
          </a>
          , with their source in{" "}
          <a href={REPO_URLS.web} target="_blank" rel="noopener noreferrer" className="text-accent hover:text-accent-hover underline underline-offset-2">
            displayxr-web
          </a>
          .
        </p>
      </Band>

      {/* S6 — Build for it: the developer layer. */}
      <Band id="build" className="bg-[#0b0c10]">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[1fr_1.25fr] [&>*]:min-w-0">
          <div>
            <Eyebrow>Build for it</Eyebrow>
            <H2>The 3D web is already here. Add yours in a few lines.</H2>
            <p className="mb-6 text-lg leading-relaxed text-text-secondary">
              Every API degrades to an ordinary 2D view in other browsers, so a
              page ships safely everywhere with no feature-detection
              boilerplate.
            </p>
            <CodeSnippet code={HELLO_WORLD_INSTALL} label="terminal" />
            <p className="mt-6 text-sm text-text-secondary">
              Works with three.js · PlayCanvas · glTF / GLB (Draco, meshopt,
              KTX2) · Gaussian splats · side-by-side and top-bottom video ·
              WebRTC.
            </p>
            <p className="mt-4 text-sm text-text-secondary">
              In display space, <code className="font-mono">+z</code> points
              out of the glass, toward the viewer.
            </p>
            <p className="mt-4 text-sm text-text-secondary">
              <a href={`${REPO_URLS.web}/blob/main/docs/authoring-inline-3d.md`} target="_blank" rel="noopener noreferrer" className="text-accent hover:text-accent-hover underline underline-offset-2">
                Authoring guide
              </a>{" "}
              ·{" "}
              <a href={WEB_SAMPLES_URL} target="_blank" rel="noopener noreferrer" className="text-accent hover:text-accent-hover underline underline-offset-2">
                Live samples
              </a>{" "}
              · Building a native app instead?{" "}
              <a href="/developers" className="text-accent hover:text-accent-hover underline underline-offset-2">
                Developers
              </a>
            </p>
            <p className="mt-4 text-sm text-text-secondary">
              Building with Claude, ChatGPT or Codex? Give it the authoring
              guide and a page checker:{" "}
              <a href="/developers#ai-assistants" className="text-accent hover:text-accent-hover underline underline-offset-2">
                use it with your AI assistant
              </a>
              .
            </p>
          </div>
          <div>
            <CodeTabs tabs={CODE_TABS} />
            <div className="mt-10 overflow-hidden rounded-lg border border-border">
              <table className="w-full text-sm">
                <tbody>
                  {SDK_MODULES.map((m) => (
                    <tr key={m.path} className="border-b border-border last:border-0">
                      <td className="sm:whitespace-nowrap px-4 py-3 align-top font-mono text-text-primary">{m.path}</td>
                      <td className="px-4 py-3 text-text-secondary">
                        {m.what}
                        {m.preview && <span className="ml-2 rounded-full border border-border px-2 py-0.5 text-xs">preview</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-xs text-text-secondary">
              Modules marked preview can change their options in a minor
              release.
            </p>
          </div>
        </div>
      </Band>

      {/* S8 — Platform matrix. */}
      <Band>
        <Eyebrow>Where it runs</Eyebrow>
        <H2>Windows, macOS, Android and Linux. A few features are still coming to macOS.</H2>
        <div className="mt-10 overflow-x-auto rounded-lg border border-border">
          <table className="w-full min-w-[560px] text-sm">
            <thead>
              <tr className="border-b border-border text-left">
                <th className="px-4 py-3 font-medium text-text-secondary">Feature</th>
                {MATRIX_OS.map((os) => (
                  <th key={os} className="px-4 py-3 text-center font-medium text-text-primary">{os}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {MATRIX.map((r) => (
                <tr key={r.feature} className="border-b border-border last:border-0">
                  <td className="px-4 py-3 text-text-secondary">
                    {r.feature}
                    {r.note && (
                      <span className="block text-xs opacity-80">
                        {r.note}
                        {r.noteLink && (
                          <>
                            {" "}
                            <a href={r.noteLink.href} target="_blank" rel="noopener noreferrer" className="text-accent hover:text-accent-hover underline underline-offset-2">
                              {r.noteLink.label}
                            </a>
                          </>
                        )}
                      </span>
                    )}
                  </td>
                  {r.cells.map((c, i) => (
                    <td key={i} className="px-4 py-3 text-center">
                      {c === "yes" ? (
                        <Check size={16} className="inline text-accent" aria-label="yes" />
                      ) : c === "soon" ? (
                        <span className="text-xs text-text-secondary">soon</span>
                      ) : (
                        <Minus size={16} className="inline text-text-secondary/60" aria-label="not available" />
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-text-secondary">
          A dash means not offered, or not yet verified on that platform. Linux:
          Ubuntu 24.04 or 26.04, with the DisplayXR runtime installed.
        </p>
      </Band>

      {/* S9 — FAQ. */}
      <Band className="bg-[#0b0c10]">
        <Eyebrow>Questions</Eyebrow>
        <div className="mt-6 max-w-3xl divide-y divide-border border-y border-border">
          {FAQ.map((f) => (
            <details key={f.q} className="group py-5">
              <summary className="cursor-pointer list-none text-lg font-medium text-text-primary">
                {f.q}
                <span className="float-right text-text-secondary group-open:rotate-45 transition-transform">+</span>
              </summary>
              <p className="mt-3 leading-relaxed text-text-secondary">{f.a}</p>
            </details>
          ))}
        </div>
      </Band>

      {/* S10 — Closing download band. */}
      <Band>
        <div className="rounded-2xl border border-border bg-surface p-10 md:p-16 text-center">
          <h2 className="mb-4 text-4xl md:text-5xl font-display tracking-tight text-text-primary">
            See the web in depth.
          </h2>
          <p className="mx-auto mb-8 max-w-xl text-text-secondary">
            Free for Windows, macOS, Android and Linux.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <BrowserDownload browser={browser} />
            <Button variant="secondary" href="/download">
              All downloads
            </Button>
          </div>
        </div>
      </Band>
    </div>
  );
}
