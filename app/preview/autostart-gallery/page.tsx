import type { Metadata } from "next";
import GalleryPage from "@/app/apps/gallery/page";
import { AutostartSupportedProvider } from "@/components/preview/AutostartSupported";

// Hidden tester page: /apps/gallery with the 3D tile starting by itself on a
// touch device that supports inline 3D. Delete once that is the default.
export const metadata: Metadata = { title: "Autostart preview", robots: { index: false, follow: false } };

export default function AutostartGalleryPreviewPage() {
  return (
    <AutostartSupportedProvider>
      <GalleryPage />
    </AutostartSupportedProvider>
  );
}
