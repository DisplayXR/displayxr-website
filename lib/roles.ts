// Pure role helpers for the /admin gate, kept free of Auth.js imports so they
// can be unit-checked on their own. lib/auth.ts feeds them the env lists.

export type Role = "admin" | "reviewer";

// "dfattal, Someone ,," -> ["dfattal", "someone"]. Same parsing for both lists.
export function parseLogins(value?: string | null): string[] {
  return (value ?? "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
}

// A login on both lists is an admin. Unknown or empty login: no role, no access.
export function roleFor(
  login: string | null | undefined,
  admins: readonly string[],
  reviewers: readonly string[],
): Role | null {
  if (!login) return null;
  const l = login.toLowerCase();
  if (admins.includes(l)) return "admin";
  if (reviewers.includes(l)) return "reviewer";
  return null;
}

// Who approves posts, for text shown to people. Rights come only from the
// ADMIN_LOGINS variable: change this line when that list changes.
export const APPROVERS = "an admin (David or Nichole)";
export const APPROVERS_START = "An admin (David or Nichole)";
