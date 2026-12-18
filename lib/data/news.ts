/**
 * Latest-updates feed ("What's new").
 *
 * AUTHORED DATA — this file is hand/agent-written and is NOT touched by
 * `scripts/sync-org.mjs`. Do not move it under `lib/data/generated/`; that
 * directory is machine-written and direct-committed to `main` by CI, and any
 * edit there is silently overwritten on the next sync.
 *
 * The mechanical half of the pipeline (detecting that *something happened*)
 * lives in the sync generator, which writes candidate events to
 * `lib/data/generated/news-candidates.json`. The editorial half — deciding
 * whether an event is news, and writing the sentence — is the `/sync-website`
 * skill in the `displayxr-runtime` hub, which promotes candidates into the
 * array below via a PR.
 *
 * ── What belongs here ────────────────────────────────────────────────────────
 * The test: can you state it as a capability that did not exist last month, in
 * ten words or fewer, without a version number? If the sentence collapses to
 * "we shipped a build", it is not news.
 *
 *   tier "banner"  First-of-kind. A new OS, graphics API, engine, vendor,
 *                  product surface, input class, standards milestone, or a
 *                  headline capability. Appears in the homepage ticker.
 *   tier "list"    Real but incremental — a named feature inside an existing
 *                  surface, a new demo, a distribution milestone. `/news` only.
 *   (excluded)     Version bumps with no named feature, bundle releases, ABI
 *                  bumps, ADRs with no user-visible effect, CI, refactors,
 *                  doc reorganisation, bug fixes. These never get an entry.
 *
 * Vendor names are allowed when the vendor *is* the news (a new vendor
 * onboarding, a new input source). Vendor version bumps are not news. The
 * homepage stays vendor-neutral in its own prose — see CLAUDE.md.
 *
 * `date` is the day the thing became true for a user (the release date, the
 * merge date upstream), not the day the entry was written. Ordering and
 * expiry both key off it.
 */

export type NewsKind =
  | "platform"
  | "graphics-api"
  | "engine"
  | "product"
  | "standards"
  | "vendor"
  | "capability"
  | "demo"
  | "community";

export type NewsTier = "banner" | "list";

export interface NewsItem {
  /** Stable slug — also the anchor on /news. Never recycle one. */
  id: string;
  /** ISO date the news became true for a user. */
  date: string;
  kind: NewsKind;
  tier: NewsTier;
  /** Benefit-first, <= 60 chars, no bare version number. */
  headline: string;
  /** One sentence of detail — shown on /news, not in the ticker. */
  blurb?: string;
  /** Where the headline points: a release, spec, doc, or demo page. */
  href: string;
  /**
   * Rare manual override — keeps an item in the ticker past the normal
   * window (e.g. a launch you want to run through an event). ISO date.
   */
  pinnedUntil?: string;
  /**
   * Ticker ordering weight. Default 0; higher sorts first, ties fall back to
   * date. Use `1` and only for a genuine landmark — something whose importance
   * outlives the news cycle it shipped in.
   *
   * This exists because recency alone cannot express "this one matters more".
   * The Khronos author-ID registration lost a ticker slot to a browser version
   * bump that shipped six days later, which is the wrong outcome.
   *
   * Deliberately scoped: it reorders the ticker ONLY. It does not extend the
   * freshness window (that is `pinnedUntil`), and it does not reorder /news,
   * which stays strictly chronological so the archive reads as a timeline.
   * Every item being a landmark means none of them are — keep this rare.
   */
  priority?: number;
}

/** How long a banner item stays in the homepage ticker. */
export const BANNER_MAX_AGE_DAYS = 90;

/** Never show more than this many at once, however much has shipped. */
export const BANNER_MAX_ITEMS = 4;

export const NEWS_KIND_LABELS: Record<NewsKind, string> = {
  platform: "Platform",
  "graphics-api": "Graphics API",
  engine: "Engine",
  product: "Product",
  standards: "Standards",
  vendor: "Vendor",
  capability: "Capability",
  demo: "Demo",
  community: "Community",
};

/**
 * Reverse-chronological. Newest first — keep it that way when adding.
 */
export const NEWS: NewsItem[] = [
  {
    id: "godot-plugin-preview",
    date: "2026-12-18",
    kind: "engine",
    tier: "banner",
    headline: "Godot joins Unity and Unreal: plug-in preview",
    blurb:
      "A Godot 4.8 plug-in for Windows renders eye-tracked stereo through Godot's own XR path, with camera- and display-centric rig nodes, 2D/3D switching and a sample project.",
    href: "https://github.com/DisplayXR/displayxr-godot/releases/tag/v0.1.0",
  },
  {
    id: "dxr-play-windows",
    date: "2026-12-14",
    kind: "product",
    tier: "banner",
    headline: "DXR Play for Windows: PC games you own, in 3D",
    blurb:
      "The first public release of DXR Play sets up games from your Steam library, one at a time, so they draw a second view for the other eye, and the DisplayXR runtime shows both on a spatial display. For 64-bit Windows 11 and Direct3D 11 and 12 games. Few games have a tested profile so far; others may stay flat, show faults or not start. Free, with a signed setup.",
    href: "/play",
  },
  {
    id: "pelagia-made-by-asking",
    date: "2026-12-12",
    kind: "demo",
    tier: "list",
    headline: "Pelagia: a 3D ocean made by asking an AI",
    blurb:
      "An underwater scene of glowing jellyfish you can turn and tap, made by asking ChatGPT with the DisplayXR connector on the DisplayXR Web SDK: 3D in the DisplayXR Browser on a spatial display, 2D in any other browser.",
    href: "/create/pelagia",
  },
  {
    id: "play-armsx2-stereoscopic",
    date: "2026-12-03",
    kind: "product",
    tier: "list",
    headline: "ARMSX2 stereoscopic by AndrewGDX gains a DisplayXR output",
    blurb:
      "AndrewGDX's stereoscopic fork of the ARMSX2 emulator for Android now hands both eyes to the DisplayXR runtime for the spatial display; pick DisplayXR in its stereo settings. An AndrewGDX project, with DisplayXR builds released December 3. Bring your own software.",
    href: "/play#community",
  },
  {
    id: "play-ppsspp-stereoscopic",
    date: "2026-12-03",
    kind: "product",
    tier: "list",
    headline: "PPSSPP stereoscopic by AndrewGDX gains a DisplayXR output",
    blurb:
      "AndrewGDX's stereoscopic fork of the PPSSPP emulator for Android hands both eyes to the DisplayXR runtime for the spatial display, on Vulkan. An AndrewGDX project, with DisplayXR builds released December 3. Bring your own software.",
    href: "/play#community",
  },
  {
    id: "play-dolphin-3d",
    date: "2026-11-28",
    kind: "product",
    tier: "list",
    headline: "Dolphin 3D for Android: an emulator with a DisplayXR output",
    blurb:
      "Dolphin 3D, based on the Dolphin emulator, renders every frame twice, once for each eye, and hands the pair to the DisplayXR runtime, which prepares it for the spatial display. Preview v0.1.0, a signed APK for Android released November 25, needs the DisplayXR runtime for Android 2.68.2 or later. Bring your own software: no games, BIOS or firmware are shipped or linked. Not made or endorsed by the Dolphin team.",
    href: "/play/dolphin",
  },
  {
    id: "inline3d-ai-assistants",
    date: "2026-11-19",
    kind: "product",
    tier: "banner",
    headline: "Claude can now build and check your 3D web pages",
    blurb:
      "The DisplayXR inline 3D connector is in Claude's connector directory: it gives Claude an authoring guide, a starter template and a checker that runs a page in a simulated 3D browser. It is coming to ChatGPT and Codex, and local plugins for Claude Code and Codex are available now. Free, read-only, no sign-in.",
    href: "/developers#ai-assistants",
  },
  {
    id: "stylus-input-providers",
    date: "2026-11-16",
    kind: "capability",
    tier: "banner",
    headline: "Draw on the glass with any vendor's 6-DoF stylus",
    blurb:
      "Input providers can now expose a 6-DoF stylus (ADR-034 Amendment 8). The runtime serves the standard stylus profile of the public XR_LOGITECH_mx_ink_stylus_interaction extension for any vendor's pen, puts one pen on the user's dominant hand and registers the tip to the physical glass, so a pen touching the panel lands where the app draws that point. The sim_stylus reference provider draws with the desktop mouse for testing without a pen, and the DisplayXR Unreal plug-in 0.12.0 reads the pen as Unreal keys, motion sources and haptics; Unity support follows in its next release. Needs the DisplayXR runtime 2.68.0 or later; so far it has been tested with the simulator, not a hardware pen.",
    href: "https://github.com/DisplayXR/displayxr-runtime/blob/main/docs/guides/input-provider-onboarding.md",
  },
  {
    id: "displayxr-play",
    date: "2026-11-10",
    kind: "product",
    tier: "banner",
    headline: "DisplayXR Play: existing games in real stereo",
    blurb:
      "DisplayXR Play brings existing games to spatial displays, rendered from two eyes. The Android lane is available now; the PC side, for Steam on Linux and SteamOS and for Windows, is in private preview; its public release will be dated here.",
    href: "/play",
  },
  {
    id: "android-tablet-bundle",
    date: "2026-11-09",
    kind: "platform",
    tier: "list",
    headline: "One zip installs DisplayXR on an Android 3D tablet",
    blurb:
      "The Android tablet bundle carries the DisplayXR runtime with the display plug-in built in, the DisplayXR Browser and the five demos. Unzip it and run install-from-computer.sh to sideload everything over adb. It is for developers and testers, not a store listing.",
    href: "https://github.com/DisplayXR/displayxr-installer/releases/tag/android-bundle-2026-11-09",
  },
  {
    id: "sdk-tab-share",
    date: "2026-11-08",
    kind: "capability",
    tier: "list",
    headline: "Share a browser tab in 3D from a web page",
    blurb:
      "@displayxr/inline3d 1.51 adds openTabShare() to ./call: the page opens the tab picker and sends the picked tab into a call. In a DisplayXR Browser with stereo tab capture the tab arrives as side-by-side 3D, so receivers need nothing new; anywhere else it is shared flat.",
    href: "https://github.com/DisplayXR/displayxr-web/blob/main/docs/call.md",
  },
  {
    id: "share-3d",
    date: "2026-11-04",
    kind: "capability",
    tier: "banner",
    headline: "Share a running 3D app in a video call, in 3D",
    blurb:
      "With XR_DXR_app_share (ADR-061), a running DisplayXR app appears in a call as a camera named “DisplayXR: <app> (3D)”, and every share asks for consent first. A receiver with a spatial display sees it in 3D. Windows, with the DisplayXR runtime 2.62.0 or later and the DisplayXR Browser 1.9.2 or later; in-process OpenGL apps are not shared.",
    href: "https://github.com/DisplayXR/displayxr-runtime/blob/main/docs/adr/ADR-061-3d-screen-share.md",
  },
  {
    id: "slicer-paraview-previews",
    date: "2026-11-02",
    kind: "capability",
    tier: "banner",
    headline: "3D Slicer and ParaView show 3D in their own views",
    blurb:
      "First preview releases of the 3D Slicer and ParaView integrations: 3D inside the app's own 3D view through the DisplayXR texture target, with no separate OpenXR window. The 3D Slicer module adds organ segmentation in 3D; the ParaView one adds live depth and screen-plane controls and gamepad navigation. Research use only, not for diagnosis or treatment.",
    href: "/platform-support#desktop-apps",
  },
  {
    id: "wordpress-3d-photos",
    date: "2026-11-01",
    kind: "product",
    tier: "list",
    headline: "Show 3D photos on a WordPress site",
    blurb:
      "The DisplayXR 3D Photos plugin adds a shortcode and a 3D Photo block. Stereo photos show in 3D in the DisplayXR Browser on a spatial display, and as a normal photo in every other browser. Side-by-side pictures and separate left and right files both work.",
    href: "https://github.com/DisplayXR/displayxr-web/releases/tag/wordpress-v0.1.1",
  },
  {
    id: "open-tracking-provider",
    date: "2026-10-31",
    kind: "capability",
    tier: "banner",
    headline: "Head tracking from an ordinary camera",
    blurb:
      "The open camera tracking provider is the first viewer-tracking provider: open face models turn a built-in camera into head and eye tracking, so a display with no tracker of its own still gets head-coupled parallax. It ships first for macOS on Apple silicon, as an installer, and needs the DisplayXR runtime 2.58.0 or later. A display that tracks the viewer itself always takes precedence.",
    href: "https://github.com/DisplayXR/displayxr-tracking-open/releases/tag/v0.1.0",
  },
  {
    id: "texture-target",
    date: "2026-10-26",
    kind: "capability",
    tier: "banner",
    headline: "3D inside an app's own viewport, no overlay window",
    blurb:
      "With XR_DXR_win32_window_binding v9 (ADR-060), an app hands the runtime a texture and the rect where it draws it; the display processor weaves into that texture and the app presents it in its own viewport, so its menus, gizmos and input stay its own. Integrations for desktop apps such as Blender, 3D Slicer and ParaView are in development.",
    href: "/platform-support#desktop-apps",
  },
  {
    id: "conversion-providers",
    date: "2026-10-15",
    kind: "capability",
    tier: "banner",
    headline: "2D-to-3D conversion, from any model, on any box",
    blurb:
      "Conversion is now a plug-in type of its own: a display vendor or a model maker ships a provider, the runtime hosts it in a supervised out-of-process host, and apps ask for depth, views or splats through XR_DXR_lift spec 4 without shipping a model. Models are fetched and verified by a runtime-owned model store.",
    href: "https://github.com/DisplayXR/displayxr-runtime/blob/main/docs/adr/ADR-053-conversion-providers.md",
  },
  {
    id: "leia-conversion-provider",
    date: "2026-10-15",
    kind: "vendor",
    tier: "list",
    headline: "Leia ships its 2D-to-3D module as a conversion provider",
    blurb:
      "The Leia conversion provider is a separate DLL beside the display-processor plug-in, hosted in the runtime's conversion host and speaking the conversion-provider ABI; it supersedes the lift path inside the display processor. Verified on the Leia panel with the released bits (runtime v2.45.2, Leia SR 2.16.1: 100 conversions, none failed).",
    href: "https://github.com/DisplayXR/displayxr-leia-plugin/releases/tag/v2.16.0",
  },
  {
    id: "open-conversion-provider",
    date: "2026-10-15",
    kind: "capability",
    tier: "list",
    headline: "An open-model converter, so every box can do 2D to 3D",
    blurb:
      "The first release of the open-model conversion provider runs depth models on ONNX Runtime (DirectML with CPU fallback on Windows, CPU on Linux) and needs no vendor module; models are fetched by the runtime's model store on first use. First release, and the Windows installer is unsigned (signed as of 0.2.2).",
    href: "https://github.com/DisplayXR/displayxr-conversion-open/releases/tag/v0.1.0",
  },
  {
    id: "depth-aware-cursor",
    date: "2026-10-12",
    kind: "capability",
    tier: "list",
    headline: "A cursor that sits in front of 3D content, not behind it",
    blurb:
      "The new opt-in XR_DXR_cursor_depth extension lets an app report the depth under the pointer so the runtime draws the cursor just in front of it; the Unity plug-in, the browser and the model, splat, media, avatar and earth demos have adopted it.",
    href: "https://github.com/DisplayXR/displayxr-runtime/blob/main/docs/specs/extensions/XR_DXR_cursor_depth.md",
  },
  {
    id: "workspace-every-screen",
    date: "2026-10-11",
    kind: "capability",
    tier: "list",
    headline: "The workspace spans every 3D screen",
    blurb:
      "Each window is placed on the screen it mostly sits on, with a taskbar on every screen and the launcher on the pointer's screen; minimising sends a window to its own screen. Needs a runtime with multi-screen support. The same shell release adds a desktop-Linux preview.",
    href: "https://github.com/DisplayXR/displayxr-shell-releases/releases/tag/v2.4.0",
  },
  {
    id: "github-discussions-open",
    date: "2026-10-05",
    kind: "community",
    tier: "banner",
    headline: "Ask questions and share builds in Discussions",
    blurb:
      "DisplayXR now has a public forum on GitHub Discussions, for questions, ideas and show-and-tell from app developers, contributors and display makers. Bugs still go to the issue tracker of the repo they belong to.",
    href: "https://github.com/DisplayXR/displayxr-runtime/discussions",
  },
  {
    id: "native-wayland",
    date: "2026-09-24",
    kind: "platform",
    tier: "banner",
    headline: "DisplayXR runs natively on Wayland",
    blurb:
      "3D windows now run as native Wayland apps on Ubuntu 24.04 and 26.04 with GNOME — the primary Linux target from here on — with a translucent title bar, transparent 3D over the live desktop, and a GNOME Shell extension shipped with the runtime that keeps a window’s 3D locked while you drag it.",
    href: "https://github.com/DisplayXR/displayxr-runtime/blob/main/docs/roadmap/linux-support.md",
  },
  {
    id: "linux-demos-native-wayland",
    date: "2026-09-24",
    kind: "demo",
    tier: "list",
    headline: "Every demo now runs natively on Wayland",
    blurb:
      "All five demos ship one Linux binary that picks native Wayland automatically and falls back to X11 — and the city viewer gains mouse navigation with double-click focus and orbit, while the splat viewer gains a transparent, click-through mode.",
    href: "https://github.com/DisplayXR/displayxr-common",
  },
  {
    id: "linux-deb-three-releases",
    date: "2026-09-22",
    kind: "platform",
    tier: "list",
    headline: "One Linux package for Ubuntu 22.04, 24.04 and 26.04",
    blurb:
      "The Linux .deb and tarball are built on the oldest supported release and install-tested on all three in CI before they are attached; 24.04 and 26.04 are the hardware-validated targets, and 22.04 is supported with an X11 session, not yet hardware-validated.",
    href: "https://github.com/DisplayXR/displayxr-runtime/releases/tag/v2.20.1",
  },
  {
    id: "multi-app-one-pipeline",
    date: "2026-08-18",
    kind: "capability",
    tier: "banner",
    headline: "Several spatial apps at once, switched with Alt-Tab",
    blurb:
      "The service now runs a single always-on compositor pipeline with one display processor per panel, so concurrent apps no longer contend for the lens — and every app on it behaves like an ordinary window: it appears in the taskbar and in Alt-Tab, focusing it hands it the display, and it can take the panel over a running spatial workspace and hand it back without either side being torn down.",
    href: "https://github.com/DisplayXR/displayxr-runtime/releases/tag/v2.7.0",
  },
  {
    id: "unreal-editor-3d-preview",
    date: "2026-08-15",
    kind: "engine",
    tier: "list",
    headline: "See weaved 3D inside the Unreal editor viewport",
    blurb:
      "Play-in-Editor previews the runtime’s woven output in the viewport tab itself and follows it live as panels and splitters move, so an Unreal scene can be checked on the display without packaging a build.",
    href: "https://github.com/DisplayXR/displayxr-unreal/releases/tag/v0.7.0",
  },
  {
    id: "mediaplayer-drop-and-detect",
    date: "2026-08-12",
    kind: "demo",
    tier: "list",
    headline: "Drop a stereo photo on the player and it just opens",
    blurb:
      "The spatial media player loads files and folders by drag-and-drop and works the stereo layout out from the file itself — container metadata first, then a pixel analysis calibrated on 2,380 real photos — rather than trusting the filename.",
    href: "https://github.com/DisplayXR/displayxr-demo-mediaplayer/releases/tag/v1.8.0",
  },
  {
    id: "unity-plugin-linux",
    date: "2026-08-09",
    kind: "platform",
    tier: "list",
    headline: "The Unity plug-in now builds and ships for Linux",
    blurb:
      "First Linux (x86_64) release of the Unity plug-in: the Vulkan backend is platform-parametric and deploys into a Linux player, verified against real weaving hardware. Preview — the primary stereo path only, with the runtime self-hosting its weave window.",
    href: "https://github.com/DisplayXR/displayxr-unity/releases/tag/v2.12.0",
  },
  {
    id: "browser-preview-chromium-151",
    date: "2026-08-06",
    kind: "product",
    tier: "banner",
    headline: "DisplayXR Browser: 3D on the open web",
    blurb:
      "A Chromium browser that weaves 3D content natively — now on Chromium 151, with the display following the foreground tab.",
    href: "https://github.com/DisplayXR/displayxr-browser/releases",
  },
  {
    id: "late-weave-pacing",
    date: "2026-08-03",
    kind: "capability",
    tier: "banner",
    headline: "Eye-position latency down to one display refresh",
    blurb:
      "Late-weave presentation pacing is default-on across every in-process present path, and Vulkan apps get it with no app-side code.",
    href: "https://github.com/DisplayXR/displayxr-runtime/releases/tag/v2.4.0",
  },
  {
    id: "input-provider-plugins",
    date: "2026-08-02",
    kind: "capability",
    tier: "banner",
    headline: "Motion controllers, from any tracking source",
    blurb:
      "A second plug-in type: input providers let an externally-shipped library expose tracked controllers to the runtime, discovered and ABI-gated exactly like display plug-ins. Ships with a reference provider and a documented network wire protocol.",
    href: "https://github.com/DisplayXR/displayxr-runtime/blob/main/docs/adr/ADR-034-input-provider-plugins.md",
  },
  {
    id: "khronos-cts-in-ci",
    date: "2026-08-02",
    kind: "standards",
    tier: "banner",
    headline: "The official OpenXR CTS runs on every release",
    blurb:
      "The Khronos conformance test suite is wired into CI and runs the full suite on release tags — and immediately caught a real conformance bug.",
    href: "https://github.com/DisplayXR/displayxr-runtime/releases/tag/v2.3.0",
  },
  {
    id: "ultraleap-input-provider",
    date: "2026-08-02",
    kind: "vendor",
    tier: "banner",
    headline: "Ultraleap hand tracking as motion controllers",
    blurb:
      "The first third-party input provider: Ultraleap hands surface through the standard OpenXR action system, with no app-side changes.",
    href: "https://github.com/DisplayXR/displayxr-runtime/releases/tag/v2.3.0",
  },
  {
    id: "igpu-optimus-support",
    date: "2026-08-02",
    kind: "platform",
    tier: "list",
    headline: "Every graphics API now works on Intel iGPU laptops",
    blurb:
      "Adapter-force overrides plus an NT-handle composition bridge fix transparent windows and multi-adapter setups on hybrid-GPU machines.",
    href: "https://github.com/DisplayXR/displayxr-runtime/releases/tag/v2.2.4",
  },
  {
    id: "wayland-windowed-weaving",
    date: "2026-08-02",
    kind: "platform",
    tier: "list",
    headline: "Wayland windowed weaving lands (preview)",
    blurb:
      "A vendor-shippable compositor geometry publisher lets the runtime weave into a window on Wayland, with a schema gate and a packaging contract.",
    href: "https://github.com/DisplayXR/displayxr-runtime/releases/tag/v2.3.0",
  },
  {
    id: "khronos-dxr-author-id",
    date: "2026-07-31",
    kind: "standards",
    tier: "banner",
    // The one landmark in the current pool: a standards-body registration
    // outlives the week it landed in, unlike everything above it by date.
    priority: 1,
    headline: "DXR is a registered OpenXR author ID",
    blurb:
      "Khronos accepted the registration, so The DisplayXR Project now holds the DXR tag in the official OpenXR registry and the XR_DXR_* extension namespace is reserved — the first formal step toward upstreaming the spatial-display extensions.",
    href: "https://github.com/KhronosGroup/OpenXR-Docs/pull/201",
  },
  {
    id: "unreal-plugin",
    // "list", not "banner": Unreal support already existed — this release
    // improved it. First-of-kind is the banner bar; a version is not.
    date: "2026-08-01",
    kind: "engine",
    tier: "list",
    headline: "Unreal Engine plug-in: zero-copy, adaptive N-view",
    blurb:
      "A first-class Unreal HMD plug-in that loads the runtime directly, hands the atlas over with no copy, and adapts its view count to the display.",
    href: "https://github.com/DisplayXR/displayxr-unreal/releases/tag/v0.6.0",
  },
  {
    id: "modelviewer-openpbr",
    date: "2026-07-31",
    kind: "capability",
    tier: "list",
    headline: "Model Viewer renders OpenPBR and all nine KHR_materials_*",
    blurb:
      "The reference model viewer now covers the full glTF PBR extension set — transmission, volume, clearcoat, sheen, iridescence and the rest — verified across platforms and view counts.",
    href: "https://github.com/DisplayXR/displayxr-demo-modelviewer/releases",
  },
  {
    id: "display-zones",
    date: "2026-07-26",
    kind: "capability",
    tier: "banner",
    headline: "Display zones: mixed 2D and 3D in one window",
    blurb:
      "Apps can declare several independent 3D regions alongside flat 2D content in a single window, each with its own render pass and swapchain.",
    href: "https://github.com/DisplayXR/displayxr-runtime/blob/main/docs/adr/ADR-027-display-zones.md",
  },
  {
    id: "inline3d-npm",
    date: "2026-07-20",
    kind: "product",
    tier: "list",
    headline: "@displayxr/inline3d 1.0 is on npm",
    blurb:
      "A drop-in web SDK for putting 3D content on any page, published to npm with zero-token trusted publishing.",
    href: "https://www.npmjs.com/package/@displayxr/inline3d",
  },
  {
    id: "linux-preview",
    date: "2026-07-06",
    kind: "platform",
    tier: "banner",
    headline: "DisplayXR runs on Linux — Vulkan and X11",
    blurb:
      "A native Vulkan compositor presenting over an X11 surface, hardware-validated and distributed as a tarball and Debian packages. Preview, ahead of GA.",
    href: "https://github.com/DisplayXR/displayxr-runtime/blob/main/docs/roadmap/linux-support.md",
  },
  {
    id: "array-layered-swapchains",
    date: "2026-07-02",
    kind: "capability",
    tier: "list",
    headline: "Array swapchains are first-class on every backend",
    blurb:
      "Single-pass-instanced apps can submit eyes as array layers instead of a tiled atlas, on all five graphics backends.",
    href: "https://github.com/DisplayXR/displayxr-runtime/blob/main/docs/adr/ADR-032-array-layered-swapchains-first-class.md",
  },
  {
    id: "macos-shell-beta",
    // "list": still true and still notable, but the oldest item in the pool —
    // it would age out of the ticker within weeks anyway.
    date: "2026-06-28",
    kind: "platform",
    tier: "list",
    headline: "The spatial shell comes to macOS (beta)",
    blurb:
      "The multi-app spatial workspace now ships for macOS as an installable package, alongside the native Metal, OpenGL and Vulkan compositors.",
    href: "https://github.com/DisplayXR/displayxr-shell-releases/releases",
  },
];

const DAY_MS = 24 * 60 * 60 * 1000;

function ageInDays(iso: string, now: Date): number {
  return (now.getTime() - new Date(`${iso}T00:00:00Z`).getTime()) / DAY_MS;
}

/**
 * The homepage ticker pool: banner-tier items still inside the freshness
 * window (or explicitly pinned), newest first, capped.
 *
 * Returns an empty array when nothing qualifies — the ticker then renders
 * nothing at all. A stale "latest news" strip is worse than none, so the
 * expiry is derived from `date` rather than left to someone remembering to
 * prune the list.
 *
 * Call this on the server and pass the result down, so the client never
 * evaluates a date and there is no hydration mismatch.
 */
export function getBannerNews(now: Date = new Date()): NewsItem[] {
  return NEWS.filter((item) => {
    if (item.tier !== "banner") return false;
    if (item.pinnedUntil && ageInDays(item.pinnedUntil, now) <= 0) return true;
    return ageInDays(item.date, now) <= BANNER_MAX_AGE_DAYS;
  })
    .sort(
      (a, b) =>
        (b.priority ?? 0) - (a.priority ?? 0) || b.date.localeCompare(a.date),
    )
    .slice(0, BANNER_MAX_ITEMS);
}

/** Everything, strictly newest first — `priority` does not apply here. */
export function getAllNews(): NewsItem[] {
  return [...NEWS].sort((a, b) => b.date.localeCompare(a.date));
}

/** Group for the archive page: "Q3 2026" -> items. */
export function groupNewsByQuarter(items: NewsItem[]): [string, NewsItem[]][] {
  const groups = new Map<string, NewsItem[]>();
  for (const item of items) {
    const d = new Date(`${item.date}T00:00:00Z`);
    const key = `Q${Math.floor(d.getUTCMonth() / 3) + 1} ${d.getUTCFullYear()}`;
    const bucket = groups.get(key);
    if (bucket) bucket.push(item);
    else groups.set(key, [item]);
  }
  return [...groups.entries()];
}

export function formatNewsDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}
