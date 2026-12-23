"use client";

import { useState } from "react";
import {
  COMPONENTS,
  PLATFORMS,
  type UsageComponent,
} from "@/lib/usage/classify";
import {
  BROWSER_PLATFORMS,
  BROWSER_PLATFORM_LABEL,
  type ActiveBrowsers,
} from "@/lib/usage/browser-types";
import { cell, type Snapshot } from "@/lib/usage/cells";
import type { Range, UsageReport } from "@/lib/usage/report-types";
import { WorldMap } from "./WorldMap";

// All of /admin/usage below the title. Every range and layer is already in the
// report, so switching is local: no request.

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
  browsers: "active browsers",
} as const;
export type Layer = keyof typeof LAYERS;
const RANGES: Range[] = [7, 30, 90];

const avgFmt = (n: number) =>
  n ? (n >= 10 ? nf.format(Math.round(n)) : n.toFixed(1)) : "–";
const dayAdd = (day: string, n: number) =>
  new Date(new Date(`${day}T00:00:00Z`).getTime() + n * 86400000)
    .toISOString()
    .slice(0, 10);

interface BrowserCountry {
  country: string;
  avg: number;
  byPlatform: Record<string, number>;
  latest: number;
}

/** Average active browsers per day over the last `days` complete UTC days. */
function browserStats(b: ActiveBrowsers, at: string, days: number) {
  const today = at.slice(0, 10);
  const latestDay = dayAdd(today, -1);
  let start = dayAdd(today, -days);
  if (b.since && b.since > start) start = b.since;
  const n =
    start > latestDay
      ? 0
      : Math.round(
          (new Date(`${latestDay}T00:00:00Z`).getTime() -
            new Date(`${start}T00:00:00Z`).getTime()) /
            86400000,
        ) + 1;
  const by = new Map<string, BrowserCountry>();
  for (const r of b.rows) {
    if (r.day < start || r.day > latestDay) continue;
    const c = by.get(r.country) ?? {
      country: r.country,
      avg: 0,
      byPlatform: {},
      latest: 0,
    };
    c.avg += r.count;
    c.byPlatform[r.platform] = (c.byPlatform[r.platform] ?? 0) + r.count;
    if (r.day === latestDay) c.latest += r.count;
    by.set(r.country, c);
  }
  const rows = [...by.values()];
  if (n > 0)
    for (const c of rows) {
      c.avg /= n;
      for (const k of Object.keys(c.byPlatform)) c.byPlatform[k] /= n;
    }
  rows.sort((a, b) => b.avg - a.avg || b.latest - a.latest);
  return { rows, n, start, latestDay };
}

function diff(a: Snapshot, b: Snapshot, comp: UsageComponent): number {
  return Math.max(0, cell(b.cells, comp) - cell(a.cells, comp));
}

const th =
  "px-3 py-2 text-left font-semibold text-text-primary whitespace-nowrap";
const td = "px-3 py-1.5 tabular-nums text-text-secondary whitespace-nowrap";

export function UsageView({
  report,
  initialDays,
  initialLayer,
}: {
  report: UsageReport;
  initialDays: Range;
  initialLayer: Layer;
}) {
  const [days, setDays] = useState<Range>(initialDays);
  const [layer, setLayer] = useState<Layer>(initialLayer);
  const go = (p: Partial<{ days: Range; layer: Layer }>) => {
    const d = p.days ?? days;
    const l = p.layer ?? layer;
    setDays(d);
    setLayer(l);
    window.history.replaceState(null, "", `?days=${d}&layer=${l}`);
  };

  const umami = report.umami[days];
  const gh = report.gh;
  const snaps = report.snaps;

  const browsers = report.browsers ?? null;
  const bs =
    layer === "browsers" && browsers
      ? browserStats(browsers, report.at, days)
      : null;

  const values: Record<string, number> = {};
  if (bs) for (const c of bs.rows) values[c.country] = c.avg;
  else
    for (const c of umami.countries)
      values[c.country] = layer === "visitors" ? c.visitors : c.clicks;
  const rows = [...umami.countries].sort(
    (a, b) => b.clicks - a.clicks || b.visitors - a.visitors,
  );
  const totalVisitors = rows.reduce((s, c) => s + c.visitors, 0);
  const totalClicks = rows.reduce((s, c) => s + c.clicks, 0);

  const last = snaps.at(-1);
  const cutoff = new Date(new Date(report.at).getTime() - days * 86400000)
    .toISOString()
    .slice(0, 10);
  const first = snaps.find((s) => s.day >= cutoff) ?? snaps[0];
  const daily = snaps.slice(-31);

  const pill = (on: boolean) =>
    `rounded-full border px-3 py-1 text-xs ${on ? "border-accent text-text-primary bg-accent/10" : "border-border text-text-secondary hover:text-text-primary"}`;

  return (
    <>
      <section className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="mr-4 text-lg font-semibold text-text-primary">
            By country
          </h2>
          {(Object.keys(LAYERS) as Layer[]).map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => go({ layer: l })}
              className={pill(l === layer)}
            >
              {LAYERS[l]}
            </button>
          ))}
          <span className="mx-2 text-border">|</span>
          {RANGES.map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => go({ days: d })}
              className={pill(d === days)}
            >
              {d} days
            </button>
          ))}
        </div>
        {layer === "browsers" ? (
          !browsers || !bs ? (
            <p className="text-sm text-text-secondary">
              No browser counts yet
              {report.browsersError ? ` (${report.browsersError})` : ""}. They
              come from feed.displayxr.org once counting has started.
            </p>
          ) : (
            <>
              <WorldMap values={values} label="active browsers per day" />
              <p className="text-xs text-text-secondary">
                {bs.n > 0
                  ? `Average active DisplayXR Browsers per day over ${bs.n} complete UTC day${bs.n === 1 ? "" : "s"} (${bs.start} to ${bs.latestDay}), about ${avgFmt(bs.rows.reduce((s, c) => s + c.avg, 0))} a day; ${fmt(bs.rows.reduce((s, c) => s + c.latest, 0))} on ${bs.latestDay}.`
                  : "No complete day counted yet."}{" "}
                A browser counts once a day, at its first update check, so days
                are never added up. Counting started on {browsers.since || "–"}
                ; country from the request&apos;s IP, which is not stored.
                Windows on Arm counts as Windows.
              </p>
              <div className="overflow-x-auto rounded-lg border border-border">
                <table className="w-full text-sm">
                  <thead className="bg-surface">
                    <tr>
                      <th className={th}>Country</th>
                      <th className={th}>Per day</th>
                      {BROWSER_PLATFORMS.map((p) => (
                        <th key={p} className={th}>
                          {BROWSER_PLATFORM_LABEL[p]}
                        </th>
                      ))}
                      <th className={th}>{bs.latestDay}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bs.rows.slice(0, 60).map((c) => (
                      <tr key={c.country} className="border-t border-border">
                        <td className={`${td} text-text-primary`}>
                          {c.country === "XX"
                            ? "Unknown"
                            : countryName(c.country)}
                        </td>
                        <td className={td}>{avgFmt(c.avg)}</td>
                        {BROWSER_PLATFORMS.map((p) => (
                          <td key={p} className={td}>
                            {avgFmt(c.byPlatform[p] ?? 0)}
                          </td>
                        ))}
                        <td className={td}>{fmt(c.latest)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )
        ) : umami.error ? (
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
        {!gh ? (
          <p className="text-sm text-red-400">
            GitHub: {report.ghError ?? "no data yet"}
          </p>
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
                  const per = daily.slice(1).map((s, i) => ({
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
    </>
  );
}
