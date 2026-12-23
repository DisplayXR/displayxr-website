import "server-only";
import {
  classify,
  platformOfOS,
  type UsagePlatform,
  type UsageComponent,
} from "./classify";

// Site visitors and download-button clicks per country, from Umami Cloud.
// Umami filters event data by country (country=XX), so: one call for visitors
// per country, then per country with any events, the file names (or OS) behind
// the download events, sorted into component and platform.

const BASE = "https://api.umami.is/v1";
const API_KEY = process.env.UMAMI_API_KEY || "";
const WEBSITE_ID = process.env.UMAMI_WEBSITE_ID || "";

/** Download-click events on the site and the property that names the file. */
const DL_EVENTS = [
  { event: "download", prop: "file" }, // /download
  { event: "get-download", prop: "file" }, // /get
  { event: "browser-download", prop: "os" }, // /browser (sends the OS only)
] as const;

export interface CountryUsage {
  country: string; // ISO alpha-2
  visitors: number;
  clicks: number;
  byPlatform: Partial<Record<UsagePlatform, number>>;
  byComponent: Partial<Record<UsageComponent, number>>;
}

export interface UmamiUsage {
  days: number;
  countries: CountryUsage[];
  unclassified: number;
  error: string | null;
}

async function get<T>(
  path: string,
  params: Record<string, string | number>,
): Promise<T> {
  const qs = new URLSearchParams(
    Object.entries(params).map(([k, v]) => [k, String(v)]),
  );
  const r = await fetch(`${BASE}/websites/${WEBSITE_ID}${path}?${qs}`, {
    headers: { "x-umami-api-key": API_KEY, accept: "application/json" },
    cache: "no-store", // the finished report is stored instead (report.ts)
  });
  if (!r.ok) throw new Error(`Umami ${r.status}`);
  return r.json() as Promise<T>;
}

async function pool<T, R>(
  items: T[],
  n: number,
  fn: (t: T) => Promise<R>,
): Promise<R[]> {
  const out: R[] = new Array(items.length);
  let i = 0;
  await Promise.all(
    Array.from({ length: Math.min(n, items.length) }, async () => {
      while (i < items.length) {
        const k = i++;
        out[k] = await fn(items[k]);
      }
    }),
  );
  return out;
}

export async function getUmamiUsage(days: number): Promise<UmamiUsage> {
  if (!API_KEY || !WEBSITE_ID)
    return {
      days,
      countries: [],
      unclassified: 0,
      error: "Umami not configured.",
    };
  // Rounded to the hour, so the same hour asks the same URLs.
  const endAt = Math.floor(Date.now() / 3600000) * 3600000;
  const range = { startAt: endAt - days * 86400000, endAt };
  try {
    const visitors = await get<{ x: string | null; y: number }[]>("/metrics", {
      ...range,
      type: "country",
      limit: 250,
    });
    let unclassified = 0;
    const countries = await pool(
      visitors.filter((v) => v.x),
      4,
      async (v): Promise<CountryUsage> => {
        const cu: CountryUsage = {
          country: v.x!,
          visitors: v.y,
          clicks: 0,
          byPlatform: {},
          byComponent: {},
        };
        const events = await get<{ x: string; y: number }[]>("/metrics", {
          ...range,
          type: "event",
          country: cu.country,
          limit: 50,
        });
        for (const { event, prop } of DL_EVENTS) {
          if (!events.some((e) => e.x === event)) continue;
          const vals = await get<{ value: string; total: number }[]>(
            "/event-data/values",
            {
              ...range,
              event,
              propertyName: prop,
              country: cu.country,
            },
          );
          for (const { value, total } of vals) {
            cu.clicks += total;
            const c =
              prop === "os"
                ? {
                    component: "Browser" as const,
                    platform: platformOfOS(value),
                  }
                : classify(value);
            if (!c || !c.platform) {
              unclassified += total;
              continue;
            }
            cu.byPlatform[c.platform] =
              (cu.byPlatform[c.platform] ?? 0) + total;
            cu.byComponent[c.component] =
              (cu.byComponent[c.component] ?? 0) + total;
          }
        }
        return cu;
      },
    );
    return { days, countries, unclassified, error: null };
  } catch (e) {
    return {
      days,
      countries: [],
      unclassified: 0,
      error: (e as Error).message,
    };
  }
}
