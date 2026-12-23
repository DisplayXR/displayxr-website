import "server-only";
import { list, put } from "@vercel/blob";
import {
  classify,
  USAGE_REPOS,
  type UsageComponent,
  type UsagePlatform,
} from "./classify";

// GitHub release file downloads per component and platform. GitHub keeps only a
// running total per file (no dates, no country), so a daily cron stores one
// snapshot of the totals in the Blob store; downloads per day = the difference
// between two snapshots. History starts with the first snapshot.

const ORG = "DisplayXR";
const TOKEN =
  process.env.GITHUB_DASHBOARD_TOKEN || process.env.GITHUB_TOKEN || "";
const PREFIX = "usage/gh-downloads/";

export type Cells = Partial<
  Record<UsageComponent, Partial<Record<UsagePlatform, number>>>
>;

export interface Snapshot {
  day: string; // YYYY-MM-DD (UTC)
  at: string; // ISO time taken
  cells: Cells;
  skipped: number; // downloads of files left out (checksums, SDK artifacts, ...)
}

interface GhRelease {
  tag_name: string;
  draft: boolean;
  published_at: string | null;
  assets: { name: string; download_count: number }[];
}

async function releases(
  repo: string,
  revalidate: number,
): Promise<GhRelease[]> {
  const out: GhRelease[] = [];
  for (let page = 1; page <= 10; page++) {
    const r = await fetch(
      `https://api.github.com/repos/${ORG}/${repo}/releases?per_page=100&page=${page}`,
      {
        headers: {
          accept: "application/vnd.github+json",
          ...(TOKEN ? { authorization: `Bearer ${TOKEN}` } : {}),
        },
        next: { revalidate },
      },
    );
    if (!r.ok) throw new Error(`GitHub ${repo} ${r.status}`);
    const batch = (await r.json()) as GhRelease[];
    out.push(...batch);
    if (batch.length < 100) break;
  }
  return out;
}

/** Current running totals, straight from GitHub. */
export async function currentTotals(revalidate = 3600): Promise<Snapshot> {
  const cells: Cells = {};
  let skipped = 0;
  for (const { repo, component } of USAGE_REPOS) {
    for (const rel of await releases(repo, revalidate)) {
      if (rel.draft || !rel.published_at) continue;
      // Automated service-APK releases in the browser repo (~1,000 downloads per file).
      if (/^cnsdk-services/i.test(rel.tag_name)) {
        skipped += rel.assets.reduce((s, a) => s + a.download_count, 0);
        continue;
      }
      for (const a of rel.assets) {
        const c = classify(a.name, component);
        if (!c) {
          skipped += a.download_count;
          continue;
        }
        const row = (cells[c.component] ??= {});
        row[c.platform] = (row[c.platform] ?? 0) + a.download_count;
      }
    }
  }
  const at = new Date().toISOString();
  return { day: at.slice(0, 10), at, cells, skipped };
}

export async function storeSnapshot(s: Snapshot): Promise<void> {
  await put(`${PREFIX}${s.day}.json`, JSON.stringify(s), {
    access: "public",
    addRandomSuffix: true,
    contentType: "application/json",
  });
}

/** Newest snapshot per day, oldest first. */
export async function listSnapshots(): Promise<Snapshot[]> {
  if (!process.env.BLOB_READ_WRITE_TOKEN) return [];
  const newest = new Map<string, { url: string; t: number }>();
  let cursor: string | undefined;
  do {
    const r = await list({ prefix: PREFIX, cursor, limit: 1000 });
    for (const b of r.blobs) {
      const day = b.pathname.slice(PREFIX.length, PREFIX.length + 10);
      const t = new Date(b.uploadedAt).getTime();
      const cur = newest.get(day);
      if (!cur || t > cur.t) newest.set(day, { url: b.url, t });
    }
    cursor = r.hasMore ? r.cursor : undefined;
  } while (cursor);
  const days = [...newest.keys()].sort();
  const snaps = await Promise.all(
    days.map(async (d) => {
      const r = await fetch(newest.get(d)!.url, { next: { revalidate: 3600 } });
      return r.ok ? ((await r.json()) as Snapshot) : null;
    }),
  );
  return snaps.filter((s): s is Snapshot => !!s);
}

export function cell(
  c: Cells,
  comp: UsageComponent,
  plat?: UsagePlatform,
): number {
  const row = c[comp] ?? {};
  if (plat) return row[plat] ?? 0;
  return Object.values(row).reduce((s, n) => s + (n ?? 0), 0);
}
