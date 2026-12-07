import NextAuth from "next-auth";
import GitHub from "next-auth/providers/github";
import { parseLogins, roleFor, type Role } from "@/lib/roles";

// GitHub-login admin gate. Access is governed purely by two allowlists of
// GitHub usernames (comma-separated) — anyone can authenticate with GitHub, but
// only allowlisted logins get a session. This is the whole reason the admin
// dashboard costs nothing per user: people log into *our* site, not into a
// paid Vercel team seat.
//
// - ADMIN_LOGINS: full rights, including everything that schedules, publishes
//   or removes social posts.
// - REVIEWER_LOGINS: can sign in, read /admin and /admin/social, edit captions
//   and ask for changes. Admin-only server actions refuse them (requireAdmin in
//   app/admin/social/actions.ts). A login on both lists is an admin.
//
// Auth.js v5 auto-reads AUTH_SECRET, AUTH_GITHUB_ID and AUTH_GITHUB_SECRET from
// the environment, so the GitHub() provider needs no explicit config.

const ADMIN_LOGINS = parseLogins(process.env.ADMIN_LOGINS);
const REVIEWER_LOGINS = parseLogins(process.env.REVIEWER_LOGINS);

export type { Role };

// The login's role from the current env lists, or null for no access.
export function roleOf(login?: string | null): Role | null {
  return roleFor(login, ADMIN_LOGINS, REVIEWER_LOGINS);
}

// May sign in and see /admin (admin or reviewer). The session gate.
export function isAllowed(login?: string | null): boolean {
  return roleOf(login) !== null;
}

// Full rights: schedule, publish, drop, remove. Server actions check this.
export function isAdmin(login?: string | null): boolean {
  return roleOf(login) === "admin";
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [GitHub],
  callbacks: {
    // Reject non-allowlisted users at sign-in: no session is ever issued.
    signIn({ profile }) {
      return isAllowed(profile?.login as string | undefined);
    },
    // Carry the GitHub login + avatar onto the token so the UI can show "who".
    //
    // This callback also runs on EVERY session read (middleware, auth() in a
    // page or server action), not only at sign-in, so it is where a login
    // removed from ADMIN_LOGINS / REVIEWER_LOGINS loses access: returning null
    // makes Auth.js clear the session cookie and report no session. Without it
    // the JWT, which is re-signed with a fresh expiry on each request, would
    // keep a removed user signed in indefinitely. The role is recomputed here
    // on every request too, so moving a login between the lists takes effect
    // on the next request. (Server actions still check isAdmin() against the
    // env themselves rather than trusting the token's role.)
    jwt({ token, profile }) {
      if (profile) {
        token.login = profile.login as string;
        token.avatarUrl = profile.avatar_url as string;
      }
      const role = roleOf(token.login as string | undefined);
      if (!role) return null;
      token.role = role;
      return token;
    },
    session({ session, token }) {
      session.user.login = token.login as string | undefined;
      session.user.avatarUrl = token.avatarUrl as string | undefined;
      session.user.role = token.role as Role | undefined;
      return session;
    },
    // Only consulted by the bare `export default auth` middleware form. When
    // middleware passes its own handler to auth() (as middleware.ts does), a
    // `false` here is ignored, so the jwt() check above and the explicit
    // check in middleware.ts are what enforce the allowlist.
    authorized({ auth }) {
      return isAllowed(auth?.user?.login);
    },
  },
  pages: {
    signIn: "/admin/signin",
  },
});
