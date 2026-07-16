import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { decideBooking, expireStalePending } from "@/lib/booking";

export const runtime = "nodejs";
export const maxDuration = 30;

export async function GET() {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  try {
    await expireStalePending();
    const { data, error } = await supabaseAdmin()
      .from("bookings")
      .select(
        "id, visitor_name, visitor_email, visitor_tz, note, mode, start_ts, end_ts, status, created_at",
      )
      .order("start_ts", { ascending: true });
    if (error) throw new Error(error.message);
    return NextResponse.json({ bookings: data });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}

export async function POST(req: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const { id, action } = (await req.json().catch(() => ({}))) as {
    id?: string;
    action?: string;
  };
  if (!id || (action !== "approve" && action !== "decline")) {
    return NextResponse.json({ error: "id and action required" }, { status: 400 });
  }
  try {
    const result = await decideBooking(id, action, null);
    return NextResponse.json(result, { status: result.ok ? 200 : 409 });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
