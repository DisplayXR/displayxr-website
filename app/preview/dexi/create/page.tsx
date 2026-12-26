import { Metadata } from "next";
import { DexiCreateBand } from "@/components/dexi/DexiCreateBand";

// Tester preview (not linked, not indexed) of the /create band. See ../page.tsx.
export const metadata: Metadata = {
  title: "Dexi preview: create",
  robots: { index: false, follow: false },
};

export default function DexiCreatePreview() {
  return (
    <div className="pt-16">
      <DexiCreateBand />
    </div>
  );
}
