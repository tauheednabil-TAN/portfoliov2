import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import {
  deleteKnowledgeSource,
  listKnowledgeSources,
  upsertKnowledgeSource,
} from "@/lib/knowledge";

export const runtime = "nodejs";

async function guard() {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  return null;
}

export async function GET() {
  const denied = await guard();
  if (denied) return denied;
  try {
    return NextResponse.json({ sources: await listKnowledgeSources() });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const denied = await guard();
  if (denied) return denied;
  const { name, content } = (await req.json().catch(() => ({}))) as {
    name?: string;
    content?: string;
  };
  if (!name?.trim() || !content?.trim()) {
    return NextResponse.json(
      { error: "name and content are required" },
      { status: 400 },
    );
  }
  try {
    const result = await upsertKnowledgeSource(name.trim(), content.trim());
    return NextResponse.json({ ok: true, ...result });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const denied = await guard();
  if (denied) return denied;
  const { name } = (await req.json().catch(() => ({}))) as { name?: string };
  if (!name) {
    return NextResponse.json({ error: "name is required" }, { status: 400 });
  }
  try {
    await deleteKnowledgeSource(name);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
