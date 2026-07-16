import type { Metadata } from "next";
import Link from "next/link";
import { allPublishedTags, listPublishedPosts } from "@/lib/posts";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Posts — Nabil's Café ☕",
  description: "Daily thoughts from Nabil on agentic AI, cybersecurity and building things.",
};

export default async function PostsPage({
  searchParams,
}: {
  searchParams: Promise<{ tag?: string }>;
}) {
  const { tag } = await searchParams;
  const [posts, tags] = await Promise.all([
    listPublishedPosts(tag),
    allPublishedTags(),
  ]);

  return (
    <main className="mx-auto max-w-4xl px-6 py-10">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl font-bold text-cafe-800">
          Posts from the café ☕
        </h1>
        <Link
          href="/"
          className="rounded-full bg-cafe-100 px-4 py-1.5 text-sm font-semibold text-cafe-700 hover:bg-cafe-200"
        >
          ← Back to the café
        </Link>
      </header>

      {tags.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          <Link
            href="/posts"
            className={`rounded-full px-3 py-1 text-sm ${!tag ? "bg-cafe-700 text-cream" : "bg-cafe-100 text-cafe-700 hover:bg-cafe-200"}`}
          >
            all
          </Link>
          {tags.map((t) => (
            <Link
              key={t}
              href={`/posts?tag=${encodeURIComponent(t)}`}
              className={`rounded-full px-3 py-1 text-sm ${tag === t ? "bg-cafe-700 text-cream" : "bg-cafe-100 text-cafe-700 hover:bg-cafe-200"}`}
            >
              #{t}
            </Link>
          ))}
        </div>
      )}

      <div className="mt-8 grid gap-6 sm:grid-cols-2">
        {posts.map((p) => (
          <Link
            key={p.id}
            href={`/posts/${p.slug}`}
            className="group rounded-2xl border-2 border-cafe-200 bg-cream p-5 shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:border-amber-glow hover:shadow-lg"
          >
            {p.image_urls[0] && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={p.image_urls[0]}
                alt=""
                className="mb-3 aspect-video w-full rounded-xl object-cover"
              />
            )}
            <h2 className="font-display text-xl font-bold text-cafe-800 group-hover:text-cafe-900">
              {p.title}
            </h2>
            <p className="mt-1 text-xs text-cafe-500">
              {new Date(p.created_at).toLocaleDateString("en-GB", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </p>
            {p.tags.length > 0 && (
              <p className="mt-2 flex flex-wrap gap-1">
                {p.tags.map((t) => (
                  <span key={t} className="rounded-full bg-cafe-100 px-2 py-0.5 text-xs text-cafe-600">
                    #{t}
                  </span>
                ))}
              </p>
            )}
          </Link>
        ))}
      </div>
      {posts.length === 0 && (
        <p className="mt-10 text-cafe-600">
          Nothing brewed yet{tag ? ` for #${tag}` : ""} — check back soon! ☕
        </p>
      )}
    </main>
  );
}
