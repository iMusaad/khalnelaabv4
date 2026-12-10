import type { MetadataRoute } from "next";
import { SITE } from "@/data/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/api/",
        "/match",
        "/play",
        "/unlock",
        "/buy/",
        "/club/",
        "/country/",
        "/person/",
        "/stream/",
      ],
    },
    sitemap: `${SITE.url}/sitemap.xml`,
  };
}
