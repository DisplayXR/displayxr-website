"use client";

import { createContext, useContext } from "react";

/**
 * Hidden tester flag: on a touch device, start the 3D scene by itself when
 * the browser supports inline 3D (a DisplayXR Browser on a 3D display), as a
 * mouse device already does. Live pages keep the "Try 3D" chip until a
 * Lume Pad 2 look passes; then this becomes the default and the flag goes.
 */
const AutostartSupported = createContext(false);

export function AutostartSupportedProvider({ children }: { children: React.ReactNode }) {
  return <AutostartSupported.Provider value>{children}</AutostartSupported.Provider>;
}

export function useAutostartSupported() {
  return useContext(AutostartSupported);
}

/** True when inline 3D is supported here. Needs no tap and asks no permission. */
export async function inline3DSupported(): Promise<boolean> {
  try {
    const { sharedInline3D } = await import("@displayxr/inline3d");
    return (await sharedInline3D()).supported === true;
  } catch {
    return false;
  }
}
