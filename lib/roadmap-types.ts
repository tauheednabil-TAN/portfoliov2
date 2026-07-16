/** Client-safe roadmap types + tree builder. */
export type RoadmapStatus = "done" | "in_progress" | "planned";

export type RoadmapNode = {
  id: string;
  parent_id: string | null;
  title: string;
  description: string;
  status: RoadmapStatus;
  sort_order: number;
  icon: string;
  date_label: string;
};

export type RoadmapTreeNode = RoadmapNode & { children: RoadmapTreeNode[] };

export function buildTree(nodes: RoadmapNode[]): RoadmapTreeNode[] {
  const byId = new Map<string, RoadmapTreeNode>(
    nodes.map((n) => [n.id, { ...n, children: [] }]),
  );
  const roots: RoadmapTreeNode[] = [];
  for (const node of byId.values()) {
    if (node.parent_id && byId.has(node.parent_id)) {
      byId.get(node.parent_id)!.children.push(node);
    } else {
      roots.push(node);
    }
  }
  const bySort = (a: RoadmapTreeNode, b: RoadmapTreeNode) =>
    a.sort_order - b.sort_order;
  for (const n of byId.values()) n.children.sort(bySort);
  roots.sort(bySort);
  return roots;
}
