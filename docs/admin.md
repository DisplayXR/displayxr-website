# Admin dashboard (`/admin`)

A GitHub-login-gated dashboard combining **site analytics** (Umami Cloud) and a
**live DisplayXR org GitHub dashboard** (releases, commits, open PRs, forks/stars).

It is **authored application code with live data** — deliberately *outside* the
`lib/data/generated/*` sync pipeline (which is static marketing JSON). Nothing
here is touched by `scripts/sync-org.mjs`.

## How access works

Anyone can authenticate with GitHub, but only **allowlisted GitHub usernames**
ever get a session. There are two lists and two roles:

| Role | Env var | Can |
|------|---------|-----|
| **admin** | `ADMIN_LOGINS` | Everything: the dashboard, the social board, and every action on it. |
| **reviewer** | `REVIEWER_LOGINS` | Sign in, see `/admin` and `/admin/social`, open posts, edit captions and the publish time (`saveEdits`) and ask for changes (`requestChanges`), on posts no admin has approved yet. |

Admin-only, refused to reviewers on the server: `approveAndSchedule`,
`markPosted`, `retryBluesky`, `removeFromBluesky` and `dropPost`, i.e. everything that
schedules, publishes or removes a post. A login on both lists is an admin.
The role helpers are `roleOf()`, `isAllowed()` (admin or reviewer: the
session gate) and `isAdmin()` in `lib/auth.ts`, on top of the pure
`lib/roles.ts`.

The allowlists are checked in these places:

- the `signIn` callback (`lib/auth.ts`), at sign-in;
- the `jwt` callback (`lib/auth.ts`), which Auth.js runs on **every** session
  read (middleware, `auth()` in a page or server action), not only at sign-in.
  For a login on neither list it returns `null`, so Auth.js clears the
  session cookie and reports no session. This is what makes removing a login
  from `ADMIN_LOGINS` or `REVIEWER_LOGINS` take effect on that user's next
  request: the session JWT is re-signed with a fresh expiry on each request,
  so it would otherwise stay valid indefinitely. It also recomputes the role
  (`token.role`, `session.user.role`) on each request, so moving a login from
  one list to the other takes effect on the next request too;
- `middleware.ts`, which guards `/admin/*` and sends a request with no session,
  or with a login on neither list, to `/admin/signin` (the only public
  route). It checks the allowlist itself because Auth.js ignores the
  `authorized` callback's result when middleware passes its own handler to
  `auth()`, as this one does. Each `/admin` page repeats the check before
  rendering;
- every server action in `app/admin/social/actions.ts`: reviewer-allowed ones
  call `requireLogin()`, admin-only ones `requireAdmin()`, which refuses a
  reviewer before any work starts. Both read the env lists, not the token's
  role. The UI also hides the admin-only buttons from reviewers and says that
  an admin (David or Nichole) approves and publishes, but the server check is what enforces it.

The other write routes under `/api/social` are not session routes at all:
`packages` and `media-token` take the planner's `SOCIAL_PLANNER_TOKEN`, and
`cron` takes `CRON_SECRET`. A reviewer's (or admin's) login grants neither.

This is why the dashboard costs nothing per user: admins log into *our* site,
not a paid Vercel team seat.

## Files

| File | Role |
|------|------|
| `lib/auth.ts` | Auth.js v5 config + GitHub provider + allowlist callbacks + `roleOf` / `isAllowed` / `isAdmin` |
| `lib/roles.ts` | Pure role helpers (`parseLogins`, `roleFor`), no Auth.js imports |
| `app/api/auth/[...nextauth]/route.ts` | Auth.js route handlers |
| `middleware.ts` | Guards `/admin/*` (session + allowlist) |
| `app/admin/signin/page.tsx` | Public sign-in page |
| `app/admin/page.tsx` | The dashboard (server component, 5-min ISR) |
| `lib/github.ts` | Org GraphQL query (releases/PRs/forks/commits) |
| `lib/umami.ts` | Umami Cloud Stats API |
| `app/layout.tsx` | Loads the Umami tracking script (when configured) |
| `types/next-auth.d.ts` | Session/JWT type augmentation |

## Environment variables

Set these in Vercel (Project → Settings → Environment Variables) and in a local
`.env.local` for dev.

| Var | What |
|-----|------|
| `AUTH_SECRET` | Random secret. Generate with `npx auth secret`. |
| `AUTH_GITHUB_ID` | GitHub OAuth App client ID. |
| `AUTH_GITHUB_SECRET` | GitHub OAuth App client secret. |
| `ADMIN_LOGINS` | Comma-separated GitHub usernames with full rights, e.g. `dfattal,someone`. Removing a name revokes that user's access on their next request (after the deployment picks up the new value). |
| `REVIEWER_LOGINS` | Comma-separated GitHub usernames with the reviewer role (same parsing: trimmed, case-insensitive). Optional; empty means no reviewers. Removing a name revokes access the same way. |
| `GITHUB_DASHBOARD_TOKEN` | Read-only fine-grained PAT (org repos: Contents/Metadata/Pull requests read). Falls back to `GITHUB_TOKEN` locally. |
| `UMAMI_API_KEY` | Umami Cloud API key (Settings → API keys). |
| `UMAMI_WEBSITE_ID` | Umami website id — used server-side for the Stats API. |
| `NEXT_PUBLIC_UMAMI_WEBSITE_ID` | Same website id — used client-side to load the tracking script. |

`AUTH_URL` is auto-detected on Vercel. For local dev it defaults to
`http://localhost:3000`.

## One-time setup

### 1. GitHub OAuth App
GitHub → Settings → Developer settings → **OAuth Apps** → New.
- Homepage URL: `https://displayxr.org`
- Authorization callback URL: `https://displayxr.org/api/auth/callback/github`
- Add a second OAuth App (or callback) for local dev:
  `http://localhost:3000/api/auth/callback/github`

Copy the client ID/secret into `AUTH_GITHUB_ID` / `AUTH_GITHUB_SECRET`.

### 2. GitHub data token
Create a **fine-grained PAT** scoped to the DisplayXR org with read-only access to
Contents, Metadata, and Pull requests → `GITHUB_DASHBOARD_TOKEN`. (Used only for
the dashboard's GraphQL query; never written anywhere.)

### 3. Umami Cloud
- Create an account at https://cloud.umami.is, add the `displayxr.org` website.
- Copy the **Website ID** → `UMAMI_WEBSITE_ID` + `NEXT_PUBLIC_UMAMI_WEBSITE_ID`.
- Create an **API key** (Settings → API) → `UMAMI_API_KEY`.

Until Umami/GitHub env vars are set, each section renders a graceful
"unavailable / not configured" note instead of erroring.

## Notes

- `/admin` is `noindex` (layout metadata) and disallowed in `robots.ts`.
- Data refreshes on a 5-minute ISR window; both upstreams are cached server-side.
- The marketing `Navbar`/`Footer` still wrap `/admin` (they live in the root
  layout). Acceptable for v1; can be split later with a route group if desired.
