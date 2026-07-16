"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type { RoadmapTreeNode } from "@/lib/roadmap-types";

const STATUS_STYLE = {
  done: { badge: "✅ done", card: "border-amber-glow bg-cream", dot: "bg-amber-glow" },
  in_progress: {
    badge: "🔄 in progress",
    card: "border-cafe-400 bg-cream shadow-[0_0_18px_rgba(246,183,86,0.55)]",
    dot: "bg-cafe-400 animate-pulse",
  },
  planned: { badge: "🔒 planned", card: "border-cafe-200 bg-cream opacity-60", dot: "bg-cafe-300" },
} as const;

/** Winding game-map of milestones; click a node to drill into its sub-roadmap. */
export function RoadmapMap({ roots }: { roots: RoadmapTreeNode[] }) {
  const reduce = useReducedMotion();
  // drill-down stack: [] = top level; last item = node whose children we view
  const [stack, setStack] = useState<RoadmapTreeNode[]>([]);
  const open = stack[stack.length - 1];

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setStack((s) => s.slice(0, -1));
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <NodePath nodes={roots} onOpen={(n) => setStack([n])} reduce={!!reduce} />

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-espresso/60 p-4 backdrop-blur-sm"
            onClick={(e) => e.target === e.currentTarget && setStack([])}
            role="dialog"
            aria-modal="true"
            aria-label={`Sub-roadmap of ${open.title}`}
          >
            <motion.div
              initial={reduce ? {} : { scale: 0.85, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={reduce ? {} : { scale: 0.9, opacity: 0 }}
              className="max-h-[85dvh] w-full max-w-lg overflow-y-auto rounded-3xl border-4 border-amber-glow bg-cafe-50 p-6"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  {stack.length > 1 && (
                    <button
                      onClick={() => setStack((s) => s.slice(0, -1))}
                      className="cursor-pointer text-xs text-cafe-500 underline"
                    >
                      ← {stack[stack.length - 2].title}
                    </button>
                  )}
                  <h2 className="font-display text-xl font-bold text-cafe-900">
                    {open.icon} {open.title}
                  </h2>
                  <p className="mt-0.5 text-xs text-cafe-500">
                    {STATUS_STYLE[open.status].badge}
                    {open.date_label && <> · {open.date_label}</>}
                  </p>
                </div>
                <button
                  onClick={() => setStack([])}
                  aria-label="Close"
                  className="cursor-pointer rounded-full px-2 text-2xl text-cafe-500 hover:bg-cafe-100"
                >
                  ×
                </button>
              </div>
              {open.description && <p className="mt-3 text-sm text-cafe-800">{open.description}</p>}

              {open.children.length > 0 ? (
                <div className="mt-5">
                  <p className="text-xs font-bold uppercase tracking-wide text-cafe-500">
                    The steps inside 🗺️
                  </p>
                  <NodePath
                    nodes={open.children}
                    small
                    reduce={!!reduce}
                    onOpen={(n) => setStack((s) => [...s, n])}
                  />
                </div>
              ) : (
                <p className="mt-5 text-sm text-cafe-500">
                  No sub-steps here (yet) — this one&apos;s a single quest. ✨
                </p>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function NodePath({
  nodes,
  onOpen,
  reduce,
  small = false,
}: {
  nodes: RoadmapTreeNode[];
  onOpen: (n: RoadmapTreeNode) => void;
  reduce: boolean;
  small?: boolean;
}) {
  return (
    <div className="relative mt-4">
      {/* winding dashed path */}
      <div
        aria-hidden
        className="absolute bottom-6 left-1/2 top-2 w-1 -translate-x-1/2 rounded-full border-l-4 border-dashed border-cafe-300"
      />
      <ol className="relative space-y-8">
        {nodes.map((node, i) => {
          const style = STATUS_STYLE[node.status];
          const left = i % 2 === 0;
          return (
            <motion.li
              key={node.id}
              initial={reduce ? { opacity: 0 } : { opacity: 0, x: left ? -40 : 40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ type: "spring", stiffness: 220, damping: 24 }}
              className={`relative flex ${left ? "justify-start" : "justify-end"}`}
            >
              <span
                aria-hidden
                className={`absolute left-1/2 top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-cream ${style.dot}`}
              />
              <button
                onClick={() => onOpen(node)}
                className={`w-[calc(50%-1.6rem)] cursor-pointer rounded-2xl border-2 p-3 text-left shadow-md transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-lg ${style.card} ${small ? "sm:p-3" : "sm:p-4"}`}
              >
                <p className={`font-display font-bold text-cafe-900 ${small ? "text-sm" : ""}`}>
                  <span className="mr-1">{node.icon}</span>
                  {node.title}
                </p>
                <p className="mt-0.5 text-xs text-cafe-500">
                  {style.badge}
                  {node.date_label && <> · {node.date_label}</>}
                  {node.children.length > 0 && <> · {node.children.length} steps →</>}
                </p>
              </button>
            </motion.li>
          );
        })}
      </ol>
    </div>
  );
}
