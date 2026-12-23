import { NextResponse } from "next/server";
import { currentTotals, storeSnapshot } from "@/lib/usage/github-downloads";

// Vercel Cron, once a day (vercel.json): stores GitHub's running download totals
// so /admin/usage can show downloads per day. Vercel sends
// "Authorization: Bearer $CRON_SECRET"; anything else gets a 401.

export const dynamic = "force-dynamic";
export const maxDuration = 120;

export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`)
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const s = await currentTotals(0);
  await storeSnapshot(s);
  return NextResponse.json({ ok: true, day: s.day, skipped: s.skipped });
}
