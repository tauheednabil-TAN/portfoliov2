import "server-only";
import { supabaseAdmin } from "@/lib/supabase/admin";
import type { RoadmapNode } from "@/lib/roadmap-types";

/** Flat list of all roadmap nodes (empty when DB isn't configured). */
export async function listRoadmapNodes(): Promise<RoadmapNode[]> {
  try {
    const { data, error } = await supabaseAdmin()
      .from("roadmap_nodes")
      .select("*")
      .order("sort_order");
    if (error) throw new Error(error.message);
    return (data ?? []) as RoadmapNode[];
  } catch {
    return [];
  }
}
