import "server-only";
import { list, put } from "@vercel/blob";
import { classify, USAGE_REPOS } from "./classify";
import type { Cells, Snapshot } from "./cells";

export { cell, type Cells, type Snapshot } from "./cells";

// GitHub release file downloads per component and platform. GitHub keeps only a
// running total per file (no dates, no country), so a daily cron stores one
// snapshot of the totals in the Blob store; downloads per day = the difference
// between two snapshots. History starts with the first snapshot.

const ORG = "DisplayXR";
const TOKEN =
  process.env.GITHUB_DASHBOARD_TOKEN || process.env.GITHUB_TOKEN || "";
const PREFIX = "usage/gh-downloads/";

interface GhRelease {
  tag_name: string;
  draft: boolean;
  published_at: string | null;
  assets: { name: string; download_count: number }[];
}

async function releases(repo: string): Promise<GhRelease[]> {
  const out: GhRelease[] = [];
  for (let page = 1; page <= 10; page++) {
    const r = await fetch(
      `https://api.github.com/repos/${ORG}/${repo}/releases?per_page=100&page=${page}`,
      {
        headers: {
          accept: "application/vnd.github+json",
          ...(TOKEN ? { authorization: `Bearer ${TOKEN}` } : {}),
        },
        // A page of 100 releases can pass Next's 2 MB fetch-cache limit; the finished report is stored instead.
        cache: "no-store",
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
export async function currentTotals(): Promise<Snapshot> {
  const cells: Cells = {};
  let skipped = 0;
  const all = await Promise.all(
    USAGE_REPOS.map(async (r) => ({ ...r, rels: await releases(r.repo) })),
  );
  for (const { component, rels } of all) {
    for (const rel of rels) {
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
