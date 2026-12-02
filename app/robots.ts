import type { MetadataRoute } from "next";

const siteUrl = "https://nox.bmg-inc.web.id";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: ["/dashboard/", "/playground", "/login", "/signup", "/auth/", "/api/"] },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
