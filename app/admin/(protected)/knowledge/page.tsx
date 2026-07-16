"use client";

import { useCallback, useEffect, useState } from "react";

type Source = { name: string; content: string; updated_at: string };

export default function KnowledgeAdminPage() {
  const [sources, setSources] = useState<Source[]>([]);
  const [name, setName] = useState("");
  const [content, setContent] = useState("");
  const [status, setStatus] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const res = await fetch("/api/admin/knowledge");
    if (res.ok) {
      const data = (await res.json()) as { sources: Source[] };
      setSources(data.sources);
    } else {
      setStatus(`Load failed: ${(await res.json().catch(() => ({}) as { error?: string })).error ?? res.status}`);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function save() {
    setBusy(true);
    setStatus("Chunking + embedding…");
    const res = await fetch("/api/admin/knowledge", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, content }),
    });
    const data = (await res.json()) as { chunks?: number; error?: string };
    setStatus(res.ok ? `Saved ✔ (${data.chunks} chunks embedded)` : `Error: ${data.error}`);
    setBusy(false);
    if (res.ok) {
      setName("");
      setContent("");
      void load();
    }
  }

  async function remove(sourceName: string) {
    if (!confirm(`Delete knowledge source "${sourceName}"?`)) return;
    const res = await fetch("/api/admin/knowledge", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: sourceName }),
    });
    if (res.ok) void load();
  }

  async function seed() {
    if (!confirm("Load the starter knowledge base? Existing sources with the same names are overwritten.")) return;
    setBusy(true);
    setStatus("Seeding (chunk + embed every block — can take ~30 s)…");
    const res = await fetch("/api/admin/knowledge/seed", { method: "POST" });
    const data = (await res.json()) as {
      results?: Record<string, number>;
      error?: string;
    };
    setStatus(
      res.ok
        ? `Seeded ✔ ${Object.entries(data.results ?? {})
            .map(([k, v]) => `${k}(${v})`)
            .join(", ")}`
        : `Error: ${data.error}`,
    );
    setBusy(false);
    void load();
  }

  return (
    <main>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-bold text-cafe-800">
          Knowledge 🧠
        </h1>
        <button
          onClick={seed}
          disabled={busy}
          className="cursor-pointer rounded-lg bg-amber-glow px-4 py-1.5 text-sm font-semibold text-espresso transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          Seed starter content
        </button>
      </div>
      <p className="mt-1 text-sm text-cafe-600">
        The chat answers only from these blocks. On save, text is chunked
        (~500 tokens) and embedded via Gemini into pgvector.
      </p>

      <section className="mt-6 rounded-2xl border border-cafe-200 bg-white p-5 shadow-sm">
        <h2 className="font-semibold text-cafe-800">
          {sources.some((s) => s.name === name.trim()) ? "Edit source" : "Add source"}
        </h2>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="source name (e.g. projects, faq)"
          className="mt-3 w-full rounded-lg border border-cafe-300 px-3 py-2 text-sm focus:outline-2 focus:outline-amber-glow"
        />
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Paste the text block Nabil should know…"
          rows={8}
          className="mt-3 w-full rounded-lg border border-cafe-300 px-3 py-2 text-sm focus:outline-2 focus:outline-amber-glow"
        />
        <div className="mt-3 flex items-center gap-3">
          <button
            onClick={save}
            disabled={busy || !name.trim() || !content.trim()}
            className="cursor-pointer rounded-lg bg-cafe-700 px-5 py-2 text-sm font-semibold text-cream transition-colors hover:bg-cafe-800 disabled:cursor-default disabled:opacity-50"
          >
            Save + embed
          </button>
          {status && <p className="text-sm text-cafe-600">{status}</p>}
        </div>
      </section>

      <section className="mt-6 space-y-3">
        {sources.map((s) => (
          <details
            key={s.name}
            className="rounded-2xl border border-cafe-200 bg-white p-4 shadow-sm"
          >
            <summary className="cursor-pointer font-semibold text-cafe-800">
              {s.name}{" "}
              <span className="text-xs font-normal text-cafe-500">
                · updated {new Date(s.updated_at).toLocaleString()}
              </span>
            </summary>
            <pre className="mt-3 whitespace-pre-wrap text-xs text-cafe-700">
              {s.content}
            </pre>
            <div className="mt-3 flex gap-2">
              <button
                onClick={() => {
                  setName(s.name);
                  setContent(s.content);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="cursor-pointer rounded-lg border border-cafe-300 px-3 py-1 text-xs text-cafe-700 hover:bg-cafe-100"
              >
                Edit
              </button>
              <button
                onClick={() => remove(s.name)}
                className="cursor-pointer rounded-lg border border-red-200 px-3 py-1 text-xs text-red-600 hover:bg-red-50"
              >
                Delete
              </button>
            </div>
          </details>
        ))}
        {sources.length === 0 && (
          <p className="text-sm text-cafe-500">
            No sources yet — hit &quot;Seed starter content&quot; to load the
            spec&apos;s about-me block.
          </p>
        )}
      </section>
    </main>
  );
}
