import type { Metadata } from "next";
import Link from "next/link";
import { listRoadmapNodes } from "@/lib/roadmap";
import { buildTree } from "@/lib/roadmap-types";
import { RoadmapMap } from "@/components/roadmap/RoadmapMap";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Roadmap — Nabil's Café ☕",
  description: "Nabil's journey map: what's done, what's brewing, what's next.",
};

export default async function RoadmapPage() {
  const roots = buildTree(await listRoadmapNodes());

  return (
    <main className="mx-auto max-w-3xl px-6 py-10">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-bold text-cafe-800">
            The journey map 🗺️
          </h1>
          <p className="mt-1 text-sm text-cafe-600">
            Every milestone is a tree — click one to see the steps inside.
          </p>
        </div>
        <Link
          href="/"
          className="rounded-full bg-cafe-100 px-4 py-1.5 text-sm font-semibold text-cafe-700 hover:bg-cafe-200"
        >
          ← Back to the café
        </Link>
      </header>

      {roots.length > 0 ? (
        <RoadmapMap roots={roots} />
      ) : (
        <p className="mt-10 text-cafe-600">
          The map is still being drawn — check back soon! ☕
        </p>
      )}
    </main>
  );
}
