import type { MetadataRoute } from "next";
import { TOPICS } from "@/content/syllabus";
import { SITE } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const page = (path: string, priority: number, changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"] = "monthly") => ({ url: `${SITE.url}${path}`, lastModified: now, changeFrequency, priority });
  return [
    page("/", 1, "weekly"),
    page("/pricing", 0.9, "weekly"),
    page("/field", 0.8, "weekly"),
    ...TOPICS.map((t) => page(`/field/${t.id}`, 0.7)),
    page("/contact", 0.4),
    page("/terms", 0.3, "yearly"),
    page("/privacy", 0.3, "yearly"),
    page("/refund", 0.3, "yearly"),
  ];
}
