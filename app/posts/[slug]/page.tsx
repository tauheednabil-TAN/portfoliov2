import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublishedPost } from "@/lib/posts";
import { Markdown } from "@/components/Markdown";

export const revalidate = 60;

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPublishedPost(slug);
  if (!post) return { title: "Post not found" };
  return {
    title: `${post.title} — Nabil's Café ☕`,
    description: post.body_md.replace(/[#*_`>\n]/g, " ").trim().slice(0, 160),
    openGraph: {
      title: post.title,
      type: "article",
      ...(post.image_urls[0] ? { images: [post.image_urls[0]] } : {}),
    },
  };
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params;
  const post = await getPublishedPost(slug);
  if (!post) notFound();

  return (
    <main className="mx-auto max-w-2xl px-6 py-10">
      <Link href="/posts" className="text-sm text-cafe-500 hover:text-cafe-800">
        ← All posts
      </Link>
      <h1 className="mt-3 font-display text-3xl font-bold text-cafe-900">
        {post.title}
      </h1>
      <p className="mt-1 text-sm text-cafe-500">
        {new Date(post.created_at).toLocaleDateString("en-GB", {
          weekday: "long",
          day: "numeric",
          month: "long",
          year: "numeric",
        })}
        {post.tags.length > 0 && <> · {post.tags.map((t) => `#${t}`).join(" ")}</>}
      </p>
      {post.image_urls.map((url) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={url} src={url} alt="" className="mt-5 w-full rounded-2xl shadow-md" />
      ))}
      <article className="mt-6 text-cafe-900">
        <Markdown>{post.body_md}</Markdown>
      </article>
    </main>
  );
}
