import type { Metadata } from "next";
import BrowserPage from "@/app/browser/page";
import { AutostartSupportedProvider } from "@/components/preview/AutostartSupported";

// Hidden tester page: /browser with the hero starting by itself on a touch
// device that supports inline 3D. Delete once that is the default.
export const metadata: Metadata = { title: "Autostart preview", robots: { index: false, follow: false } };

export default function AutostartPreviewPage() {
  return (
    <AutostartSupportedProvider>
      <BrowserPage />
    </AutostartSupportedProvider>
  );
}
