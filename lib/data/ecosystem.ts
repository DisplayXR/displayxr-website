import type { Status } from "./compatibility";

export interface EcosystemRepo {
  name: string;
  repo: string;
  description: string;
  url: string;
  category: "core" | "engines" | "tools" | "demos" | "apps";
  status?: Status;
  /**
   * The repo publishes installers/releases and takes issues, but is not where
   * the product's code is developed. /contribute's "Where the code lives" map
   * skips these; /about still lists them. Don't describe them as open source.
   */
  releasesOnly?: true;
}

export const ecosystemRepos: EcosystemRepo[] = [
  {
    name: "displayxr-runtime",
    repo: "DisplayXR/displayxr-runtime",
    description:
      "Core OpenXR runtime with native compositors for D3D11, D3D12, Vulkan, Metal, and OpenGL — on Windows, macOS, and Android, plus a Vulkan-only compositor on desktop Linux, native on Wayland (shipping as .deb packages).",
    url: "https://github.com/DisplayXR/displayxr-runtime",
    category: "core",
    status: "shipping",
  },
  {
    name: "displayxr-extensions",
    repo: "DisplayXR/displayxr-extensions",
    description:
      "OpenXR extension specs and headers for spatial display capabilities.",
    url: "https://github.com/DisplayXR/displayxr-extensions",
    category: "core",
    status: "shipping",
  },
  {
    name: "displayxr-unity",
    repo: "DisplayXR/displayxr-unity",
    description:
      "Unity engine plugin (UPM package) with eye-tracked stereo rendering, sample scenes, and standalone editor preview.",
    url: "https://github.com/DisplayXR/displayxr-unity",
    category: "engines",
    status: "shipping",
  },
  {
    name: "displayxr-unity-samples",
    repo: "DisplayXR/displayxr-unity-samples",
    description:
      "Ready-to-open Unity sample projects — Built-in/URP/HDRP pipeline tests plus a transparent Desktop Avatar showcase — wired to the DisplayXR Unity plugin, with one shared installer. Consolidates the earlier per-feature test repos into a single monorepo.",
    url: "https://github.com/DisplayXR/displayxr-unity-samples",
    category: "engines",
    status: "shipping",
  },
  {
    name: "displayxr-unreal",
    repo: "DisplayXR/displayxr-unreal",
    description:
      "Unreal Engine plugin (UE 5.7) with eye-tracked Kooima stereo, camera- and display-centric rigs, Blueprint components, material expression nodes, and zero-copy atlas handoff. Windows, macOS, Android.",
    url: "https://github.com/DisplayXR/displayxr-unreal",
    category: "engines",
    status: "shipping",
  },
  {
    name: "displayxr-godot",
    repo: "DisplayXR/displayxr-godot",
    description:
      "Godot plugin (Godot 4.8+) with eye-tracked stereo, camera- and display-centric rig nodes, 2D/3D switching, and a sample project. A preview on Windows.",
    url: "https://github.com/DisplayXR/displayxr-godot",
    category: "engines",
    status: "preview",
  },
  {
    name: "displayxr-conversion-open",
    repo: "DisplayXR/displayxr-conversion-open",
    description:
      "The open-model conversion provider: depth from images and video on ONNX Runtime (DirectML on Windows, CPU elsewhere), with a default pack of permissively licensed models fetched by the runtime's model store. Plugs into the runtime's 2D-to-3D conversion service, so every box has a converter without a vendor module.",
    url: "https://github.com/DisplayXR/displayxr-conversion-open",
    category: "tools",
    status: "shipping",
  },
  {
    name: "displayxr-conversion-template",
    repo: "DisplayXR/displayxr-conversion-template",
    description:
      "Vendor-neutral starter kit for a 2D-to-3D conversion provider: a CPU-only provider skeleton, a fake host, dev-box registration scripts and CI on Windows, Linux and macOS. Fork it to bring your own model to every DisplayXR app.",
    url: "https://github.com/DisplayXR/displayxr-conversion-template",
    category: "tools",
    status: "active",
  },
  {
    name: "displayxr-tracking-open",
    repo: "DisplayXR/displayxr-tracking-open",
    description:
      "The open camera tracking provider: head and eye positions from an ordinary camera with open models, for displays that do not track the viewer themselves. A viewer-tracking provider for the DisplayXR runtime; macOS first, with an installer. A display that tracks the viewer itself always takes precedence.",
    url: "https://github.com/DisplayXR/displayxr-tracking-open",
    category: "tools",
    status: "early",
  },
  {
    name: "displayxr-slicer",
    repo: "DisplayXR/displayxr-slicer",
    description:
      "DisplayXR for 3D Slicer: 3D inside Slicer's own 3D view through the DisplayXR texture target, with no separate OpenXR window, plus organ segmentation in 3D. Preview, research use only.",
    url: "https://github.com/DisplayXR/displayxr-slicer",
    category: "tools",
    status: "early",
  },
  {
    name: "displayxr-paraview",
    repo: "DisplayXR/displayxr-paraview",
    description:
      "DisplayXR for ParaView: 3D inside ParaView's own render view through the DisplayXR texture target, with live depth and screen-plane controls and gamepad navigation. Preview, research use only.",
    url: "https://github.com/DisplayXR/displayxr-paraview",
    category: "tools",
    status: "early",
  },
  {
    name: "displayxr-play",
    repo: "DisplayXR/displayxr-play",
    description:
      "DXR Play for Windows: an app that sets up PC games you already own, from your Steam library, so they draw a second view for the other eye. Signed setup, Windows 11.",
    url: "https://github.com/DisplayXR/displayxr-play",
    category: "apps",
    status: "early",
  },
  {
    name: "displayxr-play-android",
    repo: "DisplayXR/displayxr-play-android",
    description:
      "DisplayXR Play's Android lane: two-eye stereo mods for native Android games, a shared mod core and a companion app that brokers the connection to the DisplayXR runtime.",
    url: "https://github.com/DisplayXR/displayxr-play-android",
    category: "apps",
    status: "early",
  },
  {
    name: "displayxr-unreal-test",
    repo: "DisplayXR/displayxr-unreal-test",
    description:
      "Unreal test project for the DisplayXR plugin — a sample scene and setup, pinned to a plugin release, used to validate the plugin against new runtime and engine releases.",
    url: "https://github.com/DisplayXR/displayxr-unreal-test",
    category: "engines",
    status: "active",
  },
  {
    name: "displayxr-demo-gaussiansplat",
    repo: "DisplayXR/displayxr-demo-gaussiansplat",
    description:
      "Real-time 3D Gaussian Splatting viewer (.spz / .ply) for spatial displays. Windows, macOS, Linux, Android.",
    url: "https://github.com/DisplayXR/displayxr-demo-gaussiansplat",
    category: "demos",
    status: "shipping",
  },
  {
    name: "displayxr-demo-modelviewer",
    repo: "DisplayXR/displayxr-demo-modelviewer",
    description:
      "3D glTF 2.0 PBR model viewer (OpenXR + Vulkan). Drag-and-drop a .glb / .gltf model. Windows, macOS, Linux, Android.",
    url: "https://github.com/DisplayXR/displayxr-demo-modelviewer",
    category: "demos",
    status: "shipping",
  },
  {
    name: "displayxr-demo-mediaplayer",
    repo: "DisplayXR/displayxr-demo-mediaplayer",
    description:
      "Spatial media player — stereo photos, GPU-decoded video with synchronized audio, and folder slideshows, with playback controllable by AI agents. Windows, macOS, Linux, Android.",
    url: "https://github.com/DisplayXR/displayxr-demo-mediaplayer",
    category: "demos",
    status: "shipping",
  },
  {
    name: "displayxr-demo-avatar",
    repo: "DisplayXR/displayxr-demo-avatar",
    description:
      "A transparent, click-through 3D avatar that floats over your desktop (OpenXR + native Vulkan) — weaved in 3D with a flat 2D speech bubble beside it, and clicks passing through to whatever is behind. Showcases the see-through transparency and mixed 2D/3D display-zone path, now with live desktop content composited under the weave on all four platforms.",
    url: "https://github.com/DisplayXR/displayxr-demo-avatar",
    category: "demos",
    status: "shipping",
  },
  {
    name: "displayxr-demo-earthview",
    repo: "DisplayXR/displayxr-demo-earthview",
    description:
      "Streaming 3D city viewer on Google Photorealistic 3D Tiles (OpenXR + Vulkan). Fly the full-scale world camera-style, or double-click to frame a neighborhood as a tabletop diorama. Requires a Google Map Tiles API key.",
    url: "https://github.com/DisplayXR/displayxr-demo-earthview",
    category: "demos",
    status: "beta",
  },
  {
    name: "displayxr-common",
    repo: "DisplayXR/displayxr-common",
    description:
      "Shared math and common library — off-axis (Kooima) projection, atlas tiling, and window/canvas helpers — including one Linux app window that picks native Wayland or X11 by capability probe, with shared client-side window chrome — consumed by the runtime, engine plugins, and demos from a single source of truth.",
    url: "https://github.com/DisplayXR/displayxr-common",
    category: "tools",
    status: "shipping",
  },
  {
    name: "displayxr-mcp",
    repo: "DisplayXR/displayxr-mcp",
    description:
      "Tiny embeddable Model Context Protocol server framework, plus the DisplayXR MCP Tools installer that end users download to opt in to AI-agent / voice control. The framework lets the runtime, the reference shell, and any third-party workspace controller expose live spatial state and control to AI agents (Claude Code, voice CLIs, custom drivers); the installer writes a registry capability flag the runtime and shell read at startup.",
    url: "https://github.com/DisplayXR/displayxr-mcp",
    category: "tools",
    status: "shipping",
  },
  {
    name: "displayxr-shell-releases",
    repo: "DisplayXR/displayxr-shell-releases",
    description:
      "Reference spatial workspace controller — a 3D window manager with multi-app compositing, 2D window capture, dynamic layouts, and focus-adaptive rendering. Windows, with a macOS build in beta. Ships as a standalone installer; build your own controller for verticals, kiosks, or OEM-branded workspaces using the same extension surface.",
    url: "https://github.com/DisplayXR/displayxr-shell-releases",
    category: "apps",
    status: "shipping",
    releasesOnly: true,
  },
  {
    name: "displayxr-vendor-template",
    repo: "DisplayXR/displayxr-vendor-template",
    description:
      "Vendor-neutral starter kit for building a DisplayXR display-processor plug-in — the ABI, discovery, and build scaffolding a new 3D-display maker needs, with no vendor SDK required. Fork it to bring up a plug-in against the sim_display path, then swap in your own weaver.",
    url: "https://github.com/DisplayXR/displayxr-vendor-template",
    category: "tools",
    status: "early",
  },
  {
    name: "displayxr-cef-host",
    repo: "DisplayXR/displayxr-cef-host",
    description:
      "The original proof that XR_DXR_weave works — not a browser to use, which is DisplayXR Browser. A small CEF (Chromium Embedded Framework) offscreen-render app that hands the runtime a stereo texture and a window rect and composites the weaved result; it never weaves itself. Kept as the smallest worked example of driving the weave from your own present-owner without forking Chromium, and because it builds in minutes where the browser fork takes hours. It is pinned to the first revision of the weave spec, far behind the runtime's current one, so it does not exercise batched submit, the 2D overlay atlas, N-view input, the Android handle kinds, or IPC brokering — treat it as a starting point to read, not a current conformance harness.",
    url: "https://github.com/DisplayXR/displayxr-cef-host",
    category: "tools",
    status: "experimental",
  },
  {
    name: "displayxr-browser",
    repo: "DisplayXR/displayxr-browser",
    description:
      "DisplayXR Browser — a Chromium that renders the web normally and weaves inline 3D on DisplayXR hardware, on Windows, macOS, Android and Linux. The productization of the inline-3D browser work validated by the CEF host, with a GPU-resident weave (no per-frame CPU readback). Security updates follow Chrome stable: every Chrome stable point release is rebuilt and published automatically when the browser's own code is untouched upstream, and verified on a DisplayXR display first when it is not. Pinned in the org version matrix as `browser`, and installable via the dev orchestrator with `--with browser`; it is deliberately not in the all-in-one bundle, because a full standalone browser is not part of the display stack the default install lays down.",
    url: "https://github.com/DisplayXR/displayxr-browser",
    category: "apps",
    status: "shipping",
    releasesOnly: true,
  },
  {
    name: "displayxr-web",
    repo: "DisplayXR/displayxr-web",
    description:
      "The inline-3D JavaScript SDK, published on npm as @displayxr/inline3d — 3D photos, video, models, Gaussian splats, a 3D media player and 3D video calls in a few lines — plus its live samples on GitHub Pages, which double as the DisplayXR Browser's start page. Every page renders as ordinary 2D in other browsers.",
    url: "https://github.com/DisplayXR/displayxr-web",
    category: "tools",
    status: "shipping",
  },
  {
    name: "displayxr-models",
    repo: "DisplayXR/displayxr-models",
    description:
      "Content-addressed ONNX depth and inpainting models behind the DisplayXR Browser's Convert to 3D — permissively licensed only, published as permanent release blobs.",
    url: "https://github.com/DisplayXR/displayxr-models",
    category: "tools",
    status: "active",
  },
  {
    name: "displayxr-reference-scenes",
    repo: "DisplayXR/displayxr-reference-scenes",
    description:
      "Reference scenes for showing and validating open-standard 3D content — OpenUSD, MaterialX/OpenPBR and glTF — on spatial displays.",
    url: "https://github.com/DisplayXR/displayxr-reference-scenes",
    category: "demos",
    status: "shipping",
  },
];
