import Link from "next/link";
import { after } from "next/server";
import { redirect } from "next/navigation";
import { auth, isAllowed } from "@/lib/auth";
import {
  RANGES,
  readReport,
  refreshReport,
  storeReport,
  buildReport,
  type Range,
} from "@/lib/usage/report";
import { UsageView, type Layer } from "./UsageView";

// Download and visitor numbers for /admin. Step 1: only data we already have
// (Umami site analytics + GitHub release download totals). An hourly cron builds
// the report (lib/usage/report.ts); this page only reads it, so it loads at once.
// A later layer for installed/running copies would need a runtime counter, which
// the privacy page currently rules out; the map takes a values-by-country map,
// so a layer can be added without changing it.

export const dynamic = "force-dynamic";
export const maxDuration = 300;

const STALE_MS = 2 * 3600000; // the cron missed a run: refresh after the response

export default async function UsagePage({
  searchParams,
}: {
  searchParams: Promise<{ days?: string; layer?: string }>;
}) {
  const session = await auth();
  if (!isAllowed(session?.user?.login)) redirect("/admin/signin");
  const sp = await searchParams;
  const days: Range = RANGES.includes(Number(sp.days) as Range)
    ? (Number(sp.days) as Range)
    : 30;
  const layer: Layer = sp.layer === "visitors" ? "visitors" : "clicks";

  let report = await readReport().catch(() => null);
  if (!report) {
    // First run ever (no stored report yet): build it now, once.
    report = await buildReport(null);
    await storeReport(report).catch(() => undefined);
  } else if (Date.now() - new Date(report.at).getTime() > STALE_MS) {
    after(() => refreshReport().catch(() => undefined));
  }
  const updated =
    new Date(report.at).toLocaleString("en-US", {
      timeZone: "America/Los_Angeles",
      dateStyle: "medium",
      timeStyle: "short",
    }) + " Pacific";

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
          or running copies. Updated {updated} (refreshed every hour).
        </p>
      </div>

      <UsageView report={report} initialDays={days} initialLayer={layer} />
    </div>
  );
}
