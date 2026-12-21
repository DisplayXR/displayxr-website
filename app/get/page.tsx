import { Metadata } from "next";
import { Suspense } from "react";
import { PageLayout } from "@/components/layout/PageLayout";
import { GetLanding, GetLandingFromQuery } from "@/components/get/GetLanding";
import { downloads } from "@/lib/data/generated";

// Landing page for the web SDK's opt-in "View in 3D" chip (web-sdk, David
// 2026-12-20). The chip links here as /get?from=<encoded page URL>. Keep it
// short: what 3D needs, the right install for this OS, a way back.
export const metadata: Metadata = {
  title: "View this page in 3D",
  description:
    "3D web pages need a spatial display and the DisplayXR Browser. On any other screen they work in 2D.",
};

export default function GetPage() {
  return (
    <PageLayout
      title="View this page in 3D"
      description="This page can show in 3D on a spatial display (a 3D display). It needs the free DisplayXR Browser. On an ordinary screen the page still works, in 2D."
    >
      {/* useSearchParams needs a Suspense boundary; the fallback is the same view without "Back to". */}
      <Suspense fallback={<GetLanding data={downloads} />}>
        <GetLandingFromQuery data={downloads} />
      </Suspense>
    </PageLayout>
  );
}
