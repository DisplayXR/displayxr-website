"use client";

import { useEffect, useState } from "react";
import { countFor } from "@/lib/social/count";
import { LIMITS, type Channel } from "@/lib/social/types";

export function CaptionField({
  channel,
  name,
  defaultValue,
  kind,
  readOnly,
  rows = 5,
}: {
  channel: Channel;
  name: string;
  defaultValue: string;
  kind: "text" | "title";
  readOnly?: boolean;
  rows?: number;
}) {
  const [v, setV] = useState(defaultValue);
  const limit = kind === "title" ? LIMITS[channel].title ?? 300 : LIMITS[channel].text;
  const n = kind === "title" ? [...v].length : countFor(channel, v);
  const over = n > limit;
  const id = `${name}-field`;
  return (
    <div>
      <label htmlFor={id} className="sr-only">{kind === "title" ? "Title" : "Text"}</label>
      {kind === "title" ? (
        <input
          id={id}
          name={name}
          value={v}
          onChange={(e) => setV(e.target.value)}
          readOnly={readOnly}
          className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-text-primary"
        />
      ) : (
        <textarea
          id={id}
          name={name}
          value={v}
          rows={rows}
          onChange={(e) => setV(e.target.value)}
          readOnly={readOnly}
          className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm leading-relaxed text-text-primary"
        />
      )}
      <div className={`mt-1 text-right text-xs tabular-nums ${over ? "text-red-400" : "text-text-secondary"}`}>
        {n} / {limit}
        {channel === "x" && kind === "text" ? " (links count as 23)" : ""}
      </div>
    </div>
  );
}

export function CopyButton({ text }: { text: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        await navigator.clipboard.writeText(text);
        setDone(true);
        setTimeout(() => setDone(false), 1500);
      }}
      className="rounded-md border border-border px-3 py-1.5 text-sm text-text-primary hover:bg-surface-hover"
    >
      {done ? "Copied" : "Copy text"}
    </button>
  );
}

// Warns before unsaved edits in the post form are lost. Every button of that
// form saves its fields (see actions.ts), so submitting it is safe; leaving the
// page, following a link or submitting one of the page's other small forms
// (Mark posted, Remove from Bluesky) is not. In-app links and server-action
// forms never fire beforeunload, so both are caught here in the capture phase.
// The browser's Back/Forward inside the app fires neither beforeunload nor a
// click, and popstate cannot be cancelled. So the first edit pushes one guard
// entry (same URL, Next's own state kept): Back then lands on the real entry
// for this page, the confirm runs there, and "stay" pushes the guard again.
export function UnsavedEditsGuard({ formId }: { formId: string }) {
  useEffect(() => {
    const form = document.getElementById(formId) as HTMLFormElement | null;
    if (!form) return;
    let dirty = false;
    const ask = () => window.confirm("You have unsaved edits to this post. Leave without saving them?");
    const GUARD = "__dxrUnsavedGuard";
    const onInput = () => {
      if (!dirty && !history.state?.[GUARD]) history.pushState({ ...history.state, [GUARD]: true }, "", location.href);
      dirty = true;
    };
    const onPopState = () => {
      if (!dirty || history.state?.[GUARD]) return;
      if (ask()) { dirty = false; history.back(); }
      else history.pushState({ ...history.state, [GUARD]: true }, "", location.href);
    };
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (!dirty) return;
      e.preventDefault();
      e.returnValue = "";
    };
    const onSubmit = (e: SubmitEvent) => {
      if (!dirty) return;
      if (e.target === form) { dirty = false; return; }
      if (!ask()) { e.preventDefault(); e.stopImmediatePropagation(); }
      else dirty = false;
    };
    const onClick = (e: MouseEvent) => {
      if (!dirty || e.defaultPrevented) return;
      // A modified or non-primary click opens a new tab or window and this page
      // stays: no warning, and the edits stay marked unsaved.
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.target === "_blank" || a.href.startsWith("javascript:")) return;
      if (!ask()) { e.preventDefault(); e.stopImmediatePropagation(); }
      else dirty = false;
    };
    form.addEventListener("input", onInput);
    window.addEventListener("beforeunload", onBeforeUnload);
    window.addEventListener("popstate", onPopState);
    document.addEventListener("submit", onSubmit, true);
    document.addEventListener("click", onClick, true);
    return () => {
      form.removeEventListener("input", onInput);
      window.removeEventListener("beforeunload", onBeforeUnload);
      window.removeEventListener("popstate", onPopState);
      document.removeEventListener("submit", onSubmit, true);
      document.removeEventListener("click", onClick, true);
    };
  }, [formId]);
  return null;
}
