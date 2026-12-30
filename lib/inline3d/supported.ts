/** True when inline 3D is supported here. Needs no tap and asks no permission. */
export async function inline3DSupported(): Promise<boolean> {
  try {
    const { sharedInline3D } = await import("@displayxr/inline3d");
    return (await sharedInline3D()).supported === true;
  } catch {
    return false;
  }
}
