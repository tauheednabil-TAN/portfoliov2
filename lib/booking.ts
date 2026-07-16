import "server-only";
import { randomBytes, timingSafeEqual } from "crypto";
import { supabaseAdmin } from "@/lib/supabase/admin";
import {
  createCalendarEvent,
  freeBusy,
  googleConfigured,
  sendGmail,
  type BusyInterval,
} from "@/lib/google";
import { buildIcs, buildMime, emailShell } from "@/lib/mail";
import { addDays, todayInZone, weekdayKey, zonedTimeToUtc } from "@/lib/tz";

export const SLOT_MINUTES = 30;
const WINDOW_DAYS = 14;
const LEAD_TIME_MS = 12 * 60 * 60 * 1000; // earliest bookable slot: +12 h
const PENDING_EXPIRY_DAYS = 7;

export type { Availability, DayKey } from "@/lib/booking-types";
import type { Availability } from "@/lib/booking-types";

export const DEFAULT_AVAILABILITY: Availability = {
  timezone: "Europe/Copenhagen",
  location: "",
  hours: {
    mon: { enabled: true, start: "10:00", end: "18:00" },
    tue: { enabled: true, start: "10:00", end: "18:00" },
    wed: { enabled: true, start: "10:00", end: "18:00" },
    thu: { enabled: true, start: "10:00", end: "18:00" },
    fri: { enabled: true, start: "10:00", end: "18:00" },
    sat: { enabled: false, start: "10:00", end: "14:00" },
    sun: { enabled: false, start: "10:00", end: "14:00" },
  },
};

export async function getAvailability(): Promise<Availability> {
  const { data } = await supabaseAdmin()
    .from("settings")
    .select("value")
    .eq("key", "availability")
    .maybeSingle();
  if (!data?.value) return DEFAULT_AVAILABILITY;
  const v = data.value as Partial<Availability>;
  return {
    ...DEFAULT_AVAILABILITY,
    ...v,
    hours: { ...DEFAULT_AVAILABILITY.hours, ...(v.hours ?? {}) },
  };
}

export async function saveAvailability(value: Availability) {
  const { error } = await supabaseAdmin()
    .from("settings")
    .upsert({ key: "availability", value, updated_at: new Date().toISOString() });
  if (error) throw new Error(error.message);
}

function overlaps(aStart: number, aEnd: number, bStart: number, bEnd: number) {
  return aStart < bEnd && aEnd > bStart;
}

async function bookedIntervals(fromIso: string, toIso: string) {
  const { data, error } = await supabaseAdmin()
    .from("bookings")
    .select("start_ts, end_ts")
    .in("status", ["pending", "confirmed"])
    .lt("start_ts", toIso)
    .gt("end_ts", fromIso);
  if (error) throw new Error(error.message);
  return (data ?? []).map((b) => ({
    start: new Date(b.start_ts).getTime(),
    end: new Date(b.end_ts).getTime(),
  }));
}

/** All bookable 30-min slot starts (UTC ISO) for the next two weeks. */
export async function computeSlots(): Promise<string[]> {
  const avail = await getAvailability();
  const now = Date.now();
  const windowStart = new Date(now).toISOString();
  const windowEnd = new Date(now + WINDOW_DAYS * 864e5).toISOString();

  const busy: BusyInterval[] = await freeBusy(windowStart, windowEnd);
  const busyMs = busy.map((b) => ({
    start: new Date(b.start).getTime(),
    end: new Date(b.end).getTime(),
  }));
  const taken = await bookedIntervals(windowStart, windowEnd);

  const slots: string[] = [];
  let day = todayInZone(avail.timezone);
  for (let i = 0; i < WINDOW_DAYS; i++, day = addDays(day, 1)) {
    const hours = avail.hours[weekdayKey(day)];
    if (!hours?.enabled) continue;
    const [sh, sm] = hours.start.split(":").map(Number);
    const [eh, em] = hours.end.split(":").map(Number);
    const dayStart = zonedTimeToUtc(day.y, day.m, day.d, sh, sm, avail.timezone).getTime();
    const dayEnd = zonedTimeToUtc(day.y, day.m, day.d, eh, em, avail.timezone).getTime();
    for (let t = dayStart; t + SLOT_MINUTES * 60_000 <= dayEnd; t += SLOT_MINUTES * 60_000) {
      const end = t + SLOT_MINUTES * 60_000;
      if (t < now + LEAD_TIME_MS) continue;
      if (busyMs.some((b) => overlaps(t, end, b.start, b.end))) continue;
      if (taken.some((b) => overlaps(t, end, b.start, b.end))) continue;
      slots.push(new Date(t).toISOString());
    }
  }
  return slots;
}

/** True when this exact slot is currently offerable (used to validate submits). */
export async function isSlotAvailable(startIso: string): Promise<boolean> {
  const start = new Date(startIso).getTime();
  if (Number.isNaN(start)) return false;
  const slots = await computeSlots();
  return slots.includes(new Date(start).toISOString());
}

export function newApprovalToken() {
  return randomBytes(32).toString("hex");
}

export function tokensMatch(a: string, b: string) {
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  return ba.length === bb.length && timingSafeEqual(ba, bb);
}

export async function expireStalePending() {
  const cutoff = new Date(Date.now() - PENDING_EXPIRY_DAYS * 864e5).toISOString();
  await supabaseAdmin()
    .from("bookings")
    .update({ status: "expired" })
    .eq("status", "pending")
    .lt("created_at", cutoff);
}

export type BookingRow = {
  id: string;
  visitor_name: string;
  visitor_email: string;
  visitor_tz: string;
  note: string | null;
  mode: "meet" | "in_person";
  start_ts: string;
  end_ts: string;
  status: string;
  approval_token: string;
  gcal_event_id: string | null;
  created_at: string;
};

function fmtInZone(iso: string, tz: string) {
  try {
    return new Intl.DateTimeFormat("en-GB", {
      timeZone: tz,
      dateStyle: "full",
      timeStyle: "short",
    }).format(new Date(iso));
  } catch {
    return new Date(iso).toUTCString();
  }
}

export async function notifyAdminOfBooking(b: BookingRow) {
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const me = process.env.NABIL_EMAIL;
  if (!me) throw new Error("NABIL_EMAIL is not set");
  const avail = await getAvailability();
  const link = (action: "approve" | "decline") =>
    `${site}/api/booking/decide?id=${b.id}&token=${b.approval_token}&action=${action}`;
  const html = emailShell(
    "New coffee request!",
    `<p><b>${b.visitor_name}</b> (${b.visitor_email}) wants a 30-min ${
      b.mode === "meet" ? "Google Meet" : "in-person"
    } coffee.</p>
     <p><b>${fmtInZone(b.start_ts, avail.timezone)}</b> (${avail.timezone})</p>
     ${b.note ? `<p style="background:#fff8f0;border-radius:8px;padding:10px">“${b.note}”</p>` : ""}
     <p style="margin-top:20px">
       <a href="${link("approve")}" style="background:#2e7d32;color:#fff;padding:10px 22px;border-radius:8px;text-decoration:none;font-weight:bold">✔ Approve</a>
       &nbsp;&nbsp;
       <a href="${link("decline")}" style="background:#b3261e;color:#fff;padding:10px 22px;border-radius:8px;text-decoration:none;font-weight:bold">✖ Decline</a>
     </p>
     <p style="font-size:12px;color:#ad7a45">Also manageable in the admin portal → Bookings.</p>`,
  );
  await sendGmail(
    buildMime({ to: me, subject: `☕ Coffee request from ${b.visitor_name}`, html }),
  );
}

export type DecisionResult = { ok: boolean; title: string; message: string };

/**
 * Core approve/decline logic, shared by the one-click email links and the
 * admin portal buttons.
 */
export async function decideBooking(
  id: string,
  action: "approve" | "decline",
  token: string | null, // null → already-authenticated admin
): Promise<DecisionResult> {
  const db = supabaseAdmin();
  await expireStalePending();

  const { data } = await db.from("bookings").select("*").eq("id", id).maybeSingle();
  const b = data as BookingRow | null;
  if (!b) return { ok: false, title: "Not found", message: "This booking does not exist." };
  if (token !== null && !tokensMatch(token, b.approval_token)) {
    return { ok: false, title: "Invalid link", message: "This approval link is not valid." };
  }
  if (b.status !== "pending") {
    return {
      ok: false,
      title: "Already handled",
      message: `This booking is already ${b.status}.`,
    };
  }

  if (action === "decline") {
    await db.from("bookings").update({ status: "declined" }).eq("id", b.id);
    const html = emailShell(
      "About your coffee with Nabil",
      `<p>Hi ${b.visitor_name},</p>
       <p>Unfortunately that time slot doesn't work out — sorry! ☕</p>
       <p>Please pick another slot any time: <a href="${process.env.NEXT_PUBLIC_SITE_URL}">${process.env.NEXT_PUBLIC_SITE_URL}</a></p>`,
    );
    await sendGmail(buildMime({ to: b.visitor_email, subject: "☕ Let's find another time", html }));
    return { ok: true, title: "Declined", message: `Declined — ${b.visitor_name} was invited to pick another slot.` };
  }

  // approve: the slot may have filled since the request came in
  const busy = await freeBusy(b.start_ts, b.end_ts);
  const { data: clash } = await db
    .from("bookings")
    .select("id")
    .eq("status", "confirmed")
    .lt("start_ts", b.end_ts)
    .gt("end_ts", b.start_ts)
    .neq("id", b.id);
  if (busy.length > 0 || (clash ?? []).length > 0) {
    return {
      ok: false,
      title: "Slot no longer free",
      message:
        "That slot has been taken in the meantime. Decline the request so the visitor can pick a new time.",
    };
  }

  const avail = await getAvailability();
  const location =
    b.mode === "in_person" ? avail.location || "Copenhagen (exact spot shared by email)" : undefined;

  const { eventId, meetLink } = await createCalendarEvent({
    summary: `☕ Coffee: Nabil × ${b.visitor_name}`,
    description: `Booked via Nabil's Café.${b.note ? `\n\nVisitor note: ${b.note}` : ""}`,
    startIso: b.start_ts,
    endIso: b.end_ts,
    attendeeEmail: b.visitor_email,
    withMeet: b.mode === "meet",
    location,
  });

  await db
    .from("bookings")
    .update({ status: "confirmed", gcal_event_id: eventId })
    .eq("id", b.id);

  const whenLocal = fmtInZone(b.start_ts, b.visitor_tz);
  const ics = buildIcs({
    uid: `${b.id}@nabils.cafe`,
    startIso: b.start_ts,
    endIso: b.end_ts,
    summary: "☕ Coffee with Nabil",
    description: meetLink ? `Google Meet: ${meetLink}` : "In-person coffee with Nabil.",
    location: meetLink ?? location,
  });
  const html = emailShell(
    "Coffee confirmed! ✔",
    `<p>Hi ${b.visitor_name}, it's on! ☕</p>
     <p><b>${whenLocal}</b> <span style="color:#ad7a45">(your local time, ${b.visitor_tz})</span></p>
     <p>${
       b.mode === "meet"
         ? meetLink
           ? `Google Meet link: <a href="${meetLink}">${meetLink}</a>`
           : "The Google Meet link is in your calendar invite."
         : `Where: ${location}`
     }</p>
     <p>A Google Calendar invite is on its way too — the attached <b>invite.ics</b> works with Apple Calendar, Outlook and friends.</p>
     <p>See you soon! — Nabil ✨</p>`,
  );
  await sendGmail(
    buildMime({
      to: b.visitor_email,
      subject: "☕ Confirmed: coffee with Nabil",
      html,
      ics: { filename: "invite.ics", content: ics },
    }),
  );

  return {
    ok: true,
    title: "Approved ✔",
    message: `Confirmed! Calendar invite + confirmation email sent to ${b.visitor_email}.`,
  };
}

export { googleConfigured };
