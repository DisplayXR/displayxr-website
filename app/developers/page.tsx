import { Metadata } from "next";
import { PageLayout } from "@/components/layout/PageLayout";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { CodeSnippet } from "@/components/ui/CodeSnippet";
import { HELLO_WORLD } from "@/lib/data/web";
import { NATIVE_DOCS, NATIVE_PLATFORMS } from "@/lib/data/native";
import { engines } from "@/lib/data/generated";
import { enginePlugins } from "@/lib/data/compatibility";
import { DISCUSSIONS_URL, DOCS_URL, INLINE3D_DEMO_URL, REPO_URLS } from "@/lib/constants";
import { AppWindow, FileCode2, HelpCircle, Layers, LifeBuoy, MessagesSquare, Play } from "lucide-react";

export const metadata: Metadata = {
  title: "Developers",
  description:
    "Build for spatial displays: 3D web pages in a few lines of JavaScript, native OpenXR apps on Windows, macOS, Linux and Android, or Unity, Unreal and Godot. No spatial display needed to start.",
};

const link = "text-accent hover:text-accent-hover underline underline-offset-2";

// Install commands for the inline 3D agent tools (#ai-assistants). Plugin and
// marketplace names match displayxr-web's .claude-plugin/ and .agents/plugins/.
const CHATGPT_PLUGIN_URL = "https://chatgpt.com/plugins/plugin_asdk_app_6afea716345881919f6fe6568cfc4d8e";
const HOSTED_MCP_URL = "https://mcp.displayxr.org/mcp";
const CODEX_HOSTED = `codex mcp add displayxr-inline3d --url ${HOSTED_MCP_URL}`;
const CLAUDE_CODE_PLUGIN = `/plugin marketplace add DisplayXR/displayxr-web
/plugin install displayxr-inline3d@displayxr`;
const CODEX_PLUGIN = `codex plugin marketplace add DisplayXR/displayxr-web
codex plugin add displayxr-inline3d-codex@displayxr`;
const ANY_MCP_CLIENT = "npx -y @displayxr/inline3d-tools mcp";

// Versions come from the generated engine data (synced from each plug-in's
// release); platforms and status are authored, verified against the plug-in
// READMEs on 2026-10-05.
const ENGINE_FACTS: Record<string, { platforms: string; samplesLabel: string }> = {
  unity: { platforms: "Windows and macOS", samplesLabel: "Unity samples" },
  unreal: { platforms: "Windows, macOS and Android", samplesLabel: "Unreal test project" },
  godot: { platforms: "Windows", samplesLabel: "Sample project" },
};

const docs = [
  {
    title: "Extensions",
    body: "Where vanilla OpenXR stops on a spatial display, and the XR_DXR_* extension that covers each gap.",
    href: "/extensions",
    icon: <FileCode2 size={20} />,
  },
  {
    title: "Architecture",
    body: "How the runtime, the native compositors and the components fit together.",
    href: "/architecture",
    icon: <Layers size={20} />,
  },
  {
    title: "FAQ",
    body: "Hardware, platforms, project status.",
    href: NATIVE_DOCS.faq,
    icon: <HelpCircle size={20} />,
  },
  {
    title: "Troubleshooting",
    body: "Start with displayxr-cli selftest, then symptom, cause, fix.",
    href: NATIVE_DOCS.troubleshooting,
    icon: <LifeBuoy size={20} />,
  },
  {
    title: "Desktop apps",
    body: "3D inside Blender, 3D Slicer, ParaView and other tools' own viewports: where each integration stands.",
    href: "/platform-support#desktop-apps",
    icon: <AppWindow size={20} />,
  },
  {
    title: "Ask the community",
    body: "Questions, ideas and show-and-tell on GitHub Discussions.",
    href: DISCUSSIONS_URL,
    icon: <MessagesSquare size={20} />,
  },
];

export default function DevelopersPage() {
  return (
    <PageLayout
      title="Developers"
      description="Build for spatial displays on the web, natively, or in an engine. You don't need a spatial display to start."
    >
      <div className="max-w-4xl space-y-20">
        {/* Recommended first: the web. One snippet; the full guide is /browser#build. */}
        <section>
          <p className="mb-2 text-xs font-medium uppercase tracking-wider text-accent">Recommended for most new content</p>
          <h2 className="mb-4 text-2xl font-semibold text-text-primary">3D on the web</h2>
          <p className="mb-6 max-w-2xl text-text-secondary leading-relaxed">
            A few lines of JavaScript with{" "}
            <code className="font-mono text-sm">@displayxr/inline3d</code>,
            shared with a URL. In the DisplayXR Browser the page is 3D; in every
            other browser it is the same page in 2D.
          </p>
          <CodeSnippet code={HELLO_WORLD} label="index.html" />
          {/* Text from web-sdk, 2026-12-21: installHint() shipped in 1.71.0 (offset/zIndex in 1.72.0). */}
          <p className="mt-4 max-w-2xl text-sm text-text-secondary leading-relaxed">
            Optional: call <code className="font-mono text-xs">installHint()</code> (
            <code className="font-mono text-xs">import {"{ installHint }"} from &apos;@displayxr/inline3d&apos;</code>) to show
            visitors on an ordinary browser a small, dismissible &ldquo;View in 3D&rdquo; chip that links to{" "}
            <a href="/get" className="text-accent hover:text-accent-hover underline underline-offset-2">displayxr.org/get</a>.
            It is off unless you add it, and never shows where 3D already works.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button href="/browser#build">Full guide</Button>
          </div>
        </section>

        {/* The inline 3D tools for AI assistants: hosted connectors + local plugins.
            Distinct from "Let an AI agent drive your app" below, which is the
            runtime's own MCP server inside a native app. */}
        <section id="ai-assistants" className="scroll-mt-20">
          <p className="mb-2 text-xs font-medium uppercase tracking-wider text-accent">Free · read-only · no sign-in</p>
          <h2 className="mb-4 text-2xl font-semibold text-text-primary">Use it with your AI assistant</h2>
          <p className="mb-4 max-w-2xl text-text-secondary leading-relaxed">
            Ask Claude, ChatGPT or Codex to build an inline 3D page, and let it
            check its own work. The DisplayXR inline 3D tools give the assistant
            an authoring guide, a starter template, a page checker and a
            glTF/GLB model check. The checker runs the page in a simulated
            DisplayXR Browser, rendering both eye views, and in a plain 2D
            browser, then reports pass, warn or fail for each rule. Check a page
            by URL, or send its files: nothing is hosted or kept.
          </p>
          <a
            href={INLINE3D_DEMO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mb-4 inline-flex items-center gap-2 text-sm text-accent hover:text-accent-hover"
          >
            <Play className="h-4 w-4" aria-hidden="true" />
            Watch the 2-minute demo: one prompt in ChatGPT, from build to published page
          </a>
          <p className="mb-8 max-w-2xl text-sm text-text-secondary leading-relaxed">
            A pass means the page works in a simulated 3D browser. Look at it
            on a Spatial Display before you ship it.
          </p>

          <div className="grid gap-4 sm:grid-cols-2 [&>*]:min-w-0">
            <div className="rounded-lg border border-border bg-surface p-6">
              <h3 className="mb-1 text-lg font-semibold text-text-primary">Claude</h3>
              <p className="mb-4 text-xs text-text-secondary">claude.ai · Claude Desktop · mobile · Claude Code</p>
              <p className="mb-6 text-sm leading-relaxed text-text-secondary">
                In Claude&apos;s connector directory. Open the DisplayXR inline
                3D listing and choose <strong className="text-text-primary">Connect</strong>;
                the connector itself needs no sign-in.
              </p>
              <Button href="https://claude.ai/directory/connectors/displayxr-inline-3d">
                Open in Claude
              </Button>
            </div>

            <div className="rounded-lg border border-border bg-surface p-6">
              <h3 className="mb-1 text-lg font-semibold text-text-primary">ChatGPT and Codex</h3>
              <p className="mb-4 text-xs text-text-secondary">Available in ChatGPT</p>
              <p className="mb-4 text-sm leading-relaxed text-text-secondary">
                Open the DisplayXR inline 3D plugin in ChatGPT and add it to
                your chats; it needs no sign-in.
              </p>
              <div className="mb-6">
                <Button href={CHATGPT_PLUGIN_URL}>Open in ChatGPT</Button>
              </div>
              <p className="mb-4 text-sm leading-relaxed text-text-secondary">In Codex:</p>
              <CodeSnippet code={CODEX_HOSTED} label="terminal" />
            </div>
          </div>
          <div className="mt-4 rounded-lg border border-border bg-surface p-6">
            <h3 className="mb-1 text-lg font-semibold text-text-primary">Any other MCP client</h3>
            <p className="mb-4 max-w-2xl text-sm leading-relaxed text-text-secondary">
              Add the hosted server by URL in any client that takes a remote
              MCP server. It needs no sign-in.
            </p>
            <CodeSnippet code={HOSTED_MCP_URL} label="MCP server URL" />
          </div>
          <p className="mt-3 text-xs text-text-secondary">
            The hosted checker reaches public pages only. To check a page on
            localhost, use a local plugin.
          </p>

          <div className="mt-8 rounded-lg border border-border bg-surface p-6">
            <h3 className="mb-1 text-lg font-semibold text-text-primary">Local plugins</h3>
            <p className="mb-6 max-w-2xl text-sm leading-relaxed text-text-secondary">
              Run the checker on your own machine, so it can check pages on
              localhost too. You need Node.js and Chrome.
            </p>
            <div className="space-y-4">
              <CodeSnippet code={CLAUDE_CODE_PLUGIN} label="Claude Code" />
              <CodeSnippet code={CODEX_PLUGIN} label="Codex" />
              <CodeSnippet code={ANY_MCP_CLIENT} label="Any MCP client, such as Cursor (stdio)" />
            </div>
          </div>

          <p className="mt-6 text-sm text-text-secondary">
            <a href="https://mcp.displayxr.org/" target="_blank" rel="noopener noreferrer" className={link}>
              Setup page
            </a>{" "}
            ·{" "}
            <a href={`${REPO_URLS.web}/tree/main/services/inline3d-mcp`} target="_blank" rel="noopener noreferrer" className={link}>
              Source
            </a>{" "}
            ·{" "}
            <a href="/privacy#hosted-checker" className={link}>Privacy</a>{" "}
            ·{" "}
            <a href="/terms" className={link}>Terms</a>
          </p>
        </section>

        <div className="rounded-lg border border-accent/30 bg-accent/10 p-5">
          <p className="text-sm leading-relaxed text-text-secondary">
            <strong className="text-text-primary">No spatial display? Develop on sim-display.</strong>{" "}
            DisplayXR ships a simulated spatial display: native apps build, run
            and self-test on an ordinary monitor, in an ordinary window.{" "}
            <a href="/developers/native#quickstart" className={link}>How</a>
          </p>
        </div>

        <section>
          <h2 className="mb-4 text-2xl font-semibold text-text-primary">Native OpenXR apps</h2>
          <p className="mb-6 max-w-2xl text-text-secondary leading-relaxed">
            Start from a reference app, run it on sim-display, lint it, ship
            it. The recommended graphics API per platform:
          </p>
          <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {NATIVE_PLATFORMS.map((p) => (
              <a
                key={p.id}
                href={`/developers/native#${p.id}`}
                className="card-interactive rounded-lg border border-border bg-surface p-4"
              >
                <p className="text-sm text-text-secondary">{p.os}</p>
                <p className="text-lg font-semibold text-text-primary">{p.api}</p>
                {p.apiNote && <p className="text-xs text-text-secondary">{p.apiNote}</p>}
              </a>
            ))}
          </div>
          <Button variant="secondary" href="/developers/native">
            Native quickstart
          </Button>
        </section>

        <section>
          <h2 className="mb-4 text-2xl font-semibold text-text-primary">Unity, Unreal and Godot</h2>
          <p className="mb-6 max-w-2xl text-text-secondary leading-relaxed">
            Engine plug-ins with standard engine workflows, no custom forks.
          </p>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {engines.map((e) => {
              const facts = ENGINE_FACTS[e.id];
              const status = enginePlugins.find((p) => p.engine === e.name)?.status;
              return (
                <div key={e.id} className="rounded-lg border border-border bg-surface p-6">
                  <div className="mb-2 flex items-start justify-between gap-4">
                    <h3 className="text-lg font-semibold text-text-primary">{e.name}</h3>
                    {status && <Badge status={status} />}
                  </div>
                  <p className="mb-4 text-sm leading-relaxed text-text-secondary">
                    {[e.version && `Plug-in ${e.version}`, e.engineVersion, facts?.platforms]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
                    <a href={e.repoUrl} target="_blank" rel="noopener noreferrer" className={link}>
                      Plug-in
                    </a>
                    <a href={e.testRepoUrl} target="_blank" rel="noopener noreferrer" className={link}>
                      {facts?.samplesLabel ?? "Samples"}
                    </a>
                    {e.releaseUrl && (
                      <a href={e.releaseUrl} target="_blank" rel="noopener noreferrer" className={link}>
                        Release notes
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
          <p className="mt-6 text-sm text-text-secondary">
            See them running in the <a href="/demos" className={link}>demos</a>.
            Building into a desktop app such as Blender or ParaView instead? See{" "}
            <a href="/platform-support#desktop-apps" className={link}>desktop apps</a>{" "}
            on Platform Support.
          </p>
        </section>

        <section>
          <p className="mb-2 text-xs font-medium uppercase tracking-wider text-accent">Opt-in</p>
          <h2 className="mb-4 text-2xl font-semibold text-text-primary">Let an AI agent drive your app</h2>
          <p className="mb-4 max-w-2xl text-text-secondary leading-relaxed">
            With MCP enabled, the runtime hosts a{" "}
            <a href="https://modelcontextprotocol.io" target="_blank" rel="noopener noreferrer" className={link}>
              Model Context Protocol
            </a>{" "}
            server in each app, so an agent such as Claude Code can inspect it.
            With{" "}
            <code className="font-mono text-sm">XR_DXR_mcp_tools</code> your app
            adds its own tools (<code className="font-mono text-sm">play_pause</code>,{" "}
            <code className="font-mono text-sm">load_model</code>): calls arrive
            on the OpenXR event queue and you answer from your frame loop. Your
            app never links an MCP library.
          </p>
          <p className="mb-6 max-w-2xl text-sm text-text-secondary leading-relaxed">
            Off unless MCP is enabled on the machine; with it off, the
            extension&apos;s calls return unsupported and the app carries on.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button variant="secondary" href={REPO_URLS.mcp}>
              displayxr-mcp
            </Button>
            <Button variant="secondary" href="/extensions#XR_DXR_mcp_tools">
              XR_DXR_mcp_tools
            </Button>
          </div>
        </section>

        <section>
          <h2 className="mb-6 text-2xl font-semibold text-text-primary">Go deeper</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {docs.map((d) => (
              <Card key={d.title} title={d.title} icon={d.icon} href={d.href} className="h-full">
                <p className="text-sm leading-relaxed text-text-secondary">{d.body}</p>
              </Card>
            ))}
          </div>
          <p className="mt-6 text-sm text-text-secondary">
            Full documentation lives with the code, in the{" "}
            <a href={DOCS_URL} target="_blank" rel="noopener noreferrer" className={link}>
              runtime repo&apos;s docs
            </a>
            .
          </p>
        </section>
      </div>
    </PageLayout>
  );
}
