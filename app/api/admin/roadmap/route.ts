import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";

export const runtime = "nodejs";

async function guard() {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  return null;
}

type NodeInput = {
  id?: string;
  parent_id?: string | null;
  title?: string;
  description?: string;
  status?: string;
  sort_order?: number;
  icon?: string;
  date_label?: string;
};

function clean(body: NodeInput) {
  const status = ["done", "in_progress", "planned"].includes(body.status ?? "")
    ? body.status
    : "planned";
  return {
    parent_id: body.parent_id ?? null,
    title: (body.title ?? "").trim().slice(0, 120),
    description: (body.description ?? "").slice(0, 1000),
    status,
    sort_order: Number.isFinite(body.sort_order) ? Number(body.sort_order) : 0,
    icon: (body.icon ?? "⭐").slice(0, 8),
    date_label: (body.date_label ?? "").slice(0, 40),
  };
}

export async function GET() {
  const denied = await guard();
  if (denied) return denied;
  const { data, error } = await supabaseAdmin()
    .from("roadmap_nodes")
    .select("*")
    .order("sort_order");
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ nodes: data });
}

export async function POST(req: Request) {
  const denied = await guard();
  if (denied) return denied;
  const input = clean((await req.json().catch(() => ({}))) as NodeInput);
  if (!input.title) return NextResponse.json({ error: "title required" }, { status: 400 });
  const { data, error } = await supabaseAdmin()
    .from("roadmap_nodes")
    .insert(input)
    .select("*")
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ node: data });
}

export async function PUT(req: Request) {
  const denied = await guard();
  if (denied) return denied;
  const body = (await req.json().catch(() => ({}))) as NodeInput;
  if (!body.id) return NextResponse.json({ error: "id required" }, { status: 400 });
  const input = clean(body);
  if (!input.title) return NextResponse.json({ error: "title required" }, { status: 400 });
  const { data, error } = await supabaseAdmin()
    .from("roadmap_nodes")
    .update(input)
    .eq("id", body.id)
    .select("*")
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ node: data });
}

export async function DELETE(req: Request) {
  const denied = await guard();
  if (denied) return denied;
  const { id } = (await req.json().catch(() => ({}))) as { id?: string };
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });
  // children cascade via FK
  const { error } = await supabaseAdmin().from("roadmap_nodes").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
