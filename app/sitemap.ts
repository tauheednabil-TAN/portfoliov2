import type { MetadataRoute } from "next";
import { listPublishedPosts } from "@/lib/posts";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const posts = await listPublishedPosts();
  return [
    { url: base, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/simple`, changeFrequency: "monthly", priority: 0.9 },
    { url: `${base}/posts`, changeFrequency: "daily", priority: 0.8 },
    { url: `${base}/roadmap`, changeFrequency: "weekly", priority: 0.7 },
    ...posts.map((p) => ({
      url: `${base}/posts/${p.slug}`,
      lastModified: new Date(p.created_at),
      priority: 0.6,
    })),
  ];
}
