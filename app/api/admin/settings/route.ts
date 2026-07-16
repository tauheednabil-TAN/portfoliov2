import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import {
  getAvailability,
  saveAvailability,
  type Availability,
  type DayKey,
} from "@/lib/booking";

export const runtime = "nodejs";

const DAYS: DayKey[] = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

export async function GET() {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  try {
    return NextResponse.json({ availability: await getAvailability() });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const body = (await req.json().catch(() => null)) as {
    availability?: Availability;
  } | null;
  const a = body?.availability;
  if (
    !a ||
    typeof a.timezone !== "string" ||
    typeof a.location !== "string" ||
    !DAYS.every(
      (d) =>
        a.hours?.[d] &&
        typeof a.hours[d].enabled === "boolean" &&
        TIME_RE.test(a.hours[d].start) &&
        TIME_RE.test(a.hours[d].end) &&
        a.hours[d].start < a.hours[d].end,
    )
  ) {
    return NextResponse.json({ error: "invalid availability" }, { status: 400 });
  }
  try {
    await saveAvailability({
      timezone: a.timezone,
      location: a.location.slice(0, 200),
      hours: Object.fromEntries(DAYS.map((d) => [d, a.hours[d]])) as Availability["hours"],
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
