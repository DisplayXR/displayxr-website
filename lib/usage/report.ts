import "server-only";
import { del, list, put } from "@vercel/blob";
import {
  currentTotals,
  listSnapshots,
  storeSnapshot,
  type Snapshot,
} from "./github-downloads";
import { getActiveBrowsers } from "./active-browsers";
import { getUmamiUsage, type UmamiUsage } from "./umami-usage";

// The finished /admin/usage numbers, built by an hourly cron (api/usage/refresh)
// and stored as one small JSON in the Blob store. The page reads only this, so
// it never waits for Umami or GitHub; switching range or layer happens in the
// browser. A failed source keeps the last good numbers.

export { RANGES, type Range, type UsageReport } from "./report-types";
import { RANGES, type Range, type UsageReport } from "./report-types";

const PREFIX = "usage/report/";

export async function readReport(): Promise<UsageReport | null> {
  if (!process.env.BLOB_READ_WRITE_TOKEN) return null;
  const { blobs } = await list({ prefix: PREFIX, limit: 100 });
  const newest = blobs.sort(
    (a, b) =>
      new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime(),
  )[0];
  if (!newest) return null;
  const r = await fetch(newest.url, { cache: "no-store" });
  return r.ok ? ((await r.json()) as UsageReport) : null;
}

export async function buildReport(
  prev: UsageReport | null,
): Promise<UsageReport> {
  const [gh, snaps, browsers] = await Promise.all([
    currentTotals().catch((e: Error) => e),
    listSnapshots().catch(() => [] as Snapshot[]),
    getActiveBrowsers().catch((e: Error) => e),
  ]);
  // Start or continue the daily history: one stored snapshot per UTC day.
  if (!(gh instanceof Error) && snaps.at(-1)?.day !== gh.day) {
    await storeSnapshot(gh).catch(() => undefined);
    snaps.push(gh);
  }
  // One range after the other, to stay inside Umami's API rate limit.
  const umami = {} as Record<Range, UmamiUsage>;
  for (const d of RANGES) {
    const u = await getUmamiUsage(d);
    umami[d] =
      u.error && prev?.umami[d] && !prev.umami[d].error ? prev.umami[d] : u;
  }
  return {
    at: new Date().toISOString(),
    umami,
    gh: gh instanceof Error ? (prev?.gh ?? null) : gh,
    ghError: gh instanceof Error ? gh.message : null,
    snaps: snaps.slice(-120),
    browsers:
      browsers instanceof Error ? (prev?.browsers ?? null) : browsers,
    browsersError: browsers instanceof Error ? browsers.message : null,
  };
}

export async function storeReport(r: UsageReport): Promise<void> {
  const { url } = await put(`${PREFIX}report.json`, JSON.stringify(r), {
    access: "public",
    addRandomSuffix: true,
    contentType: "application/json",
  });
  const { blobs } = await list({ prefix: PREFIX, limit: 100 });
  const old = blobs.filter((b) => b.url !== url).map((b) => b.url);
  if (old.length) await del(old).catch(() => undefined);
}

export async function refreshReport(): Promise<UsageReport> {
  const prev = await readReport().catch(() => null);
  const r = await buildReport(prev);
  await storeReport(r);
  return r;
}
