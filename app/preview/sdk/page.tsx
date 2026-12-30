import type { Metadata } from "next";
import BrowserPage from "@/app/browser/page";
import { Inline3DNextProvider } from "@/components/sdk-preview/Inline3DNext";

// Hidden tester page: the whole /browser page (hero, text, scrolling) on the
// web SDK version under test (the "inline3d-next" alias, with autoQuality on
// the hero), next to the live /browser on the pinned one. Delete once the site
// moves to that version.
export const metadata: Metadata = {
  title: "SDK preview",
  robots: { index: false, follow: false },
};

export default function SdkPreviewPage() {
  return (
    <Inline3DNextProvider>
      <BrowserPage />
    </Inline3DNextProvider>
  );
}
