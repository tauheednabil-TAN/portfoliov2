"use client";

import { useCallback, useEffect, useState } from "react";
import {
  buildTree,
  type RoadmapNode,
  type RoadmapStatus,
  type RoadmapTreeNode,
} from "@/lib/roadmap-types";

const EMPTY_FORM = {
  title: "",
  description: "",
  status: "planned" as RoadmapStatus,
  icon: "⭐",
  date_label: "",
};

type Form = typeof EMPTY_FORM;

export default function RoadmapAdminPage() {
  const [nodes, setNodes] = useState<RoadmapNode[]>([]);
  const [status, setStatus] = useState<string | null>(null);
  // editing: node id being edited; adding: parent id (null = top level) a child is being added to
  const [editing, setEditing] = useState<string | null>(null);
  const [adding, setAdding] = useState<string | null | "root">(null);
  const [form, setForm] = useState<Form>(EMPTY_FORM);

  const load = useCallback(async () => {
    const res = await fetch("/api/admin/roadmap");
    if (res.ok) setNodes(((await res.json()) as { nodes: RoadmapNode[] }).nodes);
    else setStatus("Could not load roadmap (check Supabase env + migration 0004).");
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function submitForm() {
    const isEdit = editing !== null;
    const parent_id = adding === "root" ? null : adding;
    const siblings = nodes.filter((n) =>
      isEdit ? false : (n.parent_id ?? null) === parent_id,
    );
    const payload = isEdit
      ? { id: editing, ...nodes.find((n) => n.id === editing), ...form }
      : { parent_id, sort_order: siblings.length, ...form };
    const res = await fetch("/api/admin/roadmap", {
      method: isEdit ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    setStatus(res.ok ? "Saved ✔" : `Error: ${((await res.json()) as { error?: string }).error}`);
    setEditing(null);
    setAdding(null);
    setForm(EMPTY_FORM);
    void load();
  }

  async function remove(node: RoadmapNode) {
    if (!confirm(`Delete "${node.title}" and everything inside it?`)) return;
    await fetch("/api/admin/roadmap", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: node.id }),
    });
    void load();
  }

  async function move(node: RoadmapNode, dir: -1 | 1) {
    const siblings = nodes
      .filter((n) => (n.parent_id ?? null) === (node.parent_id ?? null))
      .sort((a, b) => a.sort_order - b.sort_order);
    const idx = siblings.findIndex((n) => n.id === node.id);
    const swap = siblings[idx + dir];
    if (!swap) return;
    await Promise.all([
      fetch("/api/admin/roadmap", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...node, sort_order: swap.sort_order }),
      }),
      fetch("/api/admin/roadmap", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...swap, sort_order: node.sort_order }),
      }),
    ]);
    void load();
  }

  function NodeForm({ onCancel }: { onCancel: () => void }) {
    return (
      <div className="mt-2 space-y-2 rounded-xl border border-amber-glow bg-white p-3">
        <div className="flex gap-2">
          <input
            value={form.icon}
            onChange={(e) => setForm({ ...form, icon: e.target.value })}
            className="w-14 rounded-lg border border-cafe-300 px-2 py-1 text-center"
            aria-label="Icon (emoji)"
          />
          <input
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="Title"
            className="flex-1 rounded-lg border border-cafe-300 px-3 py-1"
          />
        </div>
        <textarea
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          placeholder="Description (shown in the drill-down)"
          rows={2}
          className="w-full rounded-lg border border-cafe-300 px-3 py-1 text-sm"
        />
        <div className="flex flex-wrap gap-2">
          <select
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value as RoadmapStatus })}
            className="rounded-lg border border-cafe-300 px-2 py-1 text-sm"
          >
            <option value="done">✅ done</option>
            <option value="in_progress">🔄 in progress</option>
            <option value="planned">🔒 planned</option>
          </select>
          <input
            value={form.date_label}
            onChange={(e) => setForm({ ...form, date_label: e.target.value })}
            placeholder="date label (e.g. Aug 2026)"
            className="rounded-lg border border-cafe-300 px-3 py-1 text-sm"
          />
          <button
            onClick={submitForm}
            disabled={!form.title.trim()}
            className="cursor-pointer rounded-lg bg-cafe-700 px-4 py-1 text-sm font-semibold text-cream disabled:opacity-50"
          >
            Save
          </button>
          <button onClick={onCancel} className="cursor-pointer text-sm text-cafe-500 underline">
            cancel
          </button>
        </div>
      </div>
    );
  }

  function Tree({ items, depth }: { items: RoadmapTreeNode[]; depth: number }) {
    return (
      <ul className={depth > 0 ? "ml-6 border-l-2 border-cafe-200 pl-3" : ""}>
        {items.map((node) => (
          <li key={node.id} className="mt-2">
            <div className="flex flex-wrap items-center gap-2 rounded-xl border border-cafe-200 bg-white px-3 py-1.5 text-sm">
              <span>{node.icon}</span>
              <span className="font-semibold text-cafe-800">{node.title}</span>
              <span className="text-xs text-cafe-500">
                {node.status}
                {node.date_label && <> · {node.date_label}</>}
              </span>
              <span className="ml-auto flex gap-1 text-xs">
                <button onClick={() => move(node, -1)} aria-label="Move up" className="cursor-pointer rounded px-1.5 py-0.5 hover:bg-cafe-100">↑</button>
                <button onClick={() => move(node, 1)} aria-label="Move down" className="cursor-pointer rounded px-1.5 py-0.5 hover:bg-cafe-100">↓</button>
                <button
                  onClick={() => {
                    setAdding(node.id);
                    setEditing(null);
                    setForm(EMPTY_FORM);
                  }}
                  className="cursor-pointer rounded px-1.5 py-0.5 hover:bg-cafe-100"
                >
                  + child
                </button>
                <button
                  onClick={() => {
                    setEditing(node.id);
                    setAdding(null);
                    setForm({
                      title: node.title,
                      description: node.description,
                      status: node.status,
                      icon: node.icon,
                      date_label: node.date_label,
                    });
                  }}
                  className="cursor-pointer rounded px-1.5 py-0.5 hover:bg-cafe-100"
                >
                  edit
                </button>
                <button onClick={() => remove(node)} className="cursor-pointer rounded px-1.5 py-0.5 text-red-600 hover:bg-red-50">
                  delete
                </button>
              </span>
            </div>
            {(editing === node.id || adding === node.id) && (
              <NodeForm
                onCancel={() => {
                  setEditing(null);
                  setAdding(null);
                }}
              />
            )}
            {node.children.length > 0 && <Tree items={node.children} depth={depth + 1} />}
          </li>
        ))}
      </ul>
    );
  }

  const tree = buildTree(nodes);

  return (
    <main>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-bold text-cafe-800">Roadmap 🗺️</h1>
        <button
          onClick={() => {
            setAdding("root");
            setEditing(null);
            setForm(EMPTY_FORM);
          }}
          className="cursor-pointer rounded-lg bg-cafe-700 px-4 py-1.5 text-sm font-semibold text-cream hover:bg-cafe-800"
        >
          + top-level milestone
        </button>
      </div>
      {status && <p className="mt-2 rounded-lg bg-amber-glow/20 px-3 py-2 text-sm text-cafe-800">{status}</p>}
      {adding === "root" && (
        <NodeForm
          onCancel={() => {
            setAdding(null);
          }}
        />
      )}
      <div className="mt-4">
        {tree.length > 0 ? (
          <Tree items={tree} depth={0} />
        ) : (
          <p className="text-sm text-cafe-500">No milestones yet — add one!</p>
        )}
      </div>
    </main>
  );
}
