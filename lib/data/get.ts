// Authored content for /download ("Get DisplayXR"). Versions, file names,
// sizes and links come from lib/data/generated/downloads.json (sync-org); this
// file holds only what is not derivable: what each OS's bundle installs, the
// steps after installing, and the add-on cards' prose.
//
// INCLUDED was checked on 2026-11-28 against the released installer v2.9.45
// files (not only the build scripts): the macOS .pkg's Distribution, the Linux
// tarball's debs/ and the runtime .deb's payload, the Android zip's apks/, and
// the Windows NSIS sections. Re-check it when displayxr-installer changes what a
// bundle chains (scripts/build-bundle.sh, build-bundle-linux.sh,
// build-bundle.bat, the Android bundle workflow).
//
// 2026-11-30 (displayxr-installer PR "Avatar + EarthView optional"): Avatar and
// EarthView are no longer part of the default install on any OS. Windows
// downloads them when ticked, macOS embeds them unticked, the Linux tarball
// leaves them out, the Android installer app has a box for each (the adb
// tablet zip still carries them). They are add-on cards below. Publish this
// only once a bundle built from that change is released.
//
// Rules for this page: no performance numbers; never the word for Leia's
// conversion runtime ("Leia conversion" is the name); SHARP never gets a
// download button and always carries its research badge; nothing about a
// vendor's runtime entitlement; "spatial display", never "glasses-free" as scope.
import type { Platform } from "./generated";

export const OSES: { id: Platform; label: string }[] = [
  { id: "Windows", label: "Windows" },
  { id: "macOS", label: "macOS" },
  { id: "Linux", label: "Linux (Ubuntu)" },
  { id: "Android", label: "Android" },
];

/**
 * Upcoming add-ons and per-OS gaps. David's 2026-11-20 rule for the catalog
 * is "truthful by omission, never by disclaimer"; this page's plan (approved
 * 2026-11-28) shows "Not available on X yet" and coming-soon cards instead.
 * true = the plan as specced; false = omission: a card with nothing for any OS
 * is left out, and a card with nothing for the selected OS is hidden.
 */
export const SHOW_UPCOMING = true;

export type Included = { name: string; gloss: string; on: Platform[] };

/** What the bundle installs, plain-language gloss first. */
export const INCLUDED: Included[] = [
  { name: "DisplayXR", gloss: "the core that shows 3D apps on your spatial display", on: ["Windows", "macOS", "Linux", "Android"] },
  { name: "Display services update", gloss: "brings the tablet's own display and head-tracking services up to date", on: ["Android"] },
  { name: "Dashboard", gloss: "see your display, change settings, add and update parts", on: ["Windows"] },
  // The macOS and Linux Dashboards cannot install parts: catalog installs are
  // Windows only (`displayxr-cli catalog` exits 60 on macOS and Linux), so their
  // Components page sends you to this page. No MCP on macOS until installer #110.
  { name: "Dashboard", gloss: "see your display and change settings", on: ["macOS", "Linux"] },
  { name: "2D-to-3D conversion", gloss: "turns ordinary photos, video and windows into 3D", on: ["Windows"] },
  // Bundle v2.9.50/2.9.51 release files (checked by dxr-marketplace, 2026-12-04):
  // both are installed on every PC (Windows: ticked by default, untickable; Linux:
  // always), not gated on the display, and inert without Leia's own software.
  // Neither Leia runtime is bundled or fetched (the SR-runtime fetch is an RC
  // path, #2931/#2934: don't feature it).
  { name: "Leia SR plug-in and Leia conversion", gloss: "3D output and Leia's own 2D-to-3D conversion on Leia SR displays. Inactive until Leia's own software is installed, which comes from Leia", on: ["Windows", "Linux"] },
  { name: "Three demo apps", gloss: "splats, 3D models, 3D photos and video; two more are optional, below", on: ["Windows", "macOS", "Linux", "Android"] },
  { name: "AI assistant tools", gloss: "optional; lets AI assistants drive 3D apps", on: ["Windows"] },
  { name: "DisplayXR Browser", gloss: "optional: tick it in the installer; a web browser that shows 3D web pages in 3D", on: ["Android"] },
];

/** One line on the installer card; the full INCLUDED list sits behind a
 * "What's included" disclosure (David, 2026-12-04). Keep it in step with
 * INCLUDED: name only what every install gets by default. */
export const INCLUDED_SUMMARY: Record<Platform, string> = {
  Windows: "DisplayXR, the Dashboard, 2D-to-3D conversion and three demo apps.",
  macOS: "DisplayXR, the Dashboard and three demo apps.",
  Linux: "DisplayXR, the Dashboard and three demo apps.",
  Android: "DisplayXR, an update to the tablet's display services, and three demo apps.",
};

/** Under "What it installs". The Windows and macOS installers let you untick
 * everything but DisplayXR itself (NSIS sections; the .pkg's Customize step,
 * the runtime's choice disabled), and offer Avatar and EarthView unticked;
 * Linux's install.sh takes no selection and the tarball leaves those two out;
 * the Android installer app has a box for each optional app. */
export const RERUN_NOTE: Record<Platform, string> = {
  Windows: "You can untick anything but DisplayXR itself during install. Avatar and EarthView start unticked: tick them to download them during install. Running the installer again later updates what you have and keeps your settings.",
  macOS: "Choose Customize during install to leave out any demo, or to add Avatar and EarthView, which start unticked. Running the installer again later updates what you have and keeps your settings.",
  Linux: "Avatar and EarthView are separate downloads, below. Running ./install.sh again later updates what you have and keeps your settings.",
  Android: "To add Avatar or EarthView, tick Include in Update all on their row in DXR Dashboard's Components tab. Open it again later and tap Update all: it updates what you have and keeps your settings.",
};

export type Step = { title: string; body: string };

export const STEPS: Record<Platform, Step[]> = {
  Windows: [
    { title: "Run the installer", body: "Keep the default choices. It finds your spatial display and sets it up." },
    { title: "Open a demo", body: "Start Media Player or Model Viewer from the Start menu." },
    { title: "Open the Dashboard", body: "Check your display is found and in 3D, and add the extras below if you want them." },
  ],
  macOS: [
    { title: "Run the installer", body: "Open the package and keep the default choices." },
    { title: "Open a demo", body: "Start Media Player or Model Viewer from Applications." },
    { title: "Open the Dashboard", body: "Check your display is found and in 3D. Extras such as the DisplayXR Browser and camera head tracking are on this page." },
  ],
  Linux: [
    { title: "Unpack and install", body: "Unpack the archive and run ./install.sh. It installs the packages and checks itself." },
    { title: "Open a demo", body: "Start Media Player or Model Viewer from your apps." },
    { title: "Open the Dashboard", body: "Check your display is found and in 3D, and add the extras below if you want them." },
  ],
  // Labels from DXR Dashboard 0.7.0 (bundle v2.9.65), checked by phone-install 2026-12-22.
  Android: [
    { title: "Install the installer app", body: "Download DisplayXR-Installer on the tablet and open it. Android and Chrome may warn about it because it does not come from Google Play: in Chrome tap Download anyway, and if Play Protect says Harmful app blocked: DXR Dashboard, tap Install anyway. Only do this for the file you just downloaded from displayxr.org. Play Protect may offer to scan an app first. You can let it. Android asks to allow installs from this source: allow it, then tap Install. The app is called DXR Dashboard." },
    { title: "Install DisplayXR", body: "Open DXR Dashboard. On Home, tap Allow this app to install apps and switch it on. On the Components tab, tick Include in Update all on the DXR Browser row, then tap Install and update and tap Install for each app. If an item fails, tap Retry download + install." },
    { title: "Restart the tablet", body: "When the red Restart needed card appears on DXR Dashboard's Home tab. It is not optional: without it the screen can stay in 2D. Then open DXR Browser from the home screen to see 3D web pages." },
  ],
};

export type AddonWay = {
  /** Dashboard path, Windows only today. */
  dash?: string;
  /** Offer the generated release file for this OS. */
  download?: boolean;
  /** Link text for that file, when it is not the add-on itself. */
  downloadLabel?: string;
  cli?: string;
};

export type Addon = {
  id: string; // anchor: #addon-<id>
  /** downloads.json addon id that supplies version and files, if any. */
  gen?: "shell" | "tracking_open" | "ultraleap" | "model_builder" | "avatar_demo" | "earthview_demo";
  /** Label for the generated version row, when it is not the add-on's own. */
  versionLabel?: string;
  name: string;
  badge: { label: string; tone: "who" | "research" | "soon" };
  desc: string;
  /** Replaces `desc` on one OS, where a clause is only true there. */
  descOn?: Partial<Record<Platform, string>>;
  facts: { k: string; v: string; placeholder?: boolean }[];
  ways: Partial<Record<Platform, AddonWay>>;
  /** Shown under "Not available on <OS> yet." */
  later?: string;
  /** Replaces the whole "Not available on <OS> yet. <later>" line. */
  unavailable?: string;
  /** GitHub repo to follow when there is nothing for this OS. */
  follow?: string;
  /** Upcoming card: nothing on any OS yet. */
  upcoming?: boolean;
  /** Brand v3 app icon under public/icons/ (128 px tiles from the brand
   * masters, design/v3/masters/icons/sizes/<name>_128.png). */
  icon?: string;
};

export const ADDONS: Addon[] = [
  {
    id: "shell",
    gen: "shell",
    icon: "shell",
    name: "Spatial desktop (Shell)",
    badge: { label: "Showcase · for developers", tone: "who" },
    desc: "Several 3D apps side by side in one 3D workspace, opened with Ctrl+Shift+Space. A demonstration of what apps can do together on a spatial display.",
    facts: [{ k: "Needs", v: "DisplayXR, from the installer above." }],
    ways: {
      Windows: { dash: "Add-ons › Spatial desktop", download: true },
      macOS: { download: true },
      Linux: { download: true },
    },
  },
  // Optional demos (David, 2026-11-30): available, not installed by default.
  // Windows: the installer downloads them when ticked, or the Dashboard's Apps
  // group / `displayxr-cli catalog install` adds them later (catalog items
  // `avatar`, `earthview`). Elsewhere: their own release files.
  {
    id: "avatar",
    gen: "avatar_demo",
    icon: "avatar",
    name: "Avatar",
    badge: { label: "Optional demo", tone: "who" },
    desc: "A see-through 3D avatar over your live screen.",
    descOn: {
      Windows: "A see-through 3D avatar over your live screen. Tick it in the DisplayXR installer to download it during install, or add it later.",
      macOS: "A see-through 3D avatar over your live screen. In the DisplayXR installer, choose Customize and tick it, or download it here.",
      Android: "A see-through 3D avatar over your live screen. Tick it in DXR Dashboard's Components tab, or download it here.",
    },
    facts: [{ k: "Needs", v: "DisplayXR, from the installer above." }],
    ways: {
      Windows: { dash: "Apps › DXR Avatar", download: true, cli: "displayxr-cli catalog install avatar" },
      macOS: { download: true },
      Linux: { download: true },
      Android: { download: true },
    },
  },
  {
    id: "earthview",
    gen: "earthview_demo",
    icon: "earthview",
    name: "EarthView",
    badge: { label: "Optional demo", tone: "who" },
    desc: "Fly over 3D cities streamed from Google Photorealistic 3D Tiles.",
    descOn: {
      Windows: "Fly over 3D cities streamed from Google Photorealistic 3D Tiles. Tick it in the DisplayXR installer to download it during install, or add it later.",
      macOS: "Fly over 3D cities streamed from Google Photorealistic 3D Tiles. In the DisplayXR installer, choose Customize and tick it, or download it here.",
      Android: "Fly over 3D cities streamed from Google Photorealistic 3D Tiles. Tick it in DXR Dashboard's Components tab, or download it here.",
    },
    facts: [{ k: "Needs", v: "DisplayXR, from the installer above, and your own Google Map Tiles API key." }],
    ways: {
      Windows: { dash: "Apps › DXR EarthView", download: true, cli: "displayxr-cli catalog install earthview" },
      macOS: { download: true },
      Linux: { download: true },
      Android: { download: true },
    },
  },
  {
    id: "head-tracking",
    gen: "tracking_open",
    icon: "plugin-viewer",
    name: "Camera head tracking",
    badge: { label: "For displays without their own tracker", tone: "who" },
    desc: "Uses your webcam to follow your head, so 3D scenes shift as you move. A display that tracks you itself, such as Leia SR, does this already and takes over.",
    facts: [
      { k: "Needs", v: "A webcam." },
      { k: "Privacy", v: "Camera images never leave your computer." },
    ],
    ways: { macOS: { download: true } },
    later: "Coming to Windows and Linux.",
    follow: "displayxr-tracking-open",
  },
  {
    id: "sharp",
    // The download is OUR model builder, never the model: SHARP itself has no
    // download button. The builder link stays secondary to the Dashboard route.
    gen: "model_builder",
    icon: "modelbuilder",
    versionLabel: "Model builder",
    name: "SHARP photo-to-3D",
    badge: { label: "Research preview · non-commercial", tone: "research" },
    desc: "A research model that turns a single photo into a 3D scene. Your computer downloads the original model from its publisher and prepares it locally. We don't host it.",
    descOn: {
      Windows:
        "A research model that turns a single photo into a 3D scene, for the 2D-to-3D conversion you already have. Your computer downloads the original model from its publisher and prepares it locally. We don't host it.",
    },
    facts: [
      { k: "Licence", v: "The publisher's research-only licence: no commercial use. You read and accept it before anything downloads." },
      // From model-builder-v1.0.0 (2026-11-28). The builder is a separate,
      // optional install; no download button for it until its catalog row lands.
      // Not yet: Linux (.deb unreleased), macOS (later). `--model auto` shipped in runtime v2.70.13 (#2892).
      { k: "Needs", v: "Windows, with its 2D-to-3D conversion, plus the model builder: a separate, optional install, from the Dashboard or the link below. About 12 GB of free memory and 12 GB of free disk space during the one-time build on your computer, and an internet connection for the one-time model download." },
    ],
    ways: {
      Windows: {
        dash: "Research preview › SHARP",
        download: true,
        downloadLabel: "Or get the model builder for Windows",
        cli: "displayxr-cli conv models fetch dxr-open-sharp --model auto --accept-license apple-amlr",
      },
    },
    unavailable: "Available on Windows.",
  },
  // Released v0.2.0 (Windows). Download only (David, 2026-12-04): it is built
  // at one exact runtime (ADR-063) and its catalog row lists only runtime
  // 2.70.12, so the Dashboard will not install it on a current runtime. Add a
  // Dashboard route once a build at the current runtime is in the catalog.
  {
    id: "ultraleap",
    gen: "ultraleap",
    icon: "plugin-hands",
    name: "Ultraleap hand tracking",
    badge: { label: "Download · Windows", tone: "who" },
    desc: "Use your hands in 3D apps with an Ultraleap hand-tracking camera.",
    facts: [
      { k: "Needs", v: "An Ultraleap camera and Ultraleap's hand-tracking software (free, from ultraleap.com)." },
      { k: "Built for", v: "DisplayXR 2.70.12. Not in the Dashboard yet: download it here." },
    ],
    ways: { Windows: { download: true } },
    later: "Windows only for now.",
    follow: "displayxr-ultraleap",
  },
  // macOS preview (David, 2026-12-04): Open Tracking v0.2.0's hands role,
  // tested with a live camera on macOS. Its Windows installer exists but has
  // not run on a camera, so no Windows route until it has.
  {
    id: "webcam-hands",
    gen: "tracking_open",
    icon: "plugin-hands",
    name: "Webcam hand tracking",
    badge: { label: "Preview · macOS", tone: "research" },
    desc: "Hands and pinch from an ordinary webcam, with open models. No extra hardware. Comes in the same download as camera head tracking.",
    facts: [
      { k: "Needs", v: "A webcam." },
      { k: "Privacy", v: "Camera images never leave your computer." },
    ],
    ways: { macOS: { download: true } },
    later: "Coming to Windows and Linux.",
    follow: "displayxr-tracking-open",
  },
  // No shipping stylus provider (David, 2026-11-28): only the pen interaction
  // profile and the sim-stylus reference exist. No version, no download, and
  // no claim that any particular pen works today.
  {
    id: "stylus",
    name: "Stylus",
    badge: { label: "Coming soon", tone: "soon" },
    desc: "Draw and point in 3D apps with a pen, on the glass or above it.",
    facts: [],
    ways: {},
    later: "Not released yet.",
    upcoming: true,
  },
];

/** "Individual installers" rows, in bundle order, keyed to downloads.json parts. */
export const PART_NAMES: Record<string, string> = {
  runtime: "DisplayXR (core only)",
  leia_plugin: "Leia SR plug-in",
  conversion_open: "2D-to-3D conversion (open)",
  leia_conversion: "Leia conversion",
  mcp_tools: "AI assistant tools (MCP)",
  gauss_demo: "Gaussian Splat viewer",
  modelviewer_demo: "Model viewer",
  mediaplayer_demo: "Media player",
};

export const TROUBLESHOOTING_URL =
  "https://github.com/DisplayXR/displayxr-runtime/blob/main/docs/getting-started/troubleshooting.md";

/** Release-asset size for display: whole MB, "<1 MB" below one. */
export function formatSize(bytes: number): string {
  if (bytes < 1_000_000) return "<1 MB";
  return `${Math.round(bytes / 1_000_000)} MB`;
}
