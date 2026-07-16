import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { slugify } from "@/lib/posts";

export const runtime = "nodejs";

async function guard() {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  return null;
}

type PostInput = {
  id?: string;
  title?: string;
  body_md?: string;
  image_urls?: string[];
  tags?: string[];
  published?: boolean;
};

function cleanInput(body: PostInput) {
  return {
    title: (body.title ?? "").trim().slice(0, 200),
    body_md: (body.body_md ?? "").slice(0, 50_000),
    image_urls: Array.isArray(body.image_urls)
      ? body.image_urls.filter((u) => typeof u === "string").slice(0, 12)
      : [],
    tags: Array.isArray(body.tags)
      ? [...new Set(body.tags.map((t) => String(t).trim().toLowerCase()).filter(Boolean))].slice(0, 10)
      : [],
    published: !!body.published,
  };
}

export async function GET() {
  const denied = await guard();
  if (denied) return denied;
  const { data, error } = await supabaseAdmin()
    .from("posts")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ posts: data });
}

export async function POST(req: Request) {
  const denied = await guard();
  if (denied) return denied;
  const input = cleanInput((await req.json().catch(() => ({}))) as PostInput);
  if (!input.title) {
    return NextResponse.json({ error: "title required" }, { status: 400 });
  }
  const db = supabaseAdmin();
  let slug = slugify(input.title);
  const { data: existing } = await db.from("posts").select("id").eq("slug", slug).maybeSingle();
  if (existing) slug = `${slug}-${Date.now().toString(36).slice(-4)}`;
  const { data, error } = await db
    .from("posts")
    .insert({ ...input, slug })
    .select("*")
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ post: data });
}

export async function PUT(req: Request) {
  const denied = await guard();
  if (denied) return denied;
  const body = (await req.json().catch(() => ({}))) as PostInput;
  if (!body.id) return NextResponse.json({ error: "id required" }, { status: 400 });
  const input = cleanInput(body);
  if (!input.title) {
    return NextResponse.json({ error: "title required" }, { status: 400 });
  }
  const { data, error } = await supabaseAdmin()
    .from("posts")
    .update(input)
    .eq("id", body.id)
    .select("*")
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ post: data });
}

export async function DELETE(req: Request) {
  const denied = await guard();
  if (denied) return denied;
  const { id } = (await req.json().catch(() => ({}))) as { id?: string };
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });
  const { error } = await supabaseAdmin().from("posts").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
