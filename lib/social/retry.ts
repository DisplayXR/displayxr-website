import type { Package } from "./types";

// When a failed Bluesky post may be tried again. Pure, so it can be tested
// without the store or the network.

// Wait before each automatic retry, in minutes: 7 retries over about 4 hours.
export const RETRY_WAIT_MIN = [5, 10, 20, 30, 60, 60, 60];

export const POSTING_ACTION = "posting to Bluesky";

// The time of the next automatic retry after `attempts` failures, or null once
// the limit is reached.
export function nextRetryAt(attempts: number, now: number): string | null {
  const min = RETRY_WAIT_MIN[attempts - 1];
  return min === undefined ? null : new Date(now + min * 60_000).toISOString();
}

// "posting" is saved, with this history entry, before the first createRecord.
// Without it, no post can exist. History is never trimmed, so this also holds
// for failures recorded before retries existed.
export function reachedPosting(p: Package): boolean {
  return p.history.some((h) => h.by === "bluesky" && h.action === POSTING_ACTION);
}

// May an admin restart Bluesky for this post by hand?
export function canRetryBluesky(p: Package): boolean {
  return (
    p.status === "scheduled" &&
    !!p.channels.bluesky &&
    p.direct?.bluesky?.state === "error" &&
    !p.posted.bluesky &&
    !reachedPosting(p)
  );
}
