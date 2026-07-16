"use client";

import { useCallback, useEffect, useState } from "react";
import { Markdown } from "@/components/Markdown";

type Post = {
  id: string;
  slug: string;
  title: string;
  body_md: string;
  image_urls: string[];
  tags: string[];
  published: boolean;
  created_at: string;
};

const EMPTY = { title: "", body_md: "", image_urls: [] as string[], tags: "", published: false };

export default function PostsAdminPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY);
  const [preview, setPreview] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const res = await fetch("/api/admin/posts");
    if (res.ok) setPosts(((await res.json()) as { posts: Post[] }).posts);
    else setStatus("Could not load posts (check Supabase env + migration 0003).");
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  function startEdit(p: Post) {
    setEditingId(p.id);
    setForm({
      title: p.title,
      body_md: p.body_md,
      image_urls: p.image_urls,
      tags: p.tags.join(", "),
      published: p.published,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function save() {
    setBusy(true);
    setStatus("Saving…");
    const payload = {
      id: editingId ?? undefined,
      title: form.title,
      body_md: form.body_md,
      image_urls: form.image_urls,
      tags: form.tags.split(",").map((t) => t.trim()).filter(Boolean),
      published: form.published,
    };
    const res = await fetch("/api/admin/posts", {
      method: editingId ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    setStatus(res.ok ? "Saved ✔" : `Error: ${((await res.json()) as { error?: string }).error}`);
    setBusy(false);
    if (res.ok) {
      setEditingId(null);
      setForm(EMPTY);
      void load();
    }
  }

  async function remove(id: string) {
    if (!confirm("Delete this post?")) return;
    await fetch("/api/admin/posts", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    void load();
  }

  async function upload(file: File) {
    setStatus("Uploading image…");
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const data = (await res.json()) as { url?: string; error?: string };
    if (res.ok && data.url) {
      setForm((f) => ({ ...f, image_urls: [...f.image_urls, data.url!] }));
      setStatus("Image uploaded ✔");
    } else {
      setStatus(`Upload error: ${data.error}`);
    }
  }

  return (
    <main>
      <h1 className="font-display text-2xl font-bold text-cafe-800">Posts ✍️</h1>
      {status && <p className="mt-2 rounded-lg bg-amber-glow/20 px-3 py-2 text-sm text-cafe-800">{status}</p>}

      <section className="mt-4 rounded-2xl border border-cafe-200 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-cafe-800">{editingId ? "Edit post" : "New post"}</h2>
          {editingId && (
            <button
              onClick={() => {
                setEditingId(null);
                setForm(EMPTY);
              }}
              className="cursor-pointer text-sm text-cafe-500 underline"
            >
              cancel edit
            </button>
          )}
        </div>
        <input
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          placeholder="Title"
          className="mt-3 w-full rounded-lg border border-cafe-300 px-3 py-2 focus:outline-2 focus:outline-amber-glow"
        />
        <div className="mt-3">
          <div className="flex gap-2 text-xs">
            <button
              onClick={() => setPreview(false)}
              className={`cursor-pointer rounded-t-lg px-3 py-1 ${!preview ? "bg-cafe-100 font-bold" : ""}`}
            >
              Write
            </button>
            <button
              onClick={() => setPreview(true)}
              className={`cursor-pointer rounded-t-lg px-3 py-1 ${preview ? "bg-cafe-100 font-bold" : ""}`}
            >
              Preview
            </button>
          </div>
          {preview ? (
            <div className="min-h-40 rounded-lg border border-cafe-200 bg-cafe-50 p-3 text-sm">
              <Markdown>{form.body_md || "*nothing yet*"}</Markdown>
            </div>
          ) : (
            <textarea
              value={form.body_md}
              onChange={(e) => setForm({ ...form, body_md: e.target.value })}
              placeholder="Markdown body…"
              rows={10}
              className="w-full rounded-lg border border-cafe-300 px-3 py-2 font-mono text-sm focus:outline-2 focus:outline-amber-glow"
            />
          )}
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <label className="cursor-pointer rounded-lg border border-cafe-300 px-3 py-1.5 text-sm text-cafe-700 hover:bg-cafe-100">
            + image
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && void upload(e.target.files[0])}
            />
          </label>
          {form.image_urls.map((url) => (
            <span key={url} className="flex items-center gap-1 rounded-lg bg-cafe-100 px-2 py-1 text-xs">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={url} alt="" className="h-8 w-8 rounded object-cover" />
              <button
                onClick={() =>
                  setForm((f) => ({ ...f, image_urls: f.image_urls.filter((u) => u !== url) }))
                }
                aria-label="Remove image"
                className="cursor-pointer text-cafe-500 hover:text-red-600"
              >
                ×
              </button>
            </span>
          ))}
        </div>
        <input
          value={form.tags}
          onChange={(e) => setForm({ ...form, tags: e.target.value })}
          placeholder="tags, comma, separated"
          className="mt-3 w-full rounded-lg border border-cafe-300 px-3 py-2 text-sm focus:outline-2 focus:outline-amber-glow"
        />
        <div className="mt-3 flex items-center gap-4">
          <label className="flex cursor-pointer items-center gap-2 text-sm text-cafe-700">
            <input
              type="checkbox"
              checked={form.published}
              onChange={(e) => setForm({ ...form, published: e.target.checked })}
            />
            Published
          </label>
          <button
            onClick={save}
            disabled={busy || !form.title.trim()}
            className="cursor-pointer rounded-lg bg-cafe-700 px-5 py-2 text-sm font-semibold text-cream hover:bg-cafe-800 disabled:opacity-50"
          >
            {editingId ? "Update" : "Create"}
          </button>
        </div>
      </section>

      <section className="mt-6 space-y-2">
        {posts.map((p) => (
          <div
            key={p.id}
            className="flex flex-wrap items-center gap-3 rounded-xl border border-cafe-200 bg-white px-4 py-2"
          >
            <span
              className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                p.published ? "bg-green-100 text-green-800" : "bg-cafe-100 text-cafe-600"
              }`}
            >
              {p.published ? "live" : "draft"}
            </span>
            <span className="font-semibold text-cafe-800">{p.title}</span>
            <span className="text-xs text-cafe-500">/{p.slug}</span>
            <span className="ml-auto flex gap-2">
              <button
                onClick={() => startEdit(p)}
                className="cursor-pointer rounded-lg border border-cafe-300 px-3 py-1 text-xs hover:bg-cafe-100"
              >
                Edit
              </button>
              <button
                onClick={() => remove(p.id)}
                className="cursor-pointer rounded-lg border border-red-200 px-3 py-1 text-xs text-red-600 hover:bg-red-50"
              >
                Delete
              </button>
            </span>
          </div>
        ))}
        {posts.length === 0 && <p className="text-sm text-cafe-500">No posts yet.</p>}
      </section>
    </main>
  );
}
