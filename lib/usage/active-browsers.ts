import "server-only";
import { getVercelOidcToken } from "@vercel/oidc";
import type { ActiveBrowsers, BrowserRow } from "./browser-types";

// Active DisplayXR Browsers per day, country and OS, counted by the
// feed.displayxr.org Worker (the start page's first update check of each UTC
// day). The Worker accepts only this project's Vercel OIDC token, so there is
// no shared secret; the numbers are not public.

const STATS = "https://feed.displayxr.org/stats?days=90";

export async function getActiveBrowsers(): Promise<ActiveBrowsers> {
  const token = await getVercelOidcToken();
  const r = await fetch(STATS, {
    headers: { authorization: `Bearer ${token}`, accept: "application/json" },
    cache: "no-store", // stored in the report instead (report.ts)
    signal: AbortSignal.timeout(20000),
  });
  if (!r.ok) throw new Error(`feed.displayxr.org ${r.status}`);
  const j = (await r.json()) as {
    generated?: string;
    since?: string;
    rows?: (BrowserRow & { component?: string })[];
  };
  if (!Array.isArray(j.rows)) throw new Error("feed stats: no rows");
  const rows = j.rows
    .filter((x) => (x.component ?? "browser") === "browser")
    .map(({ day, country, platform, count }) => ({
      day,
      country: country || "XX",
      platform,
      count: Number(count) || 0,
    }));
  return {
    generated: j.generated ?? new Date().toISOString(),
    since: j.since ?? rows.map((x) => x.day).sort()[0] ?? "",
    rows,
  };
}
