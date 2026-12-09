import type { MetadataRoute } from "next";
import { VERIFIED } from "@/lib/admission-data";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://unishohay-ai.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date(VERIFIED);
  return [
    { url: `${SITE}/`, lastModified, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE}/chat`, lastModified, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE}/admission-guide`, lastModified, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE}/tools`, lastModified, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE}/cover-page`, lastModified, changeFrequency: "monthly", priority: 0.7 },
  ];
}
