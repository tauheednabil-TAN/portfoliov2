import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { upsertKnowledgeSource } from "@/lib/knowledge";
import { SEED_SOURCES } from "@/lib/seed-knowledge";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST() {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const results: Record<string, number> = {};
  try {
    for (const src of SEED_SOURCES) {
      const { chunks } = await upsertKnowledgeSource(src.name, src.content);
      results[src.name] = chunks;
    }
    return NextResponse.json({ ok: true, results });
  } catch (err) {
    return NextResponse.json(
      { error: String(err), partial: results },
      { status: 500 },
    );
  }
}
