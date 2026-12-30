// DisplayXR Play: the games program page (/play). Hand-authored, like
// lib/data/browser.ts. Game titles appear only once a public release carries
// them (site rule). DXR Play's own notes name Steam app ids only; the site names
// the titles a public release has a profile for, as plain text (David, 2026-12-28,
// after Leia counsel: heading "Games compatible with DisplayXR Play", the
// disclaimer above the list, no logos or art, a limit beside a title, no games
// with anti-cheat, no "tested"/"verified"/"certified", take a name down on a
// publisher's request). Rows come from dxr-play; names as on the Steam store.
// The app id stays in the data for checking against the profiles; it is not shown.

import playData from "@/lib/data/generated/play.json";

export type SystemStatus = "available" | "preview";

export interface PlaySystem {
  id: "steam" | "windows" | "android";
  name: string;
  tagline: string;
  status: SystemStatus;
  how: string;
  steps: string[];
  primary: { label: string; href: string };
  secondary?: { label: string; href: string };
  note: string;
  /** An extra line under the note, with a link (Android: Dolphin 3D). */
  more?: { text: string; label: string; href: string };
}

export const PLAY_WINDOWS_REPO = "https://github.com/DisplayXR/displayxr-play";
export const PLAY_WINDOWS_RELEASES = `${PLAY_WINDOWS_REPO}/releases`;

export const PLAY_ANDROID_REPO = "https://github.com/DisplayXR/displayxr-play-android";
export const PLAY_ANDROID_RELEASES = `${PLAY_ANDROID_REPO}/releases`;
export const PLAY_PORTING_GUIDE = `${PLAY_ANDROID_REPO}/blob/main/docs/android-game-porting.md`;

// Dolphin 3D (DisplayXR): a GPL-2.0+ fork of dolphin-emu/dolphin with a
// DisplayXR stereo output, on Android. Its own page is /play/dolphin.
// Rules: "based on Dolphin", never implying the Dolphin team endorses it; no
// console-maker marks; no games, BIOS or firmware shipped or linked; no
// performance numbers. Not in GAMES (it is not a game), not in the
// display-makers band (OEM-facing).
export const DOLPHIN_REPO = "https://github.com/DisplayXR/dolphin";
export const DOLPHIN_RELEASES = `${DOLPHIN_REPO}/releases`;
export const DOLPHIN_RELEASE = `${DOLPHIN_RELEASES}/tag/v0.1.0`;
export const DOLPHIN_GUIDE = `${DOLPHIN_REPO}/blob/displayxr/docs/DisplayXR-Android.md`;
export const DOLPHIN_UPSTREAM = "https://github.com/dolphin-emu/dolphin";
export const DOLPHIN_PAGE = "/play/dolphin";
/** Release tag of the signed APK. */
export const DOLPHIN_VERSION = "v0.1.0";
/** Oldest DisplayXR runtime for Android it has run on. */
export const DOLPHIN_MIN_RUNTIME = "2.68.2";
/** Whether the app asks for camera access when 3D is turned on (v0.1.0 does; a device test may drop it). */
export const DOLPHIN_ASKS_CAMERA = true;

// Emulators by other authors that carry a DisplayXR output (Android). Listed
// with the author's consent (given on the author's merged PRs, 2026-12-03). Rules:
// credit the author; it is the author's project, not ours; no console-maker marks; no
// games, BIOS or firmware shipped or linked; no performance numbers; no
// "verified" / "conformant"; no limits line beyond what the author publishes.
export interface CommunityApp {
  id: string;
  name: string;
  author: { name: string; href: string };
  text: string;
  /** A fact, or a fact with one phrase in it linked. */
  facts: (string | { text: string; linkText: string; href: string })[];
  release: { label: string; href: string };
  download: string;
  /** Button text for `download`; default "Download APK (zip)". */
  downloadLabel?: string;
  repo: string;
}

export const COMMUNITY_APPS: CommunityApp[] = [
  {
    id: "ppsspp-stereoscopic",
    name: "PPSSPP stereoscopic",
    author: { name: "AndrewGDX", href: "https://github.com/AndrewGDX" },
    text: "A fork of the PPSSPP emulator that renders both eyes and hands them to the DisplayXR runtime for the spatial display.",
    facts: ["Android, Vulkan only", "Tested on DisplayXR runtime 2.70.6", "May ask for camera access (for head tracking)"],
    release: { label: "1.20.4-5245", href: "https://github.com/AndrewGDX/ppsspp-stereoscopic/releases/tag/1.20.4-5245" },
    download: "https://github.com/AndrewGDX/ppsspp-stereoscopic/releases/download/1.20.4-5245/PPSSPP-android-displayxr-apk.zip",
    repo: "https://github.com/AndrewGDX/ppsspp-stereoscopic",
  },
  {
    id: "armsx2-stereoscopic",
    name: "ARMSX2 stereoscopic",
    author: { name: "AndrewGDX", href: "https://github.com/AndrewGDX" },
    text: "A fork of the ARMSX2 emulator with the same DisplayXR output. Pick DisplayXR in the app's stereo settings (it starts as Half SBS).",
    facts: ["Android, Vulkan", "May ask for camera access (for head tracking)"],
    release: { label: "v2.8.2-stereoscopic", href: "https://github.com/AndrewGDX/pcsx2-stereoscopic/releases/tag/v2.8.2-stereoscopic" },
    download: "https://github.com/AndrewGDX/pcsx2-stereoscopic/releases/download/v2.8.2-stereoscopic/armsx2-android-arm64-displayxr.zip",
    repo: "https://github.com/AndrewGDX/pcsx2-stereoscopic",
  },
  // Listed with NTM-3D's consent (relayed by dxr-play). Credit the handle only.
  {
    id: "3dconsolebridge",
    name: "3DConsoleBridge",
    author: { name: "NTM-3D", href: "https://github.com/NTM-3D" },
    text: "A Windows app that shows the 3D picture of a game console, brought in through an HDMI capture card, on a spatial display with DisplayXR, and also on AR glasses and 3D TVs. It switches between 2D and 3D by itself.",
    facts: [
      "Windows 10 or later, DirectX 11; needs the DisplayXR runtime for its DisplayXR output",
      "Full-resolution 3D: a USB 3 capture card with a MacroSilicon MS2130 or MS2130S chip and the author's firmware on it. Flashing can break the card and is at your own risk.",
      "Other capture cards: an EDID emulator with the author's settings in front of the card, so that the console sends 3D. The picture is then squeezed into 1920x1080.",
      {
        text: "Some consoles need more hardware. See the author's guide for the connection.",
        linkText: "the author's guide",
        href: "https://github.com/NTM-3D/3DConsoleBridge#hardware-connection",
      },
    ],
    release: { label: "v1.0", href: "https://github.com/NTM-3D/3DConsoleBridge/releases/tag/v1.0" },
    download: "https://github.com/NTM-3D/3DConsoleBridge/releases/download/v1.0/3DConsoleBridge-1.0-windows.zip",
    downloadLabel: "Download for Windows (zip)",
    repo: "https://github.com/NTM-3D/3DConsoleBridge",
  },
];

export const SYSTEMS: PlaySystem[] = [
  {
    id: "windows",
    name: "DXR Play for Windows",
    tagline: "Windows 11, Steam games",
    status: "available",
    how: "An app that sets up the PC games you already own, one at a time, so they draw a second view for the other eye. For 64-bit Windows 11 and games installed through Steam.",
    steps: [
      "Set up your spatial display with DisplayXR. Play needs runtime 2.70.6 or later; its setup checks and offers to install it.",
      "Run the DXR Play setup. It is signed by Leia, Inc., a founding member of DisplayXR.",
      "Open DXR Play, choose a game, then Play in 3D. Start it from there each time.",
    ],
    // The page swaps this for the setup's direct link and the version from
    // lib/data/generated/play.json (synced from the repo's releases).
    primary: { label: "Download for Windows", href: PLAY_WINDOWS_RELEASES },
    secondary: { label: "Read the guide", href: PLAY_WINDOWS_REPO },
    note: "Few games have a profile so far. Others may stay flat, show faults or not start. Games run at a lower frame rate than in 2D.",
  },
  {
    id: "android",
    name: "Play for Android",
    tagline: "Tablets and phones",
    status: "available",
    how: "Native games get an in-process mod loaded by a community launcher; PC games run in a Wine container with graphics-layer stereo inside. A small companion app holds the camera grant and brokers the weave.",
    steps: [
      "Install DisplayXR for Android and the companion app.",
      "Install the launcher and drop in the mod folder.",
      "Companion app: Turn 3D On. Launcher: Launch.",
    ],
    // The page swaps this for the companion app's direct link and the lane
    // version from lib/data/generated/play.json (synced from the repo's releases).
    primary: { label: "Get the companion app", href: PLAY_ANDROID_RELEASES },
    secondary: { label: "Install guide", href: PLAY_ANDROID_REPO },
    note: "First game: Minecraft Bedrock.",
    more: { text: "Also on Android: Dolphin 3D, based on the Dolphin emulator, and two emulators by AndrewGDX.", label: "Dolphin 3D", href: DOLPHIN_PAGE },
  },
  {
    id: "steam",
    name: "Play for Steam on Linux",
    tagline: "Linux and SteamOS",
    status: "preview",
    how: "A Steam compatibility tool named “DisplayXR 3D”. Pick it in a game’s properties and the game starts in 3D; a detector chooses the route per title.",
    steps: [
      "Install DisplayXR for Linux.",
      "Install the compatibility tool.",
      "Game › Properties › Compatibility › DisplayXR 3D.",
    ],
    primary: { label: "Join the preview", href: "https://github.com/DisplayXR/displayxr-runtime/discussions" },
    note: "Desktop mode today. Gaming Mode depends on the compositor presenting pixel-exact.",
  },
];

export const VENDOR_GUIDE =
  "https://github.com/DisplayXR/displayxr-runtime/blob/main/docs/guides/vendor-plugin-onboarding.md";

// For display and PC makers: who does what. Play never weaves or tracks; the
// vendor's plug-in does, once, for every game. No company or device is named
// on this page (site rule); partners are named in conversation, not here.
export interface MakerRole {
  who: string;
  title: string;
  text: string;
  highlight?: boolean;
}

export const DISPLAY_MAKERS: MakerRole[] = [
  {
    who: "You ship",
    title: "The display plug-in",
    text: "One plug-in for your display processor: weave, tracking, geometry. The same plug-in that serves every DisplayXR app. No per-title work, no game SDK, nothing to re-test when a game updates.",
    highlight: true,
  },
  {
    who: "DisplayXR runtime",
    title: "Tracked views and the weave call",
    text: "Takes the two eyes from the game, applies the tracked eye positions and off-axis projection, and calls your plug-in at display rate. When Play detects a flat screen, it asks the runtime to switch to 2D.",
  },
  {
    who: "Play",
    title: "The games",
    text: "Graphics-layer stereo, the detector, per-game profiles and installers. A title that plays on one display plays on every display with a plug-in.",
  },
];

export interface Milestone {
  when: string;
  what: string;
  status: "live" | "next" | "later";
}

export const TIMELINE: Milestone[] = [
  {
    when: "Now",
    what: "DXR Play for Windows: an app that sets up Steam games, with engine stereo and graphics-layer stereo for Direct3D 11 and 12. On Android: the native mod core, the first game's mod, the companion app.",
    status: "live",
  },
  {
    when: "Next",
    what: "The Steam compatibility tool for Linux and SteamOS, now in private preview, and tested profiles for more Windows games.",
    status: "next",
  },
  {
    when: "2027",
    what: "More engines, more routes, more games. Each milestone gets a date here once it is scheduled.",
    status: "later",
  },
];

// The three routes to two eyes. Public names decided by David, Nov 20, 2026;
// the slugs are the profile's `route` values. Never lead a name with an API or
// engine name, never "conversion" (that is the 2D-to-3D component class).
export interface PlayRoute {
  name: string;
  slug: "layer" | "engine" | "native" | "app";
  text: string;
  link?: { label: string; href: string };
}

export const ROUTES: PlayRoute[] = [
  {
    name: "Graphics-layer stereo",
    slug: "layer",
    text: "Our versions of DXVK and vkd3d-proton sit next to the game's executable and render each draw again for the second eye. Works with Direct3D 11 and 12 games on any engine; lighting and screen effects can be wrong in the second eye, and each title needs a profile.",
  },
  {
    name: "Engine stereo",
    slug: "engine",
    text: "A small DisplayXR library drives the stereo mode built into the game engine, so the engine draws both eyes with its own lighting. In DXR Play for Windows, for some Unreal Engine games.",
  },
  {
    name: "Native mod",
    slug: "native",
    text: "On Android, a hook library loaded by a community mod launcher renders the second eye inside the game. One title today.",
  },
  {
    name: "App's own stereo",
    slug: "app",
    text: "Some apps already render a real second eye. Their DisplayXR output hands the pair to the DisplayXR runtime, which prepares it for the spatial display. First app: Dolphin 3D on Android, based on the Dolphin emulator.",
    link: { label: "Dolphin 3D", href: DOLPHIN_PAGE },
  },
];

export interface PipelineStage {
  n: string;
  title: string;
  text: string;
  highlight?: boolean;
}

export const PIPELINE: PipelineStage[] = [
  { n: "01", title: "Your game", text: "Direct3D 11 and 12 games installed through Steam. Native Android games." },
  { n: "02", title: "Stereo producer", text: "Each eye is drawn from its own position, by the game’s engine or by the graphics layer. Not a depth reprojection." },
  { n: "03", title: "Hand-off", text: "An OpenXR session on the game’s own device, a side-by-side bridge, or the companion app on Android. Play also asks the runtime to switch the display to 2D on flat screens." },
  { n: "04", title: "DisplayXR runtime", text: "Tracked eyes, off-axis views, late weave at display rate.", highlight: true },
  { n: "05", title: "Your display", text: "The display’s own plug-in weaves the pair, pixel-exact. Any vendor that ships a plug-in." },
];

/** "tested": listed under "Tested on" in the release notes, which say how and on what PC. */
export type GameStatus = "plays" | "tested" | "partial" | "refused";

export interface GameRow {
  game: string;
  /** Matches the `<slug>-mod-<version>.zip` asset in the Android lane's release. */
  slug?: string;
  unnamed?: boolean;
  /** Steam app id, shown under the title. */
  steamAppId?: string;
  systems: string;
  route: string;
  status: GameStatus;
  statusLabel: string;
  notes: string;
}

export const GAMES: GameRow[] = [
  {
    game: "Minecraft Bedrock 1.26",
    slug: "minecraft-bedrock",
    systems: "Android",
    route: "Native mod via launcher",
    status: "plays",
    statusLabel: "Plays",
    notes: "Shadows, fog, sky, hand and HUD correct in both eyes.",
  },
  {
    game: "Senua's Saga: Hellblade II",
    steamAppId: "2461850",
    systems: "Windows",
    route: "Engine stereo on Direct3D 12",
    status: "plays",
    statusLabel: "Checked by a person at a 3D display (v0.1.6)",
    notes: "No DLSS in 3D; pick another upscaler in the game's graphics settings. The picture lags a few frames behind a very fast camera turn.",
  },
  {
    game: "Hellblade: Senua's Sacrifice",
    steamAppId: "414340",
    systems: "Windows",
    route: "Engine stereo on Direct3D 12",
    status: "plays",
    statusLabel: "Checked by a person at a 3D display (earlier version)",
    notes: "",
  },
  {
    game: "Stray",
    steamAppId: "1332010",
    systems: "Windows",
    route: "Engine stereo on Direct3D 11",
    status: "plays",
    statusLabel: "Checked by a person at a 3D display (v0.1.5)",
    notes: "Start it from DXR Play; started from its store page it stays flat.",
  },
  {
    game: "DRAGON BALL Z: KAKAROT",
    steamAppId: "851850",
    systems: "Windows",
    route: "Engine stereo on Direct3D 11",
    status: "plays",
    statusLabel: "Checked by a person at a 3D display (earlier version)",
    notes: "Starts with its default vsync, frame limit, sound and quality settings each time. The first time, start it once in 2D before setting it up.",
  },
  {
    game: "Lies of P",
    steamAppId: "1627720",
    systems: "Windows",
    route: "Engine stereo on Direct3D 11",
    status: "plays",
    statusLabel: "Checked by a person at a 3D display (earlier version)",
    notes: "",
  },
  {
    game: "The First Berserker: Khazan",
    steamAppId: "2680010",
    systems: "Windows",
    route: "Engine stereo on Direct3D 11",
    status: "tested",
    statusLabel: "Not yet checked by a person at a 3D display",
    notes: "",
  },
  {
    game: "Hogwarts Legacy",
    steamAppId: "990080",
    systems: "Windows",
    route: "Engine stereo on Direct3D 12",
    status: "plays",
    statusLabel: "Checked by a person at a 3D display (v0.1.5)",
    notes: "",
  },
  {
    game: "Trackmania",
    steamAppId: "2225070",
    systems: "Windows",
    route: "Graphics-layer stereo on Direct3D 11",
    status: "plays",
    statusLabel: "Checked by a person at a 3D display (earlier version)",
    notes: "Play in windowed mode. Water and mirror reflections can look wrong; lower the reflection settings.",
  },
  {
    game: "Outer Wilds",
    steamAppId: "753640",
    systems: "Windows",
    route: "Graphics-layer stereo on Direct3D 11",
    status: "plays",
    statusLabel: "Checked by a person at a 3D display (earlier version)",
    notes: "",
  },
  {
    game: "Unreal 4 action title",
    unnamed: true,
    systems: "Steam on Linux",
    route: "Graphics-layer stereo, Direct3D 11, in-process OpenXR",
    status: "plays",
    statusLabel: "Plays (preview)",
    notes: "D3D12 also works.",
  },
  {
    game: "Unity 2019 exploration title",
    unnamed: true,
    systems: "Steam on Linux",
    route: "Graphics-layer stereo, Direct3D 11",
    status: "partial",
    statusLabel: "Partial",
    notes: "Clean on Direct3D 11. Direct3D 12 breaks geometry on this engine version, so the detector picks Direct3D 11.",
  },
  {
    game: "VR-only edition of the Unreal title",
    unnamed: true,
    systems: "Steam on Linux",
    route: "none",
    status: "refused",
    statusLabel: "Refused",
    notes: "Needs a headset; the detector reads the store flag and turns 3D off.",
  },
];

// What DXR Play for Windows does (as of v0.1.4). It has no in-game keys or overlay and
// no way to share a profile (dxr-play, Dec 14, 2026): don't list those as shipped.
export const CONTROLS = [
  {
    title: "Depth",
    text: "How far apart the two eyes are. Less is gentler on the eyes; more gives the scene a stronger shape.",
  },
  {
    title: "Convergence",
    text: "What sits at the glass. Nearer things come out of the screen, farther things go behind it.",
  },
  {
    title: "Play or Remove",
    text: "Play in 3D sets the game up the first time, then starts it. Remove takes 3D out of that one game.",
  },
];

export const RULES = [
  { title: "No depth tricks", text: "Two rendered views or nothing. No reprojection from a depth buffer, no SteamVR in the chain." },
  { title: "Anti-cheat stays blocked", text: "DXR Play blocks 3D for games where it finds anti-cheat. Leave that on: allowing one can get your account banned. It can miss one, so don't use it with online games that ban modified files." },
  { title: "No game assets or code", text: "You own the game and install it from its store. Play only hooks the graphics API inside the process." },
  { title: "No vendor lock", text: "Play talks to the DisplayXR runtime only. Any display with a plug-in gets the same games." },
];

export interface PlayRepo {
  name: string;
  text: string;
  href?: string;
  status: "live" | "preview";
  label: string;
}

export const REPOS: PlayRepo[] = [
  { name: "displayxr-play-android", text: "Native mod core, the first game’s mod, the companion app", href: PLAY_ANDROID_REPO, status: "live", label: "v0.6.4" },
  { name: "dolphin", text: "Dolphin 3D for Android: a GPL-2.0+ fork of Dolphin with a DisplayXR output", href: DOLPHIN_PAGE, status: "live", label: DOLPHIN_VERSION },
  { name: "displayxr-play", text: "DXR Play for Windows: the signed setup, its guide and issues. The app's own source will follow here", href: PLAY_WINDOWS_REPO, status: "live", label: playData.windows.version },
  { name: "displayxr-dxvk", text: "Graphics-layer stereo for Direct3D 11", href: "https://github.com/DisplayXR/displayxr-dxvk", status: "live", label: "Source" },
  { name: "displayxr-vkd3d-proton", text: "Graphics-layer stereo for Direct3D 12", href: "https://github.com/DisplayXR/displayxr-vkd3d-proton", status: "live", label: "Source" },
];

// FAQ, grouped by who asks. Built Nov 11, 2026 from four persona question
// lists run against the live page (KBXR displayxr/play/website-faq-draft.md
// is the answer bank). Site rules: no titles, no company or device names, no
// performance numbers, no pricing beyond "free and open source".
export interface FaqItem {
  q: string;
  a: string;
}

export interface FaqGroup {
  group: string;
  items: FaqItem[];
}

export const FAQ_GROUPS: FaqGroup[] = [
  {
    group: "Players",
    items: [
      {
        q: "Is my DirectX game now running on Vulkan?",
        a: "Yes, with graphics-layer stereo. It uses our versions of DXVK and vkd3d-proton, the open-source layers that implement Direct3D 11 and 12 on top of Vulkan and that Proton uses on Linux. On Windows, DXR Play puts their DLLs next to the game's executable; the game keeps calling Direct3D and the layer runs it through your GPU's Vulkan driver. That is where the second eye is rendered, and it is why the same layer works on Windows, on Linux and inside the Android container.",
      },
      {
        q: "Why a Direct3D-on-Vulkan layer instead of hooking Direct3D?",
        a: "Because the layer sees everything the game submits: every draw, render target, constant buffer and depth buffer. It renders each geometry pass once per eye, gives each eye its own camera so anti-aliasing, motion vectors, reflections and lighting match, reads the depth buffer to set the screen distance, and opens the OpenXR session to the DisplayXR runtime on the same GPU device. What is left per game is a small text profile, not hand-written shader fixes.",
      },
      {
        q: "Is this like the depth-based 3D shaders?",
        a: "No. Those guess a second view from one picture and a depth buffer. Play renders the second view. Objects have real sides, reflections and shadows match per eye, and nothing smears at edges.",
      },
      {
        q: "What does DXR Play put in my game folder, and how do I remove it?",
        a: "Graphics DLLs, a small configuration file and, for most games, a folder named dxr-bridge. The game's own program files are not changed. For Unreal games it can also set the render scale in the game's user settings, and some games get a Windows compatibility flag. Remove, in DXR Play, normally takes out what it added and puts back the files and settings it replaced. Two things stay: files someone else put in the dxr-bridge folder, and a setting that was changed since. If a file cannot be put back, a log lists it. Uninstalling DXR Play does the same for every game you set up from the same Windows account. Close your games first: while one of them is running, the uninstaller removes nothing.",
      },
      {
        q: "Will it get me banned?",
        a: "It can happen with online games. DXR Play adds files next to the game, and an anti-cheat system can treat that as cheating. It blocks 3D for games where it finds a known anti-cheat system; leave that on, because allowing one can get your account banned. It can miss one, so don't use DXR Play with online games that ban modified files. Use it for single-player games.",
      },
      {
        q: "Saves, achievements, cloud sync and the store overlay?",
        a: "DXR Play does not change saves. Some games start without Steam's cloud sync and overlay. On Direct3D 12 games, DXR Play for Windows turns the Steam overlay off while you play. For other games, turn it off yourself if it shows doubled.",
      },
      {
        q: "Does a game that is not in the table work?",
        a: "It may, but few games have a profile so far. You can try Direct3D 11 and 12 games from your Steam library; others may stay flat, show faults or not start. If that happens, choose Remove in DXR Play, and report it on the displayxr-play repository with the Steam app id, your graphics card and driver version.",
      },
      {
        q: "Does 3D break when the game updates?",
        a: "Rarely. The layer carries no per-game shader fixes that a patch could break; what it recognizes is the engine's camera data, which changes with engine versions, not game patches. Your own settings for a game are kept in your Windows user profile, not in the game folder. A new engine version can need a new recognition rule, which lands in the layer once for all titles on that engine.",
      },
      {
        q: "Can I change the depth?",
        a: "Yes, in the DXR Play window: each game has its own settings, usually with depth and convergence among them. They are saved for that game. DXR Play for Windows has no in-game keys or overlay yet.",
      },
      {
        q: "Do DLSS, FSR, frame generation, ray tracing and HDR work?",
        a: "Each eye gets its own camera, which is what temporal upscalers need, but none of them has been tested in stereo yet. Ray tracing is off by default on the Direct3D 12 route, and HDR output is not supported. Report what you see.",
      },
      {
        q: "Which stores?",
        a: "Steam only for now. DXR Play lists the games in your Steam library.",
      },
      {
        q: "Does it work with my ReShade setup?",
        a: "Yes on Windows once the DisplayXR backend of the side-by-side add-on is merged upstream: your existing side-by-side source then weaves through DisplayXR. For real stereo, use DXR Play.",
      },
      {
        q: "Which displays?",
        a: "Any display with a DisplayXR plug-in, with or without glasses. The DisplayXR runtime and the display plug-in come from the Download page; Play adds the games on top.",
      },
      {
        q: "What can I download today, and is it free?",
        a: "DXR Play for Windows and the Android lane, both free. The compatibility tool for Steam on Linux and SteamOS is still in private preview. Download DXR Play from this page, or tick it in the all-in-one DisplayXR installer for Windows: it is optional, off by default, and the installer downloads it when you tick it.",
      },
    ],
  },
  {
    group: "Linux and Steam Deck",
    items: [
      {
        q: "What does the DisplayXR 3D compatibility tool do that plain Proton does not?",
        a: "It is a thin wrapper over Proton. It launches the game through Steam's own Proton Experimental inside the Steam Linux Runtime container, with Play's stereo DXVK and vkd3d-proton in place of Proton's own, runs the detector first to pick the route for that title, and opens the DisplayXR session from inside the container. It replaces the Proton version you had selected for that game.",
      },
      {
        q: "Why desktop mode only on the Deck?",
        a: "The woven image has to reach the panel pixel for pixel. Gaming Mode's compositor scales and filters what it presents, which destroys the weave. Desktop mode presents exactly, so Play works there today; Gaming Mode is an open item.",
      },
      {
        q: "AMD, Intel or NVIDIA?",
        a: "The layer is standard Vulkan, so it should run wherever DXVK and vkd3d-proton run. Each release's notes say which GPUs it was tested on.",
      },
      {
        q: "Do your versions of DXVK and vkd3d-proton track upstream?",
        a: "Yes. The stereo work sits on top of the upstream layers, and upstream changes are pulled in as they land. Upstream DXVK declined a stereo mode, so the stereo code stays a maintained fork rather than a patch set waiting to be merged.",
      },
      {
        q: "The detector refuses VR games. What about games that are flat and VR in one app?",
        a: "Those are fine. The detector reads the store's VR-only flag, not VR-supported. A game that ships flat and VR in one app starts flat and takes the normal route.",
      },
      {
        q: "Can I share my settings for a game?",
        a: "Not from the app yet. On Windows, your settings are in a plain-text file per game, %APPDATA%\\DisplayXR\\Play\\games\\<appid>.conf, and you can post it in Discussions.",
      },
    ],
  },
  {
    group: "Display makers",
    items: [
      {
        q: "Which licenses, and may we bundle it?",
        a: "The DisplayXR runtime, the Android lane and DXR Play's own files are under the Boost Software License 1.0. Our versions of DXVK and vkd3d-proton keep their upstream licenses: zlib for DXVK (Direct3D 11) and LGPL-2.1 for vkd3d-proton (Direct3D 12). All of them permit bundling and preinstallation; the LGPL layer ships with its source offer.",
      },
      {
        q: "Who maintains graphics-layer stereo, and what if the project stops?",
        a: "The DisplayXR project maintains them in the open, as it does the runtime. Their source is public under open-source licenses, so a display maker can carry them on without asking anyone.",
      },
      {
        q: "How is a title checked, and can we curate our own list?",
        a: "A title is listed as playing when a person has played it in stereo on a spatial display and the result is recorded with a captured eye pair; community reports are marked as such. A title marked \u201cnot yet checked by a person\u201d was checked with captures and logs on one PC. A display maker can ship its own default profiles and its own list with a device; the project's table stays the shared one, and a title that plays on one display plays on every display with a plug-in.",
      },
      {
        q: "What does it cost?",
        a: "Nothing. The software is free, and the project has no membership or fee.",
      },
    ],
  },
  {
    group: "Game developers",
    items: [
      {
        q: "What does the layer do to my renderer?",
        a: "It implements Direct3D 11 or 12 on Vulkan, so it sees every call your game makes. It recognizes the engine's per-view constant buffer by its contents and binds a copy per eye with that eye's camera, so anti-aliasing, motion vectors, screen-space reflections, deferred lighting and shadow lookups see the right view. Geometry passes replay once per eye; passes that do not depend on the camera run once.",
      },
      {
        q: "Which effects break, and who fixes them?",
        a: "The known case is a screen-space pass that samples a stereo texture inside a geometry pass, such as some reflection and refraction setups; the profile can select the right layer for that pass. An engine family without a camera-recognition rule gets correct geometry but may get camera-dependent shading wrong; adding the rule is layer work, done once per engine, by the project or a contributor.",
      },
      {
        q: "Can I opt in natively, or opt out?",
        a: "Both. A game that opens its own OpenXR session with the DisplayXR extensions, through the Unity or Unreal plug-in or directly, renders its own stereo and does not need the layer; tell the project and the title's profile routes around it. A developer who does not want the layer in their game asks in Discussions and the title's profile is set to off.",
      },
      {
        q: "Will you name my game?",
        a: "Only once a public release carries it, and only to say that the release supports it. Profiles are keyed by store app id, never by the game's name. A developer who prefers not to be listed by name asks, and the row goes by app id.",
      },
      {
        q: "How do I tell a Play problem from my own bug?",
        a: "The layer writes its own logs next to the game's executable, named after it with a d3d11, dxgi or d3d12 suffix. If those files exist, the game ran under Play, and a crash report with them belongs in Play's tracker, not yours.",
      },
    ],
  },
  {
    group: "The project",
    items: [
      {
        q: "Is this one display company's project?",
        a: "No. DisplayXR is a vendor-neutral open-source project; display makers take part by shipping a plug-in, and no vendor has a privileged code path. The first shipping plug-in targets one vendor's displays, which is why that vendor is the only one on the platform-support page today.",
      },
      {
        q: "Why no titles and no performance numbers on the page?",
        a: "Titles are named only once a public release carries them, so the page never claims a compatibility a release does not deliver. Performance depends on the game, the GPU and the render scale, so it is recorded per title in the compatibility table rather than quoted as a headline.",
      },
    ],
  },
];

