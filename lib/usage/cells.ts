import type { UsageComponent, UsagePlatform } from "./classify";

// Types and helpers shared by the server code and the /admin/usage view.

export type Cells = Partial<
  Record<UsageComponent, Partial<Record<UsagePlatform, number>>>
>;

export interface Snapshot {
  day: string; // YYYY-MM-DD (UTC)
  at: string; // ISO time taken
  cells: Cells;
  skipped: number; // downloads of files left out (checksums, SDK artifacts, ...)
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
