import { NextResponse } from "next/server";
import { refreshReport } from "@/lib/usage/report";

// Vercel Cron, every hour (vercel.json): rebuilds the /admin/usage report
// (Umami for 7/30/90 days + GitHub totals) and stores it in the Blob store; on
// the first run of a UTC day it also stores that day's GitHub snapshot.
// Vercel sends "Authorization: Bearer $CRON_SECRET"; anything else gets a 401.

export const dynamic = "force-dynamic";
export const maxDuration = 300;

export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`)
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const r = await refreshReport();
  return NextResponse.json({
    ok: true,
    at: r.at,
    umami: Object.fromEntries(
      Object.entries(r.umami).map(([d, u]) => [
        d,
        u.error ?? u.countries.length,
      ]),
    ),
    gh: r.ghError ?? "ok",
  });
}
