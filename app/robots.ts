import type { MetadataRoute } from "next";

const siteUrl = "https://nox.bmg-inc.web.id";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // Robots rules are crawl guidance, not access control. Protected
        // routes remain enforced by the application proxy and server checks.
        disallow: ["/dashboard", "/playground", "/login", "/signup", "/auth/", "/api/"],
      },
    ],
    sitemap: new URL("/sitemap.xml", siteUrl).toString(),
    host: siteUrl,
  };
}
