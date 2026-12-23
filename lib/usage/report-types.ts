import type { Snapshot } from "./cells";
import type { UmamiUsage } from "./umami-usage";

export const RANGES = [7, 30, 90] as const;
export type Range = (typeof RANGES)[number];

/** The finished /admin/usage numbers (built in report.ts). */
export interface UsageReport {
  at: string; // when it was built (ISO)
  umami: Record<Range, UmamiUsage>;
  gh: Snapshot | null;
  ghError: string | null;
  snaps: Snapshot[]; // daily GitHub totals, oldest first (last 120 days)
}
