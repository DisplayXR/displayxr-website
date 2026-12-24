import { Metadata } from "next";
import { DexiCreateBand } from "@/components/dexi/DexiCreateBand";
import { DexiNotFoundView } from "@/components/dexi/DexiNotFoundView";

// Tester preview (not linked, not indexed): the 404 page and the /create band
// with Dexi, before they go live. Delete once both are live.
export const metadata: Metadata = {
  title: "Dexi preview",
  robots: { index: false, follow: false },
};

export default function DexiPreview() {
  return (
    <div>
      <DexiNotFoundView />
      <DexiCreateBand />
    </div>
  );
}
