import { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { AnimateIn } from "@/components/ui/AnimateIn";
import { WovenEyePair } from "@/components/play/WovenEyePair";
import {
  COMMUNITY_APPS,
  CONTROLS,
  DISPLAY_MAKERS,
  FAQ_GROUPS,
  GAMES,
  PIPELINE,
  ROUTES,
  PLAY_PORTING_GUIDE,
  REPOS,
  RULES,
  SYSTEMS,
  TIMELINE,
  VENDOR_GUIDE,
  type PlaySystem,
} from "@/lib/data/play";
import { CONTACT_EMAIL, DISCUSSIONS_URL, DOWNLOAD_HREF } from "@/lib/constants";
import { socialMeta } from "@/components/apps/Product";
import { play } from "@/lib/data/generated";
import type { ReactNode } from "react";

// Versions and download links come from the synced release record; status,
// notes per game are authored in lib/data/play.ts (the site's
// generated-vs-authored split).
const { android, windows } = play;
// The release behind each system that has one; Steam on Linux has none yet.
const RELEASES: Record<PlaySystem["id"], { version: string | null; url?: string } | null> = {
  steam: null,
  windows: { version: windows.version, url: windows.installer?.url },
  android: { version: android.version, url: android.companion?.url },
};
const REPO_VERSIONS: Record<string, string | null> = {
  "displayxr-play": windows.version,
  "displayxr-play-android": android.version,
};
const gameAsset = (slug?: string) => (slug ? android.games.find((g) => g.slug === slug) : undefined);

const DESCRIPTION =
  "Existing games rendered from two eyes on spatial displays. Steam on Linux, Windows and Android, through the DisplayXR runtime. Real stereo, single-player titles, you keep your game.";

export const metadata: Metadata = {
  title: "DisplayXR Play",
  description: DESCRIPTION,
  // The card is an original illustration, never a game capture: a social card
  // travels without the page's context, so no publisher's art goes on it.
  ...socialMeta("DisplayXR Play", DESCRIPTION, "/play", {
    path: "/art/play/og.jpg",
    alt: "DisplayXR Play: an adventure scene on a desktop spatial display, with leaves and fireflies coming out of the screen",
  }),
};

// A product page in the Browser page's mold: full-bleed bands, big type, one
// idea per screen. Copy approved in the Nov 5, 2026 design pass. The hero is a
// real eye pair captured Nov 8, 2026 from the UE4 title through the D3D11 stereo
// layer on Steam for Linux (hub repo, docs/evidence/hero, moment 2); the title
// is not named until a public release carries it (site rule).
const Band = ({ children, className = "", id }: { children: ReactNode; className?: string; id?: string }) => (
  <section id={id} className={`scroll-mt-20 px-6 md:px-12 py-24 md:py-28 ${className}`}>
    <div className="mx-auto max-w-[1200px]">{children}</div>
  </section>
);

const Eyebrow = ({ children }: { children: ReactNode }) => (
  <p className="mb-4 text-sm font-medium uppercase tracking-wider text-accent">{children}</p>
);

const H2 = ({ children }: { children: ReactNode }) => (
  <h2 className="mb-5 max-w-3xl text-4xl md:text-5xl font-display tracking-tight text-text-primary leading-[1.08]">
    {children}
  </h2>
);

const Dot = ({ color }: { color: "green" | "blue" | "yellow" | "gray" }) => {
  const c = { green: "bg-success", blue: "bg-accent", yellow: "bg-warning", gray: "bg-text-secondary" }[color];
  return <span aria-hidden className={`inline-block h-2 w-2 rounded-full ${c}`} />;
};

const statusDot = { plays: "green", tested: "blue", partial: "yellow", refused: "gray" } as const;

const Chip = ({ children, tone }: { children: ReactNode; tone: "green" | "yellow" }) => (
  <span
    className={`shrink-0 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${
      tone === "green" ? "bg-success/15 text-success" : "bg-warning/15 text-warning"
    }`}
  >
    {children}
  </span>
);

function EyePair() {
  // The two views graphics-layer stereo rendered for one frame: the runtime's
  // captured eye atlas split in two, 1440x900 per eye, nothing retouched.
  const Eye = ({ label, src }: { label: string; src: string }) => (
    <div className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-border bg-[#0c1222]">
      <Image
        src={src}
        alt={`${label} view of the same game frame, rendered by graphics-layer stereo`}
        fill
        sizes="(min-width: 1024px) 30vw, 50vw"
        priority
        className="object-cover"
      />
      <div className="absolute bottom-2.5 left-3 rounded bg-black/55 px-1.5 py-0.5 text-[11px] uppercase tracking-wider text-white/80">
        {label}
      </div>
    </div>
  );
  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-2 gap-2.5">
        <Eye label="Left eye" src="/art/play/hero-left.webp" />
        <Eye label="Right eye" src="/art/play/hero-right.webp" />
      </div>
      <p className="text-sm text-text-secondary">
        One frame of a UE4 title, rendered twice by graphics-layer stereo on Steam for Linux and woven by the
        runtime for your display.
      </p>
    </div>
  );
}

export default function PlayPage() {
  return (
    <div className="bg-[#050507]">
      {/* S1 — Hero */}
      <section className="relative overflow-hidden px-6 md:px-12 pt-28 pb-20 md:pt-32 md:pb-24">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(1200px_600px_at_78%_40%,rgba(59,130,246,0.22),rgba(5,5,7,0)_60%)]"
        />
        <div className="relative mx-auto flex max-w-[1200px] flex-wrap items-center gap-12">
          <div className="min-w-0 max-w-xl flex-[1_1_520px]">
            <Eyebrow>DisplayXR Play</Eyebrow>
            <h1 className="mb-6 text-5xl md:text-7xl font-display tracking-tight text-white leading-[1.02]">
              Your games, in real 3D.
            </h1>
            <p className="mb-9 text-lg md:text-xl leading-relaxed text-white/85">
              Existing games rendered from two eyes on spatial displays. Steam on Linux,
              Windows and Android, through one runtime. Real stereo, never a depth trick.
              Single-player titles. You keep your game.
            </p>
            <div className="mb-6 flex flex-wrap gap-4">
              <Button href="#systems">Get it for your system</Button>
              <Button variant="secondary" href="#games" className="bg-black/45">
                What plays today
              </Button>
              <Button variant="secondary" href="#display-makers" className="bg-black/45">
                For display makers
              </Button>
            </div>
            <p className="mb-6 text-sm text-white/75">
              Install{" "}
              <a href={DOWNLOAD_HREF} className="text-white underline underline-offset-2 hover:text-accent-hover">
                DisplayXR
              </a>{" "}
              first: Play needs your display&apos;s plug-in to weave the two eyes.
            </p>
            <div className="flex flex-wrap gap-2.5 text-[13px]">
              {SYSTEMS.map((s) => (
                <span
                  key={s.id}
                  className="inline-flex items-center gap-2 rounded-full border border-border bg-[#0f0f12] px-3 py-1.5 text-text-primary"
                >
                  <Dot color={s.status === "available" ? "green" : "yellow"} />
                  {s.tagline} · {s.status}
                </span>
              ))}
            </div>
          </div>
          <div className="min-w-0 flex-[1_1_420px]">
            {/* Woven in the DisplayXR Browser; the flat pair everywhere else. */}
            <WovenEyePair left="/art/play/hero-left.webp" right="/art/play/hero-right.webp">
              <EyePair />
            </WovenEyePair>
          </div>
        </div>
      </section>

      {/* S2 — Pick your system */}
      <Band id="systems" className="bg-[#0b0c10]">
        <AnimateIn>
          <Eyebrow>Pick your system</Eyebrow>
          <H2>One program, three ways in.</H2>
          <p className="mb-12 max-w-2xl text-lg leading-relaxed text-text-secondary">
            The same stereo engine renders your game from two eye positions on every system. What
            differs is how it reaches you.
          </p>
          <div className="grid gap-5 md:grid-cols-3">
            {SYSTEMS.map((s) => {
              const live = s.status === "available";
              const release = RELEASES[s.id];
              return (
                <article
                  key={s.id}
                  className={`flex flex-col gap-4 rounded-2xl border p-7 ${
                    live ? "border-accent bg-[#121826]" : "border-border bg-surface"
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="text-xl font-semibold text-text-primary">{s.name}</h3>
                    <Chip tone={live ? "green" : "yellow"}>
                      {live ? (release?.version ? `Available · ${release.version}` : "Available") : "Preview"}
                    </Chip>
                  </div>
                  <p className="text-sm text-text-secondary">{s.how}</p>
                  <ol className="flex list-decimal flex-col gap-1.5 pl-5 text-sm text-text-primary/90">
                    {s.steps.map((st) => (
                      <li key={st}>{st}</li>
                    ))}
                  </ol>
                  <div className="mt-auto flex flex-wrap gap-2.5 pt-2">
                    <Button
                      href={release?.url ?? s.primary.href}
                      variant={live ? "primary" : "secondary"}
                    >
                      {s.primary.label}
                    </Button>
                    {s.secondary && (
                      <Button href={s.secondary.href} variant="secondary">
                        {s.secondary.label}
                      </Button>
                    )}
                  </div>
                  <p className="text-xs text-text-secondary">{s.note}</p>
                  {s.more && (
                    <p className="mt-1 text-xs text-text-secondary">
                      {s.more.text}{" "}
                      <Link href={s.more.href} className="text-accent hover:text-accent-hover">
                        {s.more.label} →
                      </Link>
                    </p>
                  )}
                </article>
              );
            })}
          </div>
          <div id="community" className="mt-14 scroll-mt-24">
            <h3 className="mb-2 text-xl font-semibold text-text-primary">From other authors</h3>
            <p className="mb-6 max-w-2xl text-sm leading-relaxed text-text-secondary">
              Apps by other authors with a DisplayXR output: emulators by AndrewGDX on Android, and a console
              capture bridge by NTM-3D on Windows. They are their authors&apos; projects: support, updates and
              issues go to the authors&apos; repositories. Bring your own software: no games or BIOS are shipped
              or linked.
            </p>
            <div className="grid gap-5 md:grid-cols-2">
              {COMMUNITY_APPS.map((a) => (
                <article key={a.id} className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-6">
                  <div>
                    <h4 className="text-lg font-semibold text-text-primary">{a.name}</h4>
                    <p className="text-xs text-text-secondary">
                      by{" "}
                      <a href={a.author.href} className="text-accent hover:text-accent-hover">
                        {a.author.name}
                      </a>{" "}
                      · release {a.release.label}
                    </p>
                  </div>
                  <p className="text-sm text-text-secondary">{a.text}</p>
                  <ul className="flex list-disc flex-col gap-1 pl-5 text-sm text-text-primary/90">
                    {a.facts.map((f) => {
                      if (typeof f === "string") return <li key={f}>{f}</li>;
                      const [before, after] = f.text.split(f.linkText);
                      return (
                        <li key={f.text}>
                          {before}
                          <a href={f.href} className="text-accent hover:text-accent-hover">{f.linkText}</a>
                          {after}
                        </li>
                      );
                    })}
                  </ul>
                  <div className="mt-auto flex flex-wrap gap-2.5 pt-2">
                    <Button href={a.download} variant="secondary">
                      {a.downloadLabel ?? "Download APK (zip)"}
                    </Button>
                    <Button href={a.repo} variant="secondary">
                      Source
                    </Button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </AnimateIn>
      </Band>

      {/* S3 — How it works */}
      <Band>
        <AnimateIn>
          <Eyebrow>How it works</Eyebrow>
          <H2>Two eyes from one game, then one hand-off.</H2>
          <p className="mb-8 max-w-2xl text-lg leading-relaxed text-text-secondary">
            Nothing in the middle depends on the operating system except the last step. Play has
            three routes to the two eyes, and the detector picks one per title. A fourth route is an
            app that already renders both eyes, such as Dolphin 3D.
          </p>
          <div className="mb-12 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {ROUTES.map((r) => (
              <div key={r.slug} className="rounded-2xl border border-border bg-[#0f0f12] p-6">
                <h3 className="mb-1 text-base font-semibold text-text-primary">{r.name}</h3>
                <p className="mb-3 font-mono text-xs text-accent">route = {r.slug}</p>
                <p className="text-sm text-text-secondary">{r.text}</p>
                {r.link && (
                  <Link href={r.link.href} className="mt-3 inline-block text-sm text-accent hover:text-accent-hover">
                    {r.link.label} →
                  </Link>
                )}
              </div>
            ))}
          </div>
          <ol className="flex flex-wrap items-stretch gap-3">
            {PIPELINE.map((p, i) => (
              <li key={p.n} className="contents">
                <div
                  className={`flex-[1_1_200px] rounded-2xl border p-6 ${
                    p.highlight ? "border-accent bg-[#0f1524]" : "border-border bg-[#0f0f12]"
                  }`}
                >
                  <p className="mb-2 font-mono text-xs text-accent">{p.n}</p>
                  <h3 className="mb-2 text-base font-semibold text-text-primary">{p.title}</h3>
                  <p className="text-sm text-text-secondary">{p.text}</p>
                </div>
                {i < PIPELINE.length - 1 && (
                  <span aria-hidden className="hidden items-center text-xl text-[#3f3f46] lg:flex">
                    &rarr;
                  </span>
                )}
              </li>
            ))}
          </ol>
        </AnimateIn>
      </Band>

      {/* S3b — For display makers */}
      <Band id="display-makers" className="bg-[#0b0c10]">
        <AnimateIn>
          <Eyebrow>For display makers</Eyebrow>
          <H2>Ship one plug-in. Get the games that Play supports.</H2>
          <p className="mb-12 max-w-2xl text-lg leading-relaxed text-text-secondary">
            Play never weaves or tracks. Your display&apos;s plug-in does, once, through the
            DisplayXR runtime, and the same plug-in serves the Browser, the demos and every
            OpenXR app. There is no per-title work on your side and nothing to re-test when a
            game updates.
          </p>
          <div className="grid gap-5 md:grid-cols-3">
            {DISPLAY_MAKERS.map((m) => (
              <div
                key={m.who}
                className={`rounded-2xl border p-7 ${
                  m.highlight ? "border-accent bg-[#121826]" : "border-border bg-surface"
                }`}
              >
                <p className="mb-2 text-xs font-medium uppercase tracking-wider text-accent">{m.who}</p>
                <h3 className="mb-2 text-xl font-semibold text-text-primary">{m.title}</h3>
                <p className="text-sm text-text-secondary">{m.text}</p>
              </div>
            ))}
          </div>
          <div className="mt-14 flex flex-wrap gap-14">
            <div className="min-w-0 flex-[1_1_440px]">
              <h3 className="mb-5 text-2xl font-display tracking-tight text-text-primary">Where it stands</h3>
              <ol className="flex flex-col gap-3">
                {TIMELINE.map((t) => (
                  <li key={t.when} className="flex gap-4 rounded-xl border border-border bg-[#0f0f12] p-4.5">
                    <span className="flex items-center gap-2 whitespace-nowrap pt-0.5 font-mono text-xs text-text-primary">
                      <Dot color={t.status === "live" ? "green" : t.status === "next" ? "yellow" : "gray"} />
                      {t.when}
                    </span>
                    <p className="text-sm text-text-secondary">{t.what}</p>
                  </li>
                ))}
              </ol>
            </div>
            <div className="min-w-0 flex-[1_1_440px]">
              <h3 className="mb-5 text-2xl font-display tracking-tight text-text-primary">Bringing a display</h3>
              <p className="mb-6 text-text-secondary">
                The vendor onboarding guide walks through the plug-in interface and the test
                scenes; the Components page lists what already ships with DisplayXR. Display and
                PC makers who want to run Play on a panel: start a thread in Discussions and we
                take it from there.
              </p>
              <div className="flex flex-wrap gap-3">
                <Button href={DISCUSSIONS_URL}>Display makers: talk to us</Button>
                <Button variant="secondary" href={VENDOR_GUIDE}>Vendor onboarding guide</Button>
                <Button variant="secondary" href="/developers/components">Components</Button>
              </div>
            </div>
          </div>
        </AnimateIn>
      </Band>

      {/* S4 — Compatibility */}
      <Band id="games">
        <AnimateIn>
          <Eyebrow>What plays today</Eyebrow>
          <H2>Games compatible with DisplayXR Play</H2>
          <p className="mb-9 max-w-2xl text-lg leading-relaxed text-text-secondary">
            Every game marked Plays or Partial was played in stereo by a person on a spatial display. A Refused row is a game Play turns off on purpose. A blue row has a profile in a public release but has not yet been played by a person at a 3D display. A title is listed once a public release has a profile for it and its 3D picture has been seen.
          </p>
          <div className="mb-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-[13px] text-text-primary/90">
            <span className="text-text-secondary">Legend:</span>
            <span className="inline-flex items-center gap-1.5"><Dot color="green" />Plays</span>
            <span className="inline-flex items-center gap-1.5"><Dot color="blue" />Not yet checked by a person</span>
            <span className="inline-flex items-center gap-1.5"><Dot color="yellow" />Partial</span>
            <span className="inline-flex items-center gap-1.5"><Dot color="gray" />Refused</span>
          </div>
          {/* Wording, placement and plain-text titles per Leia counsel (Dec 28, 2026): keep it word for word, directly above the list. */}
          <p className="mb-4 max-w-3xl text-sm leading-relaxed text-text-secondary">
            DisplayXR Play is not affiliated with, sponsored by, or endorsed by the publishers of the games listed here. Game names may be trademarks of their respective owners.
          </p>
          <div className="overflow-x-auto rounded-2xl border border-border bg-surface">
            <table className="w-full min-w-[900px] text-sm">
              <thead>
                <tr className="text-left text-xs uppercase tracking-wider text-text-secondary">
                  {["Game", "System", "Route", "Status", "Notes"].map((h) => (
                    <th key={h} className="border-b border-border px-4 py-3.5 font-medium">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1f1f22]">
                {GAMES.map((g) => (
                  <tr key={g.game}>
                    <td className="px-4 py-4 font-medium text-text-primary">
                      {/* Plain text Steam link (David, Interlace #6018 and #6024): no art, no parameters. */}
                      {g.steamAppId && !g.unnamed ? (
                        <a href={`https://store.steampowered.com/app/${g.steamAppId}/`} className="text-accent hover:text-accent-hover">{g.game}</a>
                      ) : (
                        g.game
                      )}
                      {g.unnamed && <span className="font-normal text-text-secondary"> (named at release)</span>}
                      {(() => {
                        const a = gameAsset(g.slug);
                        return a ? (
                          <a
                            href={a.url}
                            className="mt-1 block text-xs font-normal text-accent hover:text-accent-hover"
                            data-umami-event="play-mod-download"
                            data-umami-event-game={a.slug}
                          >
                            Download mod {a.version}
                          </a>
                        ) : null;
                      })()}
                    </td>
                    <td className="px-4 py-4 text-text-primary/90">{g.systems}</td>
                    <td className="px-4 py-4 text-text-primary/90">{g.route}</td>
                    <td className="px-4 py-4 text-text-primary">
                      <span className="inline-flex items-center gap-1.5">
                        <Dot color={statusDot[g.status]} />
                        {g.statusLabel}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-text-secondary">{g.notes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-4">
            <Button variant="secondary" href={DISCUSSIONS_URL}>Report a game</Button>
            <Button variant="secondary" href="#profiles">Settings per game</Button>
            <p className="text-sm text-text-secondary">
              Player reports go into the same table, marked as community reports.
            </p>
          </div>
          {/* David, 2026-12-30: name a title here once its profile is merged for
              the next release; it moves into the table when that release is public. */}
          <p className="mt-4 text-sm text-text-secondary">
            Coming in the next version of DXR Play for Windows:{" "}
            <a href="https://store.steampowered.com/app/860510/" className="text-accent hover:text-accent-hover">Little Nightmares II</a>.
          </p>
          <p className="mt-2 text-sm text-text-secondary">
            A publisher who wants a title taken off this list can write to{" "}
            <a href={`mailto:${CONTACT_EMAIL}`} className="text-accent hover:text-accent-hover">{CONTACT_EMAIL}</a>.
          </p>
        </AnimateIn>
      </Band>

      {/* S5 — Settings */}
      <Band id="profiles" className="bg-[#0b0c10]">
        <AnimateIn>
          <Eyebrow>You stay in control</Eyebrow>
          <H2>Settings for each game.</H2>
          <p className="mb-9 max-w-2xl text-lg leading-relaxed text-text-secondary">
            In DXR Play for Windows, you change a game&apos;s settings in the app&apos;s window. Which ones you get
            depends on the game; depth and convergence are the usual ones. What you change is saved for that game.
          </p>
          <div className="grid gap-5 md:grid-cols-3">
            {CONTROLS.map((c) => (
              <div key={c.title} className="rounded-2xl border border-border bg-[#0f0f12] p-6">
                <h3 className="mb-2 text-base font-semibold text-text-primary">{c.title}</h3>
                <p className="text-sm text-text-secondary">{c.text}</p>
              </div>
            ))}
          </div>
        </AnimateIn>
      </Band>

      {/* S6 — Rules */}
      <Band>
        <AnimateIn>
          <Eyebrow>The rules</Eyebrow>
          <H2>Four ground rules.</H2>
          <div className="mt-11 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {RULES.map((r) => (
              <div key={r.title} className="rounded-2xl border border-border bg-surface p-6">
                <h3 className="mb-2 text-base font-semibold text-text-primary">{r.title}</h3>
                <p className="text-sm text-text-secondary">{r.text}</p>
              </div>
            ))}
          </div>
        </AnimateIn>
      </Band>

      {/* S7 — Build with us */}
      <Band className="bg-[#0b0c10]">
        <AnimateIn>
          <div className="flex flex-wrap gap-14">
            <div className="min-w-0 flex-[1_1_440px]">
              <Eyebrow>Build with us</Eyebrow>
              <H2>Port a game, report a game, fix a pass.</H2>
              <p className="mb-6 text-lg leading-relaxed text-text-secondary">
                The porting guide explains the method behind every rule, with the measurements.
                Graphics-layer stereo runs on
                maintained forks of DXVK and vkd3d-proton.
              </p>
              <div className="flex flex-wrap gap-3">
                <Button href={PLAY_PORTING_GUIDE}>Read the porting guide</Button>
                <Button variant="secondary" href={DISCUSSIONS_URL}>Discussions</Button>
              </div>
            </div>
            <div className="flex min-w-0 flex-[1_1_440px] flex-col gap-3">
              {REPOS.map((r) => {
                const inner = (
                  <>
                    <span>
                      <span className="block font-mono text-sm text-text-primary">{r.name}</span>
                      <span className="block text-[13px] text-text-secondary">{r.text}</span>
                    </span>
                    <Chip tone={r.status === "live" ? "green" : "yellow"}>
                      {REPO_VERSIONS[r.name] ?? r.label}
                    </Chip>
                  </>
                );
                const cls =
                  "flex items-center justify-between gap-3 rounded-xl border border-border bg-[#0f0f12] px-5 py-4";
                return r.href ? (
                  <a key={r.name} href={r.href} className={`${cls} hover:border-accent`}>
                    {inner}
                  </a>
                ) : (
                  <div key={r.name} className={cls}>
                    {inner}
                  </div>
                );
              })}
            </div>
          </div>
        </AnimateIn>
      </Band>

      {/* S8 — FAQ, grouped by who asks */}
      <Band id="faq">
        <Eyebrow>Questions</Eyebrow>
        <H2>What people ask before they install.</H2>
        <div className="mt-10 flex flex-col gap-12">
          {FAQ_GROUPS.map((g) => (
            <div key={g.group}>
              <h3 className="mb-2 text-sm font-medium uppercase tracking-wider text-text-secondary">{g.group}</h3>
              <div className="divide-y divide-border">
                {g.items.map((f) => (
                  <details key={f.q} className="group py-5">
                    <summary className="cursor-pointer list-none text-lg font-medium text-text-primary">
                      {f.q}
                    </summary>
                    <p className="mt-3 max-w-3xl text-text-secondary">{f.a}</p>
                  </details>
                ))}
              </div>
            </div>
          ))}
        </div>
        <p className="mt-10 text-sm text-text-secondary">
          Game names appear here only to say which game a release supports. A question that is not
          here goes to Discussions.
        </p>
        <p className="mt-3 text-sm text-text-secondary">
          Game, store and engine names are trademarks of their owners. DisplayXR Play is not
          affiliated with or endorsed by any game publisher, store or engine maker.
        </p>
      </Band>
    </div>
  );
}
