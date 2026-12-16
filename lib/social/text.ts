import type { Channel, ChannelPost } from "./types";

// Browsers submit textarea text with \r\n line breaks, and the networks keep
// the \r (LinkedIn has shown extra blank lines). Captions are stored, compared
// and sent with \n only; nothing else in the text changes.
export function lf(s: string): string {
  return s.replace(/\r\n?/g, "\n");
}

const lfAny = <T>(v: T): T => (typeof v === "string" ? (lf(v) as T) : v);

// A copy of the channels with every caption, title and reply cleaned. Uploads
// are not checked for title and reply_texts, so other types pass through.
export function lfChannels(channels: Partial<Record<Channel, ChannelPost>>): Partial<Record<Channel, ChannelPost>> {
  const out = structuredClone(channels);
  for (const c of Object.values(out)) {
    c.text = lfAny(c.text);
    if (c.title !== undefined) c.title = lfAny(c.title);
    if (Array.isArray(c.reply_texts)) c.reply_texts = c.reply_texts.map(lfAny);
  }
  return out;
}
