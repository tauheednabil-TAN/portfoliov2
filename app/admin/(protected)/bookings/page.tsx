"use client";

import { useCallback, useEffect, useState } from "react";
import type { Availability, DayKey } from "@/lib/booking-types";

type Booking = {
  id: string;
  visitor_name: string;
  visitor_email: string;
  visitor_tz: string;
  note: string | null;
  mode: "meet" | "in_person";
  start_ts: string;
  status: string;
  created_at: string;
};

const DAYS: DayKey[] = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];

export default function BookingsAdminPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [avail, setAvail] = useState<Availability | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    const [bRes, sRes] = await Promise.all([
      fetch("/api/admin/bookings"),
      fetch("/api/admin/settings"),
    ]);
    if (bRes.ok) setBookings(((await bRes.json()) as { bookings: Booking[] }).bookings);
    else setStatus("Could not load bookings (check Supabase env + migration 0002).");
    if (sRes.ok) setAvail(((await sRes.json()) as { availability: Availability }).availability);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function decide(id: string, action: "approve" | "decline") {
    setBusyId(id);
    setStatus(action === "approve" ? "Approving — creating calendar event + emails…" : "Declining…");
    const res = await fetch("/api/admin/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, action }),
    });
    const data = (await res.json()) as { message?: string; error?: string };
    setStatus(data.message ?? data.error ?? null);
    setBusyId(null);
    void load();
  }

  async function saveAvail() {
    if (!avail) return;
    const res = await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ availability: avail }),
    });
    setStatus(res.ok ? "Availability saved ✔" : `Error: ${((await res.json()) as { error?: string }).error}`);
  }

  const fmt = (iso: string, tz?: string) =>
    new Intl.DateTimeFormat("en-GB", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: tz ?? avail?.timezone ?? "Europe/Copenhagen",
    }).format(new Date(iso));

  const pending = bookings.filter((b) => b.status === "pending");
  const others = bookings.filter((b) => b.status !== "pending");

  return (
    <main>
      <h1 className="font-display text-2xl font-bold text-cafe-800">Bookings ☕</h1>
      {status && <p className="mt-2 rounded-lg bg-amber-glow/20 px-3 py-2 text-sm text-cafe-800">{status}</p>}

      <h2 className="mt-6 font-semibold text-cafe-800">Pending ({pending.length})</h2>
      <div className="mt-2 space-y-3">
        {pending.map((b) => (
          <div key={b.id} className="rounded-2xl border border-cafe-200 bg-white p-4 shadow-sm">
            <p className="font-semibold text-cafe-800">
              {b.visitor_name} <span className="font-normal text-cafe-500">· {b.visitor_email}</span>
            </p>
            <p className="mt-1 text-sm text-cafe-700">
              {b.mode === "meet" ? "🎥 Google Meet" : "🏙️ In person"} · <b>{fmt(b.start_ts)}</b>{" "}
              <span className="text-cafe-500">(your tz)</span>
            </p>
            {b.note && <p className="mt-2 rounded-lg bg-cafe-50 p-2 text-sm text-cafe-700">“{b.note}”</p>}
            <div className="mt-3 flex gap-2">
              <button
                onClick={() => decide(b.id, "approve")}
                disabled={busyId === b.id}
                className="cursor-pointer rounded-lg bg-green-700 px-4 py-1.5 text-sm font-semibold text-white hover:bg-green-800 disabled:opacity-50"
              >
                ✔ Approve
              </button>
              <button
                onClick={() => decide(b.id, "decline")}
                disabled={busyId === b.id}
                className="cursor-pointer rounded-lg bg-red-700 px-4 py-1.5 text-sm font-semibold text-white hover:bg-red-800 disabled:opacity-50"
              >
                ✖ Decline
              </button>
            </div>
          </div>
        ))}
        {pending.length === 0 && <p className="text-sm text-cafe-500">Nothing pending. ☕</p>}
      </div>

      <h2 className="mt-8 font-semibold text-cafe-800">History</h2>
      <div className="mt-2 space-y-2">
        {others.map((b) => (
          <p key={b.id} className="rounded-xl border border-cafe-200 bg-white px-4 py-2 text-sm text-cafe-700">
            <span
              className={`mr-2 inline-block rounded-full px-2 py-0.5 text-xs font-bold ${
                b.status === "confirmed"
                  ? "bg-green-100 text-green-800"
                  : b.status === "declined"
                    ? "bg-red-100 text-red-700"
                    : "bg-cafe-100 text-cafe-600"
              }`}
            >
              {b.status}
            </span>
            {b.visitor_name} · {fmt(b.start_ts)} · {b.mode === "meet" ? "Meet" : "in person"}
          </p>
        ))}
        {others.length === 0 && <p className="text-sm text-cafe-500">No history yet.</p>}
      </div>

      {avail && (
        <section className="mt-10 rounded-2xl border border-cafe-200 bg-white p-5 shadow-sm">
          <h2 className="font-semibold text-cafe-800">Availability hours</h2>
          <p className="mt-1 text-xs text-cafe-500">
            Timezone: {avail.timezone} — visitors see slots in their own timezone.
          </p>
          <div className="mt-3 space-y-2">
            {DAYS.map((d) => (
              <div key={d} className="flex items-center gap-3 text-sm">
                <label className="flex w-20 cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={avail.hours[d].enabled}
                    onChange={(e) =>
                      setAvail({
                        ...avail,
                        hours: { ...avail.hours, [d]: { ...avail.hours[d], enabled: e.target.checked } },
                      })
                    }
                  />
                  <span className="uppercase text-cafe-700">{d}</span>
                </label>
                <input
                  type="time"
                  value={avail.hours[d].start}
                  disabled={!avail.hours[d].enabled}
                  onChange={(e) =>
                    setAvail({
                      ...avail,
                      hours: { ...avail.hours, [d]: { ...avail.hours[d], start: e.target.value } },
                    })
                  }
                  className="rounded border border-cafe-300 px-2 py-1 disabled:opacity-40"
                />
                <span className="text-cafe-500">→</span>
                <input
                  type="time"
                  value={avail.hours[d].end}
                  disabled={!avail.hours[d].enabled}
                  onChange={(e) =>
                    setAvail({
                      ...avail,
                      hours: { ...avail.hours, [d]: { ...avail.hours[d], end: e.target.value } },
                    })
                  }
                  className="rounded border border-cafe-300 px-2 py-1 disabled:opacity-40"
                />
              </div>
            ))}
          </div>
          <label className="mt-4 block text-sm text-cafe-700">
            In-person location (shown in confirmations)
            <input
              value={avail.location}
              onChange={(e) => setAvail({ ...avail, location: e.target.value })}
              placeholder="e.g. Coffee Collective, Godthåbsvej 34B, Frederiksberg"
              className="mt-1 w-full rounded-lg border border-cafe-300 px-3 py-2 text-sm"
            />
          </label>
          <button
            onClick={saveAvail}
            className="mt-4 cursor-pointer rounded-lg bg-cafe-700 px-5 py-2 text-sm font-semibold text-cream hover:bg-cafe-800"
          >
            Save availability
          </button>
        </section>
      )}
    </main>
  );
}
