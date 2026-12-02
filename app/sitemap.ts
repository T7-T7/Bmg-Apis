import type { MetadataRoute } from "next";

const siteUrl = "https://nox.bmg-inc.web.id";

// Keep this list limited to routes that currently exist and are intended
// to be discoverable by search engines. Authentication and private app
// routes are deliberately excluded.
const publicPaths = [
  "/",
  "/models",
  "/docs",
  "/reference",
  "/status",
  "/upgrade",
  "/support",
  "/cookies",
] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  return publicPaths.map((path) => ({
    url: new URL(path, siteUrl).toString(),
    changeFrequency: path === "/" ? "daily" : "weekly",
    priority: path === "/" ? 1 : path === "/docs" || path === "/reference" || path === "/models" ? 0.8 : 0.5,
  }));
}
