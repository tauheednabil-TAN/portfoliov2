import { NextResponse } from "next/server";
import { computeSlots, googleConfigured, SLOT_MINUTES } from "@/lib/booking";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";

export async function GET(req: Request) {
  if (!rateLimit(`slots:${clientIp(req)}`, 30, 60 * 60 * 1000)) {
    return NextResponse.json({ error: "rate limited" }, { status: 429 });
  }
  if (!googleConfigured()) {
    return NextResponse.json(
      { error: "Booking is not configured yet." },
      { status: 503 },
    );
  }
  try {
    return NextResponse.json({
      slotMinutes: SLOT_MINUTES,
      slots: await computeSlots(),
    });
  } catch (err) {
    console.error("slots error:", err);
    return NextResponse.json(
      { error: "Could not load availability." },
      { status: 500 },
    );
  }
}
