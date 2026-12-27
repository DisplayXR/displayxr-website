"use client";

import { createContext, useContext } from "react";

/**
 * True inside /preview/sdk: the hero and Dexi load the web SDK from the
 * "inline3d-next" alias (the version under test) instead of the site's pin.
 * Delete this file, the alias and the route once the site moves to it.
 */
const Inline3DNext = createContext(false);

export function Inline3DNextProvider({ children }: { children: React.ReactNode }) {
  return <Inline3DNext.Provider value>{children}</Inline3DNext.Provider>;
}

export function useInline3DNext() {
  return useContext(Inline3DNext);
}

/** The SDK core and splat entry, from the pin or from the version under test. */
export function loadSplatSdk(next: boolean) {
  return next
    ? Promise.all([import("inline3d-next"), import("inline3d-next/splat/playcanvas")])
    : Promise.all([import("@displayxr/inline3d"), import("@displayxr/inline3d/splat/playcanvas")]);
}

/** The SDK core and model entry, from the pin or from the version under test. */
export function loadModelSdk(next: boolean) {
  return next
    ? Promise.all([import("inline3d-next"), import("inline3d-next/model")])
    : Promise.all([import("@displayxr/inline3d"), import("@displayxr/inline3d/model")]);
}
