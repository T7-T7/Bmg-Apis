import type { MetadataRoute } from "next";

const siteUrl = "https://nox.bmg-inc.web.id";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["/", "/models", "/docs", "/status", "/upgrade", "/support", "/faq", "/privacy", "/terms"];
  return paths.map((path) => ({
    url: `${siteUrl}${path}`,
    changeFrequency: path === "/" ? "daily" : "weekly",
    priority: path === "/" ? 1 : path === "/docs" || path === "/models" ? 0.8 : 0.5,
  }));
}
