import { Metadata } from "next";
import { DexiNotFoundView } from "@/components/dexi/DexiNotFoundView";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false },
};

export default function NotFound() {
  return <DexiNotFoundView />;
}
