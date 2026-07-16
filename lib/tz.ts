import "server-only";

/**
 * Convert a wall-clock time in an IANA timezone to a UTC Date (DST-safe,
 * no dependencies). Two fixed-point iterations always converge for real
 * timezones.
 */
export function zonedTimeToUtc(
  y: number,
  month: number,
  d: number,
  h: number,
  min: number,
  timeZone: string,
): Date {
  const target = Date.UTC(y, month - 1, d, h, min);
  let ts = target;
  for (let i = 0; i < 2; i++) {
    const parts = Object.fromEntries(
      new Intl.DateTimeFormat("en-US", {
        timeZone,
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      })
        .formatToParts(new Date(ts))
        .map((p) => [p.type, p.value]),
    );
    const asUtc = Date.UTC(
      Number(parts.year),
      Number(parts.month) - 1,
      Number(parts.day),
      parts.hour === "24" ? 0 : Number(parts.hour),
      Number(parts.minute),
      Number(parts.second),
    );
    ts += target - asUtc;
  }
  return new Date(ts);
}

/** Today's calendar date (y, m, d) as seen in the given timezone. */
export function todayInZone(timeZone: string): {
  y: number;
  m: number;
  d: number;
} {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    })
      .formatToParts(new Date())
      .map((p) => [p.type, p.value]),
  );
  return { y: Number(parts.year), m: Number(parts.month), d: Number(parts.d ?? parts.day) };
}

/** Add days to a plain calendar date. */
export function addDays(
  date: { y: number; m: number; d: number },
  days: number,
): { y: number; m: number; d: number } {
  const t = new Date(Date.UTC(date.y, date.m - 1, date.d + days));
  return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() };
}

/** Weekday key ("mon"…"sun") for a calendar date. */
export function weekdayKey(date: { y: number; m: number; d: number }) {
  const keys = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"] as const;
  return keys[new Date(Date.UTC(date.y, date.m - 1, date.d)).getUTCDay()];
}
