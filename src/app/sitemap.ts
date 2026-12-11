import type { MetadataRoute } from "next";

import { getPublicSiteData } from "@/lib/public-data";
import { siteUrl } from "@/lib/site-url";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { settings } = await getPublicSiteData();
  return [{ url: `${siteUrl()}/`, lastModified: settings?.updatedAt, changeFrequency: "weekly", priority: 1 }];
}
