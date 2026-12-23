// Sorts a released file name into (component, platform), or null for files that
// are not a user download: checksums, signatures, SDK/dev artifacts, test apps.
// Used for GitHub release assets and for the site's own download-click events,
// which send the file name.

export const PLATFORMS = [
  "Windows x64",
  "Windows on Arm",
  "macOS",
  "Linux",
  "Android",
] as const;
export type UsagePlatform = (typeof PLATFORMS)[number];

export const COMPONENTS = [
  "Bundle",
  "Android installer app",
  "Runtime",
  "Browser",
  "Shell",
  "Leia plug-in",
] as const;
export type UsageComponent = (typeof COMPONENTS)[number];

/** GitHub repos counted, and the component their files belong to. */
export const USAGE_REPOS: { repo: string; component: UsageComponent }[] = [
  { repo: "displayxr-installer", component: "Bundle" },
  { repo: "displayxr-runtime", component: "Runtime" },
  { repo: "displayxr-browser", component: "Browser" },
  { repo: "displayxr-shell-releases", component: "Shell" },
  { repo: "displayxr-leia-plugin", component: "Leia plug-in" },
];

const SKIP =
  /(^SHA256SUMS|\.sha256$|\.sig$|\.aar$|\.json$|TestApps|^dxr-get\.exe$|^displayxr-shell\.exe$|probe|tablet-bundle|cnsdk-v|\+dirty)/i;

export function platformOf(file: string): UsagePlatform | null {
  const f = file.toLowerCase();
  if (f.endsWith(".exe") || f.endsWith(".msi"))
    return /arm64|woa|winarm/.test(f) ? "Windows on Arm" : "Windows x64";
  if (f.endsWith(".pkg") || f.endsWith(".dmg")) return "macOS";
  if (f.endsWith(".deb") || /linux|amd64\.tar\.gz$/.test(f)) return "Linux";
  if (f.endsWith(".apk") || /android|arm64\.zip$/.test(f)) return "Android";
  return null;
}

/** Component from the file name alone (site click events have no repo). */
export function componentOfFile(file: string): UsageComponent | null {
  const f = file.toLowerCase();
  if (f.startsWith("displayxrbundle")) return "Bundle";
  if (/^displayxr-installer-.*\.apk$/.test(f)) return "Android installer app";
  if (f.includes("browser")) return "Browser";
  if (f.includes("shell")) return "Shell";
  if (/leiasr|leia-sr/.test(f)) return "Leia plug-in";
  if (
    /^displayxrsetup-|^displayxr-installer-.*\.pkg$|^displayxr-runtime/.test(f)
  )
    return "Runtime";
  return null;
}

export function classify(
  file: string,
  repoComponent?: UsageComponent,
): { component: UsageComponent; platform: UsagePlatform } | null {
  if (SKIP.test(file)) return null;
  const platform = platformOf(file);
  if (!platform) return null;
  let component = repoComponent ?? componentOfFile(file);
  if (repoComponent === "Bundle" && /\.apk$/i.test(file))
    component = "Android installer app";
  if (!component) return null;
  return { component, platform };
}

/** Platform names the site's browser-download event sends (os=...). */
export function platformOfOS(os: string): UsagePlatform | null {
  switch (os) {
    case "Windows":
      return "Windows x64";
    case "macOS":
      return "macOS";
    case "Linux":
      return "Linux";
    case "Android":
      return "Android";
    default:
      return null;
  }
}
