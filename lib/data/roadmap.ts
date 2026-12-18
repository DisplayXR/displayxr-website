export interface RoadmapItem {
  title: string;
  description?: string;
}

export type RoadmapPhase = "done" | "now" | "next" | "later";

export interface RoadmapSection {
  phase: RoadmapPhase;
  label: string;
  items: RoadmapItem[];
}

export const roadmapSections: RoadmapSection[] = [
  {
    phase: "done",
    label: "Done",
    items: [
      {
        title: "Monado fork focused on spatial displays",
        description:
          "Forked from the Monado OpenXR runtime, removed VR and headset-specific code, and refocused the codebase entirely on spatial displays",
      },
      {
        title: "Native compositors for every major graphics API",
        description:
          "Dedicated compositor implementations for D3D11, D3D12, Metal, OpenGL, and Vulkan — no cross-API translation layer required",
      },
      {
        title: "Custom OpenXR extensions",
        description:
          "Extensions for querying spatial display geometry, rendering modes, eye tracking, and binding compositor output to application windows across Windows, macOS, Android, and Linux (X11 and Wayland)",
      },
      {
        title: "Unity plugin with sample scene",
        description:
          "UPM package for Unity with a working sample scene to get started quickly",
      },
      {
        title: "Unreal Engine plugin (beta)",
        description:
          "Initial release of the Unreal plugin for UE 5.7 on Windows, macOS, and Android — eye-tracked Kooima stereo, camera- and display-centric rigs, Blueprint components, material expressions, and zero-copy atlas handoff",
      },
      {
        title: "Godot plugin (preview)",
        description:
          "First release of the Godot plugin for Godot 4.8 and later on Windows — eye-tracked stereo through Godot's own XR path, camera- and display-centric rig nodes, 2D/3D switching, and a sample project",
      },
      {
        title: "Standard OpenXR app compatibility",
        description:
          "Apps built against the standard OpenXR API work with DisplayXR without modification",
      },
      {
        title: "Multi-app compositing",
        description:
          "Runtime support for compositing multiple applications into a single spatial scene — D3D11, D3D12, Vulkan, and OpenGL apps running simultaneously",
      },
      {
        title: "Spatial desktop shell",
        description:
          "A 3D window manager built on the runtime — spatial windowing, window chrome, layout presets, Z-depth, rotation, persistence, and 8 layout modes including Theater, Carousel, and Expose",
      },
      {
        title: "2D app support",
        description:
          "Standard desktop applications captured as flat panels in 3D space via Windows.Graphics.Capture, with auto-adoption of visible windows and head-tracked parallax",
      },
      {
        title: "Focus-adaptive rendering",
        description:
          "Display automatically switches between 2D and 3D mode based on the focused app type — 2D apps get full-resolution flat rendering, 3D apps get stereo with interlacing",
      },
      {
        title: "App launcher, graceful exit, and lifecycle",
        description:
          "Spatial app launcher with 3D icon tiles, system tray integration, registered apps config. Graceful exit restores captured windows to original desktop positions",
      },
      {
        title: "3D screenshot and capture",
        description:
          "Capture stereo atlas frames via hotkey (Ctrl+Shift+C) or IPC — full-resolution SBS output before display-specific processing, with JSON sidecar metadata",
      },
      {
        title: "AI-native runtime control (MCP)",
        description:
          "Live spatial state and control exposed to AI agents over the Model Context Protocol — introspect stereo projection, capture frames, arrange windows in 6-DOF, save/load workspaces, all via natural language. Framework extracted to displayxr-mcp (May 2026) so the runtime, the reference shell, and any third-party workspace controller can embed the same agent surface",
      },
      {
        title: "WebXR Bridge (shipped, since retired)",
        description:
          "A Chrome extension plus a local bridge that gave WebXR pages the full DisplayXR surface — display info, rendering mode switching, tracked eye poses, HUD overlay, and input forwarding. Retired in runtime v2.11: it only ever helped pages explicitly written against session.displayXR, and that audience is better served by inline 3D in the DisplayXR Browser. Standard WebXR still runs on the runtime unaugmented",
      },
      {
        title: "Workspace controller surface",
        description:
          "XR_DXR_spatial_workspace header shipped, launcher tiles via *.displayxr.json app manifests, controller registration via Windows registry contract, and the reference shell now ships separately as its own installer. Any third-party (OEM, vertical, kiosk, AI-agent driver) can ship a workspace controller with the same first-class authority",
      },
      {
        title: "Multi-compositor performance pass",
        description:
          "Cross-process D3D11 fence to move sync off the render thread, capture-thread as the sole workspace-render driver, and vendor 3D-state poll caching",
      },
      {
        title: "Standalone demo apps",
        description:
          "A growing family of demos ships from their own repositories — a real-time Gaussian-splat viewer, a glTF 2.0 PBR model viewer, a spatial media player for stereo photos and video, a transparent click-through 3D avatar that floats over the desktop, and a streaming 3D city viewer on Google Photorealistic 3D Tiles",
      },
      {
        title: "Truthful per-mode eye tracking",
        description:
          "Rendering modes now declare whether they consume live eye tracking, isTracking reports the real tracker state end-to-end (including out-of-process apps), and apps get an edge-triggered event on tracking loss/recovery — shipped as a coordinated runtime + Leia plug-in release",
      },
      {
        title: "Android runtime",
        description:
          "The same OpenXR runtime now ships on Android, driving integrated 3D tablets and handhelds (Lume Pad 2, ZTE Nubia Pad 2, Red Magic Explorer 3D) through the native Vulkan compositor. The vendor display processor runs out-of-process with a zero-copy buffer handoff, rendering is orientation-aware across portrait and landscape, and mixed 2D/3D display zones, per-mode eye tracking, and see-through transparency all carry over from the desktop. Model-viewer and media-player demos ship Android builds",
      },
      {
        title: "Extensions under the DXR vendor author tag",
        description:
          "All fourteen DisplayXR extensions renamed from the provisional XR_EXT_* naming to XR_DXR_*, under the project's vendor author tag (officially registered with Khronos, July 2026), and shipped as a coordinated v2.0.0 release train — runtime, shell, vendor plug-in, engine plugins, demos, and meta-installer moving together. Apps built against the old names keep working on runtimes before v2.0.0 or rebuild against the v2.0.0 headers; migration is one command (scripts/dxr_rename.py in the runtime repo)",
      },
      {
        title: "One compositor pipeline, with OS-native app switching",
        description:
          "The service runs a single always-on compositor pipeline with one display processor per panel, so any number of concurrent apps share the display instead of contending for it. Which app the panel shows follows the operating system's foreground window — connected apps carry a taskbar and Alt-Tab entry, focusing one hands it the display, and an app can take the panel over a running workspace and hand it back without either being torn down. Panel ownership is leased with mode changes applied on the render thread, client commits are paced to the display, and a plug-in that implements the new re-bind slot switches apps without the panel dropping to flat and back",
      },
      {
        title: "Linux runtime — native Wayland",
        description:
          "Linux is a shipping platform, and native Wayland is its primary target: 3D windows run as native Wayland apps on Ubuntu 24.04 and 26.04 with GNOME, through a native Vulkan compositor and XR_DXR_wayland_surface_binding. Windows carry a translucent, rounded client-side title bar that sits outside the weave; a GNOME Shell extension shipped with the runtime tells it where each window is and keeps every step of a drag on the lens's phase lattice at any output scale, so the 3D stays locked while a window moves; and a window spanning the 3D panel and another display weaves only the part on the panel. Transparent apps float 3D over the live desktop, captured with the app's own window excluded and only while the content is actually transparent, and an opaque window declares an opaque surface so GNOME can scan a fullscreen weave out directly. All five demos ship one binary per app that picks native Wayland automatically by capability probe. X11 and XWayland remain supported as the legacy path (XR_DXR_xlib_window_binding), weaving only when the panel is addressed 1:1 at an integer scale. Every component ships a .deb built on the oldest supported release, and the meta-bundle installs runtime, vendor display-processor plug-in and all five demos with one command. Ubuntu 22.04 is supported with an X11 session recommended, but not yet hardware-validated. The out-of-process service path on Linux remains on the roadmap",
      },
      {
        title: "Component model: conversion and viewer-tracking providers",
        description:
          "Beside display processors and input providers, the DisplayXR runtime now hosts two more provider classes, each a plug-in discovered and ABI-checked the same way. Conversion providers turn 2D into 3D (depth, views or Gaussian splats) in a supervised host process, so apps ask through XR_DXR_lift without shipping a model; an open-model provider means every machine can convert. Viewer-tracking providers feed the viewer's head and eye positions on displays that do not track by themselves; the open camera provider does it from an ordinary camera, starting on macOS. A display that tracks the viewer itself always takes precedence",
      },
      {
        title: "Share 3D",
        description:
          "A running DisplayXR app can be shared in a video call in 3D: it appears as a camera named “DisplayXR: <app> (3D)”, and every share asks for consent first (XR_DXR_app_share, ADR-061). Windows, with the DisplayXR runtime 2.62.0 or later and the DisplayXR Browser 1.9.2 or later; in-process OpenGL apps are not shared. Web pages can also share a browser tab in 3D through the SDK's call module",
      },
    ],
  },
  {
    phase: "now",
    label: "Now",
    items: [
      {
        title: "Shell input forwarding",
        description:
          "Keyboard and mouse input forwarding to captured 2D windows, including modern WinUI/XAML apps",
      },
      {
        title: "macOS spatial shell",
        description:
          "Port the multi-compositor and shell to macOS via Metal",
      },
      {
        title: "DisplayXR Browser",
        description:
          "A Chromium-based browser that renders the web normally and weaves inline 3D on DisplayXR hardware, built on the runtime's window-bound weave service. The weave is GPU-resident — no per-frame CPU readback — and inline-3D web samples plus a JS helper library ship alongside it. 1.0 release channel: security updates follow Chrome stable",
      },
      {
        title: "DisplayXR Play",
        description:
          "Existing games on spatial displays, rendered from two eyes. DXR Play for Windows and the Android lane are available now; the PC side for Steam on Linux and SteamOS is in private preview",
      },
      {
        title: "Expand demos and engine integrations",
      },
    ],
  },
  {
    phase: "next",
    label: "Next",
    items: [
      {
        title: "3D capture pipeline",
        description:
          "Session recording, spatial replay, and dataset generation from live spatial content",
      },
      {
        title: "Multi-display workspaces",
        description:
          "Extend the spatial desktop across multiple tracked displays, starting with a single machine",
      },
    ],
  },
  {
    phase: "later",
    label: "Later",
    items: [
      {
        title: "Broader ecosystem and standardization",
      },
    ],
  },
];
