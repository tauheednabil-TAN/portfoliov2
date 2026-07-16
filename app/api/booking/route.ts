import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import {
  googleConfigured,
  isSlotAvailable,
  newApprovalToken,
  notifyAdminOfBooking,
  SLOT_MINUTES,
  type BookingRow,
} from "@/lib/booking";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function POST(req: Request) {
  if (!rateLimit(`book:${clientIp(req)}`, 5, 60 * 60 * 1000)) {
    return NextResponse.json(
      { error: "Too many booking requests — try again later." },
      { status: 429 },
    );
  }
  if (!googleConfigured()) {
    return NextResponse.json(
      { error: "Booking is not configured yet." },
      { status: 503 },
    );
  }

  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const name = typeof body.name === "string" ? body.name.trim().slice(0, 100) : "";
  const email = typeof body.email === "string" ? body.email.trim().slice(0, 200) : "";
  const note = typeof body.note === "string" ? body.note.trim().slice(0, 500) : "";
  const mode = body.mode === "in_person" ? "in_person" : body.mode === "meet" ? "meet" : null;
  const start = typeof body.start === "string" ? body.start : "";
  const visitorTz = typeof body.tz === "string" ? body.tz.slice(0, 60) : "UTC";
  const honeypot = typeof body.website === "string" ? body.website : "";

  if (honeypot) return NextResponse.json({ ok: true }); // silently drop bots
  if (!name || !EMAIL_RE.test(email) || !mode || !start) {
    return NextResponse.json(
      { error: "Please fill in a valid name, email, meeting type and time." },
      { status: 400 },
    );
  }
  if (!(await isSlotAvailable(start).catch(() => false))) {
    return NextResponse.json(
      { error: "That slot just filled up — please pick another one." },
      { status: 409 },
    );
  }

  const startDate = new Date(start);
  const endDate = new Date(startDate.getTime() + SLOT_MINUTES * 60_000);

  const { data, error } = await supabaseAdmin()
    .from("bookings")
    .insert({
      visitor_name: name,
      visitor_email: email,
      visitor_tz: visitorTz,
      note: note || null,
      mode,
      start_ts: startDate.toISOString(),
      end_ts: endDate.toISOString(),
      status: "pending",
      approval_token: newApprovalToken(),
    })
    .select("*")
    .single();
  if (error) {
    console.error("booking insert:", error);
    return NextResponse.json({ error: "Could not save the booking." }, { status: 500 });
  }

  try {
    await notifyAdminOfBooking(data as BookingRow);
  } catch (err) {
    // booking is saved; approval can still happen from the admin portal
    console.error("admin notify failed:", err);
  }

  return NextResponse.json({ ok: true });
}
