// Client-safe types for the "Active browsers" layer (data from active-browsers.ts).

export const BROWSER_PLATFORMS = ["windows", "mac", "linux", "android"] as const;
export type BrowserPlatform = (typeof BROWSER_PLATFORMS)[number];
export const BROWSER_PLATFORM_LABEL: Record<BrowserPlatform, string> = {
  windows: "Windows",
  mac: "macOS",
  linux: "Linux",
  android: "Android",
};

/** One day x country x platform total from feed.displayxr.org/stats. */
export interface BrowserRow {
  day: string; // YYYY-MM-DD (UTC)
  country: string; // ISO alpha-2, "XX" = unknown
  platform: string;
  count: number;
}

export interface ActiveBrowsers {
  generated: string;
  since: string; // first counted day
  rows: BrowserRow[];
}
