/** Client-safe booking types (lib/booking.ts itself is server-only). */
export type DayKey = "mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun";

export type Availability = {
  timezone: string;
  location: string;
  hours: Record<DayKey, { enabled: boolean; start: string; end: string }>;
};
