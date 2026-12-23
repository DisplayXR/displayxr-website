import Link from "next/link";
import { redirect } from "next/navigation";
import { auth, isAllowed } from "@/lib/auth";
import {
  COMPONENTS,
  PLATFORMS,
  type UsageComponent,
} from "@/lib/usage/classify";
import {
  cell,
  currentTotals,
  listSnapshots,
  storeSnapshot,
  type Snapshot,
} from "@/lib/usage/github-downloads";
import { getUmamiUsage } from "@/lib/usage/umami-usage";
import { WorldMap } from "./WorldMap";

// Download and visitor numbers for /admin. Step 1: only data we already have
// (Umami site analytics + GitHub release download totals). A later layer for
// installed/running copies would need a runtime counter, which the privacy page
// currently rules out; the map takes a values-by-country map, so a layer can
// be added without changing it.

export const revalidate = 3600;
export const maxDuration = 60;

const nf = new Intl.NumberFormat("en-US");
const fmt = (n: number) => (n ? nf.format(n) : "–");
const regionName = new Intl.DisplayNames(["en"], { type: "region" });
const countryName = (a2: string) => {
  try {
    return regionName.of(a2) ?? a2;
  } catch {
    return a2;
  }
};

const LAYERS = {
  visitors: "site visitors",
  clicks: "download clicks",
} as const;
type Layer = keyof typeof LAYERS;
const RANGES = [7, 30, 90] as const;

function diff(a: Snapshot, b: Snapshot, comp: UsageComponent): number {
  return Math.max(0, cell(b.cells, comp) - cell(a.cells, comp));
}

const th =
  "px-3 py-2 text-left font-semibold text-text-primary whitespace-nowrap";
const td = "px-3 py-1.5 tabular-nums text-text-secondary whitespace-nowrap";

export default async function UsagePage({
  searchParams,
}: {
  searchParams: Promise<{ days?: string; layer?: string }>;
}) {
  const session = await auth();
  if (!isAllowed(session?.user?.login)) redirect("/admin/signin");
  const sp = await searchParams;
  const days = RANGES.includes(Number(sp.days) as (typeof RANGES)[number])
    ? Number(sp.days)
    : 30;
  const layer: Layer = sp.layer === "visitors" ? "visitors" : "clicks";

  const [umami, gh, snaps] = await Promise.all([
    getUmamiUsage(days),
    currentTotals().catch((e: Error) => e),
    listSnapshots().catch(() => [] as Snapshot[]),
  ]);

  // Start the history at once: if the daily cron has not stored today's snapshot yet, store this one.
  if (
    !(gh instanceof Error) &&
    snaps.at(-1)?.day !== gh.day &&
    process.env.BLOB_READ_WRITE_TOKEN
  ) {
    await storeSnapshot(gh).catch(() => undefined);
    snaps.push(gh);
  }

  const values: Record<string, number> = {};
  for (const c of umami.countries)
    values[c.country] = layer === "visitors" ? c.visitors : c.clicks;
  const rows = [...umami.countries].sort(
    (a, b) => b.clicks - a.clicks || b.visitors - a.visitors,
  );
  const totalVisitors = rows.reduce((s, c) => s + c.visitors, 0);
  const totalClicks = rows.reduce((s, c) => s + c.clicks, 0);

  // Downloads in the selected range from the daily snapshots (newest vs the one ~N days back).
  const last = snaps.at(-1);
  const cutoff = new Date(Date.now() - days * 86400000)
    .toISOString()
    .slice(0, 10);
  const first = snaps.find((s) => s.day >= cutoff) ?? snaps[0];
  const daily = snaps.slice(-31);

  const q = (p: Partial<{ days: number; layer: Layer }>) =>
    `?days=${p.days ?? days}&layer=${p.layer ?? layer}`;
  const pill = (on: boolean) =>
    `rounded-full border px-3 py-1 text-xs ${on ? "border-accent text-text-primary bg-accent/10" : "border-border text-text-secondary hover:text-text-primary"}`;

  return (
    <div className="mx-auto max-w-[1200px] px-6 md:px-12 py-10 flex flex-col gap-10">
      <div>
        <p className="text-sm text-text-secondary">
          <Link href="/admin" className="text-accent hover:text-accent-hover">
            Admin
          </Link>{" "}
          / Usage
        </p>
        <h1 className="text-2xl font-display tracking-tight text-text-primary">
          Downloads and visitors
        </h1>
        <p className="mt-1 max-w-3xl text-sm text-text-secondary">
          File downloads, not users or installs. Nothing here counts installed
          or running copies.
        </p>
      </div>

      <section className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="mr-4 text-lg font-semibold text-text-primary">
            By country (displayxr.org)
          </h2>
          {(Object.keys(LAYERS) as Layer[]).map((l) => (
            <Link key={l} href={q({ layer: l })} className={pill(l === layer)}>
              {LAYERS[l]}
            </Link>
          ))}
          <span className="mx-2 text-border">|</span>
          {RANGES.map((d) => (
            <Link key={d} href={q({ days: d })} className={pill(d === days)}>
              {d} days
            </Link>
          ))}
        </div>
        {umami.error ? (
          <p className="text-sm text-red-400">Umami: {umami.error}</p>
        ) : (
          <>
            <WorldMap values={values} label={LAYERS[layer]} />
            <p className="text-xs text-text-secondary">
              {fmt(totalVisitors)} visitors and {fmt(totalClicks)}{" "}
              download-button clicks on displayxr.org in the last {days} days
              (Umami; country from the visitor&apos;s IP). A click starts a file
              download; it is not an install.
              {umami.unclassified > 0 &&
                ` ${fmt(umami.unclassified)} clicks were on files that are not one of the platforms below.`}
            </p>
            <div className="overflow-x-auto rounded-lg border border-border">
              <table className="w-full text-sm">
                <thead className="bg-surface">
                  <tr>
                    <th className={th}>Country</th>
                    <th className={th}>Visitors</th>
                    <th className={th}>Download clicks</th>
                    {PLATFORMS.map((p) => (
                      <th key={p} className={th}>
                        {p}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.slice(0, 60).map((c) => (
                    <tr key={c.country} className="border-t border-border">
                      <td className={`${td} text-text-primary`}>
                        {countryName(c.country)}
                      </td>
                      <td className={td}>{fmt(c.visitors)}</td>
                      <td className={td}>{fmt(c.clicks)}</td>
                      {PLATFORMS.map((p) => (
                        <td key={p} className={td}>
                          {fmt(c.byPlatform[p] ?? 0)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold text-text-primary">
          GitHub release file downloads
        </h2>
        {gh instanceof Error ? (
          <p className="text-sm text-red-400">GitHub: {gh.message}</p>
        ) : (
          <>
            <div className="overflow-x-auto rounded-lg border border-border">
              <table className="w-full text-sm">
                <thead className="bg-surface">
                  <tr>
                    <th className={th}>All time</th>
                    {PLATFORMS.map((p) => (
                      <th key={p} className={th}>
                        {p}
                      </th>
                    ))}
                    <th className={th}>All platforms</th>
                    <th className={th}>Last {days} days</th>
                  </tr>
                </thead>
                <tbody>
                  {COMPONENTS.map((comp) => (
                    <tr key={comp} className="border-t border-border">
                      <td className={`${td} text-text-primary`}>{comp}</td>
                      {PLATFORMS.map((p) => (
                        <td key={p} className={td}>
                          {fmt(cell(gh.cells, comp, p))}
                        </td>
                      ))}
                      <td className={`${td} text-text-primary`}>
                        {fmt(cell(gh.cells, comp))}
                      </td>
                      <td className={td}>
                        {first && last && first !== last
                          ? fmt(diff(first, last, comp))
                          : "–"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {daily.length > 1 && (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {COMPONENTS.map((comp) => {
                  const per = daily
                    .slice(1)
                    .map((s, i) => ({
                      day: s.day,
                      n: diff(daily[i], s, comp),
                    }));
                  const max = Math.max(1, ...per.map((p) => p.n));
                  return (
                    <div
                      key={comp}
                      className="rounded-lg border border-border bg-surface p-4"
                    >
                      <div className="mb-2 text-sm font-semibold text-text-primary">
                        {comp} per day
                      </div>
                      <div className="flex h-16 items-end gap-0.5">
                        {per.map((p) => (
                          <div
                            key={p.day}
                            title={`${p.day}: ${p.n}`}
                            className="flex-1 rounded-sm bg-accent/60"
                            style={{
                              height: `${Math.max(2, (p.n / max) * 100)}%`,
                            }}
                          />
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
            <ul className="list-disc space-y-1 pl-5 text-xs text-text-secondary">
              <li>
                GitHub keeps only a running total per file, with no date and no
                country. A snapshot is stored once a day, so downloads per day
                start{" "}
                {snaps[0]
                  ? `on ${snaps[0].day}`
                  : "with the first daily snapshot (none yet)"}
                .
              </li>
              <li>
                Our own CI, the dl.displayxr.org mirror filling its cache, and
                test sessions are counted here too.
              </li>
              <li>
                A bundle also counts for the runtime and the other parts inside
                it, so never add the rows up to one total.
              </li>
              <li>Downloads from dl.displayxr.org are not in these numbers.</li>
              <li>
                Left out: drafts, checksums (SHA256SUMS, .sha256), signatures,
                SDK files (.aar, CNSDK archives), test apps, probes and the
                automated cnsdk-services releases ({fmt(gh.skipped)} downloads).
              </li>
              <li>
                No Windows on Arm files are published yet; that column fills
                when they are.
              </li>
            </ul>
          </>
        )}
      </section>
    </div>
  );
}
