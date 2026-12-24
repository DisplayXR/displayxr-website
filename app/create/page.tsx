import { Metadata } from "next";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { AnimateIn } from "@/components/ui/AnimateIn";
import { Button } from "@/components/ui/Button";
import { CodeSnippet } from "@/components/ui/CodeSnippet";
import { Band, Eyebrow, H2, Lead, socialMeta } from "@/components/apps/Product";
import { DexiModel } from "@/components/dexi/DexiModel";
import {
  CHATGPT_CONNECTOR_URL,
  CLAUDE_CONNECTOR_URL,
  CREATE_FAQ,
  CREATE_FEATURES,
  MADE,
  STARTER_PROMPTS,
  type MadeCard,
} from "@/lib/data/create";

export const metadata: Metadata = {
  title: "Make 3D by asking",
  description:
    "Tell an AI assistant what you want. It builds a web page, and the DisplayXR Browser shows it in 3D on a spatial display. Everywhere else the page shows in 2D.",
  ...socialMeta(
    "Make 3D by asking",
    "Tell an AI assistant what you want. It builds a web page, and the DisplayXR Browser shows it in 3D on a spatial display.",
    "/create",
  ),
};

function MadeTile({ card }: { card: MadeCard }) {
  const internal = card.url.startsWith("/");
  return (
    <a
      href={card.url}
      {...(internal ? {} : { target: "_blank", rel: "noopener noreferrer" })}
      className="card-interactive group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-surface"
      data-umami-event="create-made"
      data-umami-event-app={card.id}
    >
      <div className={`relative aspect-[3/2] overflow-hidden ${card.gradient ?? "bg-[#0b0c10]"}`}>
        {card.image && (
          <Image
            src={card.image}
            alt=""
            fill
            sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        )}
        {card.madeByAsking && (
          <span className="absolute left-3 top-3 rounded-full bg-black/70 px-3 py-1 text-xs font-medium text-white">
            Made by asking
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-6">
        <h3 className="mb-2 text-xl font-semibold text-text-primary">{card.name}</h3>
        <p className="mb-4 text-sm leading-relaxed text-text-secondary">{card.text}</p>
        <p className="mb-5 text-xs font-medium uppercase tracking-wider text-accent">Shows: {card.shows}</p>
        <span className="mt-auto inline-flex items-center gap-1 text-sm text-accent">
          Open <ArrowUpRight size={14} />
        </span>
      </div>
    </a>
  );
}

const Step = ({ n, title, children }: { n: number; title: string; children: React.ReactNode }) => (
  <div className="rounded-2xl border border-border bg-surface p-6 md:p-8">
    <p className="mb-3 font-display text-4xl text-accent">{n}</p>
    <h3 className="mb-3 text-xl font-semibold text-text-primary">{title}</h3>
    <div className="space-y-4 text-sm leading-relaxed text-text-secondary">{children}</div>
  </div>
);

export default function CreatePage() {
  return (
    <div className="bg-[#050507]">
      {/* Hero */}
      <section className="relative overflow-hidden px-6 md:px-12 pt-28 pb-16 md:pt-36 md:pb-24">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(1000px_520px_at_78%_25%,rgba(34,197,94,0.16),rgba(5,5,7,0)_60%),radial-gradient(900px_480px_at_15%_90%,rgba(59,130,246,0.16),rgba(5,5,7,0)_60%)]"
        />
        <div className="relative mx-auto max-w-[1200px]">
          <Eyebrow>Create</Eyebrow>
          <h1 className="mb-6 max-w-3xl text-5xl md:text-7xl font-display tracking-tight text-white leading-[1.02]">
            Make 3D by asking.
          </h1>
          <Lead className="text-white/85">
            Tell an AI assistant what you want. It builds a web page, and the DisplayXR Browser shows it
            in 3D.
          </Lead>
          <p className="mb-10 max-w-2xl text-sm leading-relaxed text-white/70">
            Seeing it in 3D takes a spatial display with the DisplayXR Browser. Everywhere else the page
            shows in 2D.
          </p>
          <div className="flex flex-wrap gap-4">
            <Button href="#start">Try it</Button>
            <Button variant="secondary" href="#made">See what people made</Button>
          </div>
        </div>
      </section>

      {/* The clip. PLACEHOLDER poster (a frame of the page from the clip) until
          the final cut lands (Dec 10-11): then a <video> with the 16:9 master
          (MP4 + WebM), this poster replaced by the editor's cover frame, and a
          <track kind="captions"> from the .vtt. Never name the child: not in
          the copy, the file names or the alt text. */}
      <Band className="!pt-0">
        <AnimateIn>
          <figure>
            <div className="relative aspect-video overflow-hidden rounded-2xl border border-border">
              <Image
                src="/art/create/hello-rex-poster.webp"
                alt="Hello, Rex!: a cartoon dinosaur waving in a sunny valley, the web page from the video."
                fill
                sizes="(min-width: 1200px) 1200px, 100vw"
                className="object-cover"
                priority
              />
              <span className="absolute bottom-4 left-4 rounded-full bg-black/70 px-3 py-1 text-xs font-medium text-white">
                Video coming soon
              </span>
            </div>
            <figcaption className="mt-5 flex flex-col gap-2 md:flex-row md:items-baseline md:justify-between">
              <p className="text-2xl font-display tracking-tight text-text-primary">Our youngest builder is ten.</p>
              <p className="text-xs text-text-secondary">AI-generated voice and 3D model.</p>
            </figcaption>
          </figure>
        </AnimateIn>
      </Band>

      {/* Three steps */}
      <Band id="start" className="bg-[#0b0c10]">
        <AnimateIn>
          <Eyebrow>Try it</Eyebrow>
          <H2>Three steps. Make it together.</H2>
          <Lead className="mb-12">
            A grown-up sets it up once. After that, whoever has the idea does the asking.
          </Lead>
        </AnimateIn>
        <div className="grid gap-5 lg:grid-cols-3">
          <Step n={1} title="Connect your assistant">
            <p>
              Add the DisplayXR inline 3D connector to ChatGPT or Claude. It is free and needs no
              sign-in.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button href={CHATGPT_CONNECTOR_URL} className="!px-4 !py-2">
                Add to ChatGPT
              </Button>
              <Button variant="secondary" href={CLAUDE_CONNECTOR_URL} className="!px-4 !py-2">
                Add to Claude
              </Button>
            </div>
            <p>
              In ChatGPT you can also search for &ldquo;DisplayXR inline 3D&rdquo; and choose Install.
              Using Codex or Claude Code?{" "}
              <a href="/developers#ai-assistants" className="text-accent underline underline-offset-2 hover:text-accent-hover">
                Developer setup
              </a>
              .
            </p>
          </Step>
          <Step n={2} title="Ask for what you want">
            <p>Say it in your own words. Some ideas to start from:</p>
            {STARTER_PROMPTS.length > 0 ? (
              <div className="space-y-3">
                {STARTER_PROMPTS.map((p) => (
                  <CodeSnippet key={p} code={p} label="ask" />
                ))}
              </div>
            ) : (
              <p className="italic">[Starter prompts: being run through the checker.]</p>
            )}
            <p>The assistant writes the page and checks it. It takes a few minutes.</p>
          </Step>
          <Step n={3} title="Open it in 3D">
            <p>
              On a spatial display, open the page in the{" "}
              <a href="/browser" className="text-accent underline underline-offset-2 hover:text-accent-hover">
                DisplayXR Browser
              </a>{" "}
              to see it in 3D.
            </p>
            <p>Anywhere else it opens as an ordinary 2D page, so you can still share it with anyone.</p>
          </Step>
        </div>
      </Band>

      {/* Example: Dexi, the mascot, as a live model (David, Interlace #3723, 2026-12-24) */}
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

      {/* What you can put in a page */}
      <Band>
        <AnimateIn>
          <Eyebrow>What you can make</Eyebrow>
          <H2>What can go in a page.</H2>
          <Lead className="mb-12">
            Ask for any of these, or mix them. Each one links to a small example.
          </Lead>
        </AnimateIn>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {CREATE_FEATURES.map((f) => (
            <a
              key={f.title}
              href={f.href}
              target="_blank"
              rel="noopener noreferrer"
              className="card-interactive flex flex-col rounded-2xl border border-border bg-surface p-6"
            >
              <div className="mb-2 flex items-center gap-2">
                <h3 className="text-base font-semibold text-text-primary">{f.title}</h3>
                {f.isNew && (
                  <span className="rounded-full border border-accent/40 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-accent">
                    New
                  </span>
                )}
              </div>
              <p className="mb-4 text-sm leading-relaxed text-text-secondary">{f.text}</p>
              <span className="mt-auto inline-flex items-center gap-1 text-sm text-accent">
                See an example <ArrowUpRight size={14} />
              </span>
            </a>
          ))}
        </div>
      </Band>

      {/* Gallery: one source with /apps */}
      <Band id="made" className="bg-[#0b0c10]">
        <AnimateIn>
          <Eyebrow>See what people made</Eyebrow>
          <H2>Made with DisplayXR on the web.</H2>
          <Lead className="mb-12">
            Every page here opens in any browser. On a spatial display, open it in the DisplayXR Browser
            to see the depth.
          </Lead>
        </AnimateIn>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {MADE.map((c, i) => (
            <AnimateIn key={c.id} delay={i * 60}>
              <MadeTile card={c} />
            </AnimateIn>
          ))}
        </div>
      </Band>

      {/* FAQ */}
      <Band>
        <AnimateIn>
          <Eyebrow>Questions</Eyebrow>
          <H2>Before you start.</H2>
        </AnimateIn>
        <div className="mt-8 grid gap-x-12 gap-y-8 md:grid-cols-2">
          {CREATE_FAQ.map((f) => (
            <div key={f.q}>
              <h3 className="mb-2 text-base font-semibold text-text-primary">{f.q}</h3>
              <p className="text-sm leading-relaxed text-text-secondary">{f.a}</p>
            </div>
          ))}
        </div>
        <div className="mt-16 flex flex-wrap gap-3">
          <Button href="/browser">Get the DisplayXR Browser</Button>
          <Button variant="secondary" href="/developers">Build it yourself</Button>
        </div>
      </Band>
    </div>
  );
}
