import { Metadata } from "next";
import { DexiNotFoundView } from "@/components/dexi/DexiNotFoundView";

// Tester preview (not linked, not indexed) of the 404 page, before it goes live.
// The /create band is at /preview/dexi/create: one Dexi per page, as on the real
// ones. Delete both once they are live.
export const metadata: Metadata = {
  title: "Dexi preview: 404",
  robots: { index: false, follow: false },
};

export default function DexiPreview() {
  return <DexiNotFoundView />;
}
