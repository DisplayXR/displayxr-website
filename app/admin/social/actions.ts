"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { auth, isAdmin, isAllowed } from "@/lib/auth";
import { APPROVERS } from "@/lib/roles";
import { bufferChannels, bufferConfigured, createScheduledPost } from "@/lib/social/buffer";
import { blueskyConfigured, graphemes } from "@/lib/social/bluesky";
import { removeBluesky } from "@/lib/social/direct";
import { canRetryBluesky } from "@/lib/social/retry";
import { getPackage, savePackage, seedMode } from "@/lib/social/store";
import { lf, lfChannels } from "@/lib/social/text";
import { pacificLocalToIso } from "@/lib/social/time";
import { DIRECT, type Channel, type HistoryEntry, type Package } from "@/lib/social/types";

// Every action re-checks the allowlist itself: middleware guards the pages, but
// a server action is a POST that can be called directly. Roles come from the
// env lists on every call (isAllowed / isAdmin), not from the session token.
//
// Reviewer-allowed: saveEdits, requestChanges (and only on posts no admin has
// approved yet). Admin-only: approveAndSchedule, dropPost, markPosted,
// retryBluesky, removeFromBluesky, i.e. everything that schedules, publishes or removes.
async function requireLogin(): Promise<{ login: string; admin: boolean }> {
  const session = await auth();
  const login = session?.user?.login;
  if (!isAllowed(login)) redirect("/admin/signin");
  return { login: login as string, admin: isAdmin(login) };
}

const ADMIN_ONLY = `Only ${APPROVERS} can schedule, publish, drop or remove a post.`;

// Refuses reviewers (and anyone else) before any admin-only work starts.
async function requireAdmin(id: string): Promise<string> {
  const { login, admin } = await requireLogin();
  if (!admin) {
    if (id) back(id, "err", ADMIN_ONLY);
    redirect("/admin/social?err=" + encodeURIComponent(ADMIN_ONLY));
  }
  return login;
}

function back(id: string, kind: "msg" | "err", text: string): never {
  revalidatePath("/admin/social");
  revalidatePath(`/admin/social/${id}`);
  redirect(`/admin/social/${id}?${kind}=${encodeURIComponent(text)}`);
}

const EDITABLE = new Set(["drafted", "needs_review", "changes_requested", "approved"]);

// Fold the form's caption and time fields into the package; returns the diff.
function applyEdits(p: Package, form: FormData): { next: Package; diff: NonNullable<HistoryEntry["diff"]> } {
  const diff: NonNullable<HistoryEntry["diff"]> = [];
  const channels = lfChannels(p.channels);
  for (const ch of Object.keys(channels) as Channel[]) {
    const c = channels[ch]!;
    const rawText = form.get(`text__${ch}`);
    const text = typeof rawText === "string" ? lf(rawText) : undefined;
    if (text !== undefined && text !== c.text) {
      diff.push({ channel: ch, field: "text", from: c.text, to: text });
      c.text = text;
    }
    const rawTitle = form.get(`title__${ch}`);
    const title = typeof rawTitle === "string" ? lf(rawTitle) : undefined;
    if (title !== undefined && c.title !== undefined && title !== c.title) {
      diff.push({ channel: ch, field: "title", from: c.title, to: title });
      c.title = title;
    }
  }
  let publish_at = p.publish_at;
  const local = form.get("publish_local");
  if (typeof local === "string" && local) {
    const iso = pacificLocalToIso(local);
    if (iso && iso !== p.publish_at) {
      diff.push({ channel: "all", field: "publish_at", from: p.publish_at, to: iso });
      publish_at = iso;
    }
  }
  return { next: { ...p, channels, publish_at }, diff };
}

// Loads the post after the role check. "admin" refuses reviewers; "reviewer"
// lets either role through and tells the caller which one it is.
async function load(form: FormData, need: "admin" | "reviewer"): Promise<{ login: string; admin: boolean; p: Package }> {
  const id = String(form.get("id") ?? "");
  const { login, admin } = need === "admin" ? { login: await requireAdmin(id), admin: true } : await requireLogin();
  const p = await getPackage(id);
  if (!p) redirect("/admin/social?err=" + encodeURIComponent("Post not found"));
  return { login, admin, p };
}

// Once an admin has approved a post, a reviewer can't edit it or send it back:
// either would quietly undo that approval.
function reviewerGuard(p: Package, admin: boolean) {
  if (!admin && p.status === "approved") back(p.id, "err", `This post is approved; only ${APPROVERS} can change it now`);
}

// Every button on the post page submits the whole form, so every action keeps
// the caption, title and time edits in it: none may drop them silently. This
// saves them (as an "edited" history entry with the diff) when an action stops
// early with an error, and says so in the message.
async function keepEditsThenFail(
  p: Package,
  next: Package,
  diff: NonNullable<HistoryEntry["diff"]>,
  login: string,
  message: string,
): Promise<never> {
  if (diff.length > 0) {
    await savePackage(next, { at: new Date().toISOString(), by: login, action: "edited", diff });
    back(p.id, "err", `${message}. Your edits were saved.`);
  }
  back(p.id, "err", message);
}

export async function saveEdits(form: FormData) {
  const { login, admin, p } = await load(form, "reviewer");
  if (!EDITABLE.has(p.status)) back(p.id, "err", `A ${p.status} post can't be edited here`);
  reviewerGuard(p, admin);
  const { next, diff } = applyEdits(p, form);
  if (diff.length === 0) back(p.id, "msg", "No changes");
  await savePackage(next, { at: new Date().toISOString(), by: login, action: "edited", diff });
  back(p.id, "msg", "Saved");
}

// One click = an admin's go for this one post (D3). Never called in bulk, never
// automatically: only from the Approve button on a single post's page.
export async function approveAndSchedule(form: FormData) {
  const { login, p } = await load(form, "admin");
  if (!["needs_review", "changes_requested", "approved"].includes(p.status))
    back(p.id, "err", `A ${p.status} post can't be approved`);
  if (p.checks?.some((c) => c.result === "fail")) back(p.id, "err", "A check failed; fix it in the planner first");

  const { next: edited, diff } = applyEdits(p, form);
  const fail = (message: string) => keepEditsThenFail(p, edited, diff, login, message);
  if (Date.parse(edited.publish_at) < Date.now() + 5 * 60_000)
    await fail("The publish time must be at least 5 minutes from now");

  const yt = edited.channels.youtube_shorts;
  if (yt?.mode === "buffer") {
    const t = (yt.title ?? "").trim();
    if (!t) await fail("YouTube Shorts needs a title before it can be scheduled");
    if ([...t].length > 100) await fail("The YouTube Shorts title is over 100 characters");
    const m = yt.media ? edited.media[yt.media] : undefined;
    if (!m) return await fail("YouTube Shorts needs a vertical video");
    if (m.aspect !== "9:16")
      await fail(`YouTube Shorts takes only vertical (9:16) video; "${yt.media}" is ${m.aspect ?? "not marked with an aspect"}`);
  }

  // Scheduled channels split two ways: Bluesky is posted by the site's cron
  // (it is not in Buffer); the rest go to Buffer now.
  const scheduledChans = (Object.entries(edited.channels) as [Channel, NonNullable<Package["channels"][Channel]>][])
    .filter(([, c]) => c.mode === "buffer");
  const bufferTargets = scheduledChans.filter(([ch]) => !DIRECT.includes(ch));
  const directTargets = scheduledChans.filter(([ch]) => DIRECT.includes(ch));

  const bsky = edited.channels.bluesky;
  if (bsky?.mode === "buffer") {
    if (!blueskyConfigured()) await fail("Bluesky is not connected (BLUESKY_HANDLE / BLUESKY_APP_PASSWORD)");
    // Without the cron secret the cron gets a 401 and the post would wait forever.
    if (!process.env.CRON_SECRET) await fail("The posting job is not set up (CRON_SECRET), so Bluesky can't be scheduled");
    for (const t of [bsky.text, ...(bsky.reply_texts ?? [])])
      if (graphemes(t) > 300) await fail("A Bluesky post is over 300 characters");
  }

  const now = new Date().toISOString();
  if (seedMode()) {
    await savePackage(
      { ...edited, status: "scheduled" },
      { at: now, by: login, action: "approved and scheduled (seed mode: nothing sent to Buffer)", diff: diff.length ? diff : undefined },
    );
    back(p.id, "msg", "Seed mode: marked scheduled, nothing sent");
  }
  if (bufferTargets.length > 0 && !bufferConfigured()) await fail("Buffer is not connected");

  const post_ids = { ...edited.buffer.post_ids };
  const errors: Partial<Record<Channel, string>> = {};
  if (bufferTargets.length > 0) {
    let map: Partial<Record<Channel, string>> = {};
    try {
      map = await bufferChannels();
    } catch (e) {
      await fail((e as Error).message);
    }
    for (const [ch, c] of bufferTargets) {
      if (post_ids[ch]) continue; // already scheduled on an earlier attempt
      const channelId = map[ch];
      if (!channelId) { errors[ch] = "No connected Buffer channel for this network"; continue; }
      const m = c.media ? edited.media[c.media] : undefined;
      try {
        post_ids[ch] = await createScheduledPost({
          channelId,
          text: c.text,
          dueAt: edited.publish_at,
          videoUrl: m?.url,
          youtube: ch === "youtube_shorts" ? { title: (c.title ?? "").trim() } : undefined,
          xReplies: ch === "x" ? c.reply_texts?.filter((t) => t.trim()) : undefined,
        });
      } catch (e) {
        errors[ch] = (e as Error).message;
      }
    }
  }
  const direct = { ...(edited.direct ?? {}) };
  for (const [ch] of directTargets) {
    if (!direct[ch] || (direct[ch]!.state === "error" && !edited.posted[ch])) direct[ch] = { state: "pending" };
  }
  const failed = Object.keys(errors).length;
  const next: Package = {
    ...edited,
    status: failed ? "approved" : "scheduled",
    buffer: { post_ids, errors },
    direct,
  };
  await savePackage(next, {
    at: now,
    by: login,
    action: failed
      ? `approved; Buffer failed for ${Object.keys(errors).join(", ")}`
      : `approved and scheduled${bufferTargets.length ? " in Buffer" : ""}${directTargets.length ? `${bufferTargets.length ? "; " : " "}${directTargets.map(([c]) => c).join(", ")} posted by the site at that time` : ""}`,
    diff: diff.length ? diff : undefined,
  });
  back(p.id, failed ? "err" : "msg", failed ? `Scheduled ${Object.keys(post_ids).length}, failed ${failed}: see the channels` : "Scheduled");
}

export async function requestChanges(form: FormData) {
  const { login, admin, p } = await load(form, "reviewer");
  if (!EDITABLE.has(p.status)) back(p.id, "err", `A ${p.status} post can't be sent back`);
  reviewerGuard(p, admin);
  // Edits made before clicking this are saved with it (in the same history entry).
  const { next, diff } = applyEdits(p, form);
  const note = String(form.get("note") ?? "").trim();
  if (!note) await keepEditsThenFail(p, next, diff, login, "Write what should change");
  await savePackage(
    { ...next, status: "changes_requested" },
    { at: new Date().toISOString(), by: login, action: diff.length ? "edited and changes requested" : "changes requested", note, diff: diff.length ? diff : undefined },
  );
  back(p.id, "msg", diff.length ? "Edits saved and sent back to the planner" : "Sent back to the planner");
}

export async function dropPost(form: FormData) {
  const { login, p } = await load(form, "admin");
  if (p.status === "scheduled") back(p.id, "err", "It is scheduled in Buffer: delete it there first, then drop it here");
  if (p.status === "posted") back(p.id, "err", "It is already posted");
  // Keep any edits made before dropping, so the history shows the last text.
  const { next, diff } = EDITABLE.has(p.status) ? applyEdits(p, form) : { next: p, diff: [] };
  await savePackage(
    { ...next, status: "dropped" },
    { at: new Date().toISOString(), by: login, action: diff.length ? "edited and dropped" : "dropped", note: String(form.get("note") ?? "") || undefined, diff: diff.length ? diff : undefined },
  );
  back(p.id, "msg", "Dropped");
}

export async function markPosted(form: FormData) {
  const { login, p } = await load(form, "admin");
  const ch = String(form.get("channel") ?? "") as Channel;
  const c = p.channels[ch];
  if (!c || c.mode !== "manual") back(p.id, "err", "Only by-hand channels are marked here");
  if (p.status !== "approved" && p.status !== "scheduled" && p.status !== "posted")
    back(p.id, "err", "Approve the post first");
  const url = String(form.get("url") ?? "").trim();
  if (url && !/^https:\/\//.test(url)) back(p.id, "err", "The link must start with https://");
  const posted = { ...p.posted, [ch]: { at: new Date().toISOString(), url: url || undefined, by: login } };
  const allOut = (Object.keys(p.channels) as Channel[]).every((k) => posted[k]);
  await savePackage(
    { ...p, posted, status: allOut ? "posted" : p.status },
    { at: new Date().toISOString(), by: login, action: `marked posted on ${ch}`, note: url || undefined },
  );
  back(p.id, "msg", `Marked posted on ${ch}`);
}

// Put a Bluesky post that failed before anything was posted back in the cron's
// queue. Only Bluesky's state changes: no caption, time or Buffer channel.
export async function retryBluesky(form: FormData) {
  const { login, p } = await load(form, "admin");
  if (!canRetryBluesky(p)) back(p.id, "err", "Bluesky can't be retried for this post: it is not in error, or a post may already exist");
  const errors = { ...(p.buffer.errors ?? {}) };
  delete errors.bluesky;
  await savePackage(
    { ...p, direct: { ...(p.direct ?? {}), bluesky: { state: "pending" } }, buffer: { ...p.buffer, errors } },
    { at: new Date().toISOString(), by: login, action: "retry Bluesky" },
  );
  back(p.id, "msg", "Bluesky will be tried again within about 5 minutes");
}

export async function removeFromBluesky(form: FormData) {
  const { login, p } = await load(form, "admin");
  if (p.direct?.bluesky?.state !== "posted") back(p.id, "err", "Nothing posted on Bluesky to remove");
  try {
    await removeBluesky(p, login);
  } catch (e) {
    back(p.id, "err", `Bluesky: ${(e as Error).message}`);
  }
  back(p.id, "msg", "Removed from Bluesky");
}
