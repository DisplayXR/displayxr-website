import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://displayxr.org";

  const routes = [
    "",
    "/about",
    "/developers",
    "/browser",
    "/create",
    "/play",
    "/play/dolphin",
    "/apps",
    "/apps/chat",
    "/apps/gallery",
    "/apps/media-player-pro",
    "/developers/native",
    "/architecture",
    "/extensions",
    "/developers/components",
    "/demos",
    "/download",
    "/platform-support",
    "/contribute",
    "/roadmap",
    "/governance",
    "/charter",
    "/faq",
    "/privacy",
    "/terms",
    "/news",
    "/logos",
  ];

  return routes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: route === "" ? 1 : 0.8,
  }));
}
