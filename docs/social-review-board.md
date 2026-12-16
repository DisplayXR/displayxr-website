# Social review board (/admin/social)

The KB's social planner builds posts for the DisplayXR channels; this board is
where an admin (David or Nichole) reviews them and approves each one. Approval schedules that one post
in Buffer. Built 2026-11-22 from the marketing session's brief.

## Rules it enforces

- **One click, one post.** "Approve and schedule" on a single post's page is
  an admin's go for that post (D3). There is no bulk approve and no auto-approve.
  Every server action re-checks the login: approve, drop, mark posted and remove
  from Bluesky need `isAdmin()` (`ADMIN_LOGINS`); saving edits and asking for
  changes also accept a reviewer (`REVIEWER_LOGINS`), on posts not yet
  approved. See `docs/admin.md`.
- A failed check blocks approval. The publish time must be 5+ minutes away.
- `hat` must be `"dxr"`: Leia posts never come here (D2).
- The planner can upload only `drafted` or `needs_review` packages, and cannot
  overwrite a post once it is approved, scheduled or posted.
- Every action is appended to the package's `history` (who, when, what, and a
  diff for caption and time edits).
- Captions are stored, compared and sent with `\n` line breaks (`lib/social/text.ts`):
  browsers submit `\r\n`, which the networks keep. Paragraph spacing stays as typed.

## Environment

| Variable | Who sets it | Purpose |
|---|---|---|
| `BLOB_READ_WRITE_TOKEN` | Vercel (Blob store) | Storage for packages and media. Never given to the planner. |
| `BUFFER_API_KEY` | David, Sensitive | Buffer GraphQL API. Server only, never logged. Missing → "Buffer: not connected". |
| `SOCIAL_PLANNER_TOKEN` | David | 32+ random characters, shared with the planner. Upload only. |
| `BUFFER_CHANNELS` | optional | JSON `{ "x": "<channelId>", … }` if Buffer holds more than one account per network. |
| `SOCIAL_SEED` | preview only | `1` = three fake posts in memory; no storage, no Buffer. Ignored in production. |

## Planner API

All calls: `Authorization: Bearer $SOCIAL_PLANNER_TOKEN`.

1. **Media**: `POST /api/social/media-token` with `{"id":"<post id>","file":"v16x9.mp4"}`
   returns `{pathname, clientToken}` for that one path (mp4, mov, jpg, png; 512 MB; 30 min).
   Upload with `@vercel/blob`: `put(pathname, data, { access: "public", token: clientToken, multipart: true })`
   and keep the returned `url`. (Serverless request bodies are capped at about 4.5 MB,
   so media never goes through the site.)
2. **Package**: `POST /api/social/packages` with the post package JSON (schema 1,
   `lib/social/types.ts`). Each `media.<key>` needs `file` and the Blob `url`
   (and optionally `poster_url`). A 422 lists every problem.
3. **Status**: `GET /api/social/packages` returns id, status, publish time, Buffer ids
   and posted links for every package.

## Storage

Each write is a new object, `social/posts/<id>/state-<epoch ms>-<random>.json`; a
read takes the newest. That avoids reading a stale copy from the Blob CDN after an
edit, keeps every version as an audit trail, and keeps URLs unguessable.

## Buffer

`createPost` with `mode: customScheduled`, `schedulingType: automatic`, `dueAt` (UTC)
and the video as a public Blob URL. Channel ids are discovered from the account
(`account.organizations` → `channels`) by service. Status: `post { status externalLink }`.
When a scheduled post's time has passed, opening the board syncs it; `sent` on
every channel moves the package to `posted`.

**Checked against the live schema (2026-11-22, real key):** `needsApproval` is a
required Boolean and the board sends `false` (the board is the approval step). The
video asset carries the poster as `thumbnailUrl`. YouTube Shorts go out with
`metadata.youtube { title, privacy: public, madeForKids: false, categoryId: "28" }`;
Approve refuses an empty title, one over 100 characters, or media not marked
`aspect: "9:16"` (Buffer rejects landscape video for Shorts). X `reply_texts` go out as
`metadata.twitter.thread`, which lists the whole thread, first post included.

## Bluesky: posted by the site (not Buffer)

Bluesky is not in Buffer (the free plan holds three channels), so a `bluesky` channel
with `mode: "buffer"` is posted by the site itself:

- **Approve** checks that `BLUESKY_HANDLE` / `BLUESKY_APP_PASSWORD` are set and that
  every Bluesky text (main post and replies) is at most 300 graphemes, then sets
  `direct.bluesky = { state: "pending" }`.
- **Cron** `/api/social/cron` (vercel.json, every 5 minutes, `Authorization: Bearer
  $CRON_SECRET`) posts due items: createSession with the app password → video through
  video.bsky.app (service-auth token, `uploadVideo`, `getJobStatus`; a slow transcode
  carries over to the next run as `processing`) → `com.atproto.repo.createRecord`
  with link facets and an `app.bsky.embed.video` embed → `reply_texts` as a thread
  (`reply.root` / `reply.parent`). The bsky.app URL lands in `posted.bluesky` and the
  history. The cron also syncs Buffer's status for scheduled posts.
- **Retries:** a failure before `posting` (login, video fetch, upload, processing) left
  no post, so the cron tries again with a fresh upload: 7 retries over about 4 hours
  (`lib/social/retry.ts`), then `error`. `direct.bluesky` holds `attempts` and `retry_at`.
- **Retry Bluesky** (admin only) shows on a post in `error` that never reached
  `posting`. It only sets Bluesky back to `pending`; Buffer's channels are not touched.
- **Posted by hand:** before uploading, the site looks in the account for a post with the
  same text made since the day before the publish time. If there is one, it links that
  post and does not post again.
- **No double posts:** `state: "posting"` is saved before the first createRecord. A
  failure after that becomes `error` with "check Bluesky before retrying" and is never
  retried automatically. Errors show per channel (`buffer.errors.bluesky`).
- The page-load Buffer sync re-reads the newest package before saving, so it can't
  overwrite what the cron wrote.
- **Remove from Bluesky** (on a posted Bluesky channel) deletes the post and its
  replies (`deleteRecord`, replies newest first; their URIs are kept in
  `direct.bluesky.reply_uris`). The channel reads `removed`, leaves `posted`, and the
  cron never posts it again; a package that was fully posted becomes `dropped`.
