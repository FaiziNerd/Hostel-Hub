import type { MetadataRoute } from "next";
import { serverApi } from "@/lib/server-api";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/discover`, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE_URL}/cities`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE_URL}/owner`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${SITE_URL}/privacy`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${SITE_URL}/terms`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${SITE_URL}/report`, changeFrequency: "yearly", priority: 0.3 },
  ];

  let cityRoutes: MetadataRoute.Sitemap = [];
  try {
    const cities = await serverApi.cities({ includePlanned: true });
    cityRoutes = cities.map((c) => ({
      url: `${SITE_URL}/cities/${c.slug}`,
      changeFrequency: "weekly" as const,
      priority: c.launchStatus === "planned" ? 0.4 : 0.85,
    }));
  } catch {
    cityRoutes = ["islamabad", "rawalpindi", "lahore", "karachi"].map((slug) => ({
      url: `${SITE_URL}/cities/${slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.85,
    }));
  }

  return [...staticRoutes, ...cityRoutes];
}
