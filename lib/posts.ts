import "server-only";
import { supabaseAdmin } from "@/lib/supabase/admin";

export type Post = {
  id: string;
  slug: string;
  title: string;
  body_md: string;
  image_urls: string[];
  tags: string[];
  published: boolean;
  created_at: string;
};

export function slugify(title: string): string {
  return (
    title
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 80) || "post"
  );
}

/** Published posts, newest first (empty when the DB isn't configured yet). */
export async function listPublishedPosts(tag?: string): Promise<Post[]> {
  try {
    let q = supabaseAdmin()
      .from("posts")
      .select("*")
      .eq("published", true)
      .order("created_at", { ascending: false });
    if (tag) q = q.contains("tags", [tag]);
    const { data, error } = await q;
    if (error) throw new Error(error.message);
    return (data ?? []) as Post[];
  } catch {
    return [];
  }
}

export async function getPublishedPost(slug: string): Promise<Post | null> {
  try {
    const { data } = await supabaseAdmin()
      .from("posts")
      .select("*")
      .eq("slug", slug)
      .eq("published", true)
      .maybeSingle();
    return (data as Post) ?? null;
  } catch {
    return null;
  }
}

export async function allPublishedTags(): Promise<string[]> {
  const posts = await listPublishedPosts();
  return [...new Set(posts.flatMap((p) => p.tags))].sort();
}
