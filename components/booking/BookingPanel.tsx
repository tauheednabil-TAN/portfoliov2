"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useScene } from "@/components/scene/SceneProvider";

type Step = "mode" | "slot" | "details" | "done";
type Mode = "meet" | "in_person";

const visitorTz = () =>
  Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";

const inputCls =
  "w-full rounded-xl border border-white/10 bg-black/40 px-4 py-2.5 text-sm text-stone-100 placeholder-stone-500 outline-none transition-colors duration-150 focus:border-amber-glow/50 focus:ring-1 focus:ring-amber-glow/30";

/**
 * "Let's have a coffee" sheet. Opens via useScene().openBooking() (header,
 * chat pill, or /#coffee). Success → celebrate scene.
 */
export function BookingPanel() {
  const { bookingOpen, closeBooking, setScene } = useScene();
  const reduce = useReducedMotion();
  const [step, setStep] = useState<Step>("mode");
  const [mode, setMode] = useState<Mode>("meet");
  const [slots, setSlots] = useState<string[] | null>(null);
  const [slotsError, setSlotsError] = useState<string | null>(null);
  const [slot, setSlot] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [note, setNote] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!bookingOpen || slots !== null) return;
    fetch("/api/booking/slots")
      .then(async (res) => {
        if (!res.ok) {
          const data = (await res.json().catch(() => ({}))) as { error?: string };
          throw new Error(data.error ?? "Could not load availability.");
        }
        return res.json() as Promise<{ slots: string[] }>;
      })
      .then((data) => setSlots(data.slots))
      .catch((err: Error) => setSlotsError(err.message));
  }, [bookingOpen, slots]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") close();
    }
    if (bookingOpen) window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bookingOpen]);

  const slotsByDay = useMemo(() => {
    if (!slots) return [];
    const tz = visitorTz();
    const dayFmt = new Intl.DateTimeFormat("en-GB", {
      timeZone: tz,
      weekday: "short",
      day: "numeric",
      month: "short",
    });
    const timeFmt = new Intl.DateTimeFormat("en-GB", {
      timeZone: tz,
      hour: "2-digit",
      minute: "2-digit",
    });
    const groups = new Map<string, { iso: string; label: string }[]>();
    for (const iso of slots) {
      const d = new Date(iso);
      const day = dayFmt.format(d);
      if (!groups.has(day)) groups.set(day, []);
      groups.get(day)!.push({ iso, label: timeFmt.format(d) });
    }
    return [...groups.entries()];
  }, [slots]);

  function close() {
    closeBooking();
    setStep("mode");
    setError(null);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy || !slot) return;
    setBusy(true);
    setError(null);
    const res = await fetch("/api/booking", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, note, mode, start: slot, tz: visitorTz(), website }),
    });
    setBusy(false);
    if (res.ok) {
      setStep("done");
      setScene("celebrate");
    } else {
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      setError(data.error ?? "Something went wrong — try again?");
      if (res.status === 409) setSlots(null);
    }
  }

  return (
    <AnimatePresence>
      {bookingOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          role="dialog"
          aria-modal="true"
          aria-label="Book a coffee with Nabil"
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm sm:items-center"
          onClick={(e) => e.target === e.currentTarget && close()}
        >
          <motion.div
            initial={reduce ? { opacity: 0 } : { y: 48, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={reduce ? { opacity: 0 } : { y: 32, opacity: 0 }}
            transition={{ type: "spring", bounce: 0, duration: 0.35 }}
            className="max-h-[85dvh] w-full overflow-y-auto rounded-t-3xl border border-white/10 bg-zinc-900/95 p-6 text-stone-100 shadow-2xl backdrop-blur-2xl sm:max-w-lg sm:rounded-3xl"
          >
            <div className="flex items-start justify-between">
              <h2 className="text-lg font-semibold tracking-tight">
                {step === "done" ? "Request sent! 🎉" : "Coffee with Nabil ☕"}
              </h2>
              <button
                onClick={close}
                aria-label="Close"
                className="-mr-1 -mt-1 cursor-pointer rounded-full px-2.5 py-0.5 text-xl text-stone-400 transition-colors duration-150 hover:bg-white/5 hover:text-stone-200"
              >
                ×
              </button>
            </div>

            {step === "mode" && (
              <div className="mt-4">
                <p className="text-sm text-stone-400">
                  30 minutes, on the house. How do you take it?
                </p>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {(
                    [
                      { key: "meet", icon: "🎥", label: "Google Meet", sub: "video call, anywhere" },
                      { key: "in_person", icon: "🏙️", label: "In person", sub: "Copenhagen" },
                    ] as const
                  ).map((m) => (
                    <button
                      key={m.key}
                      onClick={() => {
                        setMode(m.key);
                        setStep("slot");
                      }}
                      className="cursor-pointer rounded-2xl border border-white/10 bg-white/[0.04] p-4 text-left transition-all duration-150 hover:border-amber-glow/40 hover:bg-white/[0.07] active:scale-[0.98]"
                    >
                      <span className="text-2xl">{m.icon}</span>
                      <p className="mt-1.5 font-semibold text-stone-100">{m.label}</p>
                      <p className="text-xs text-stone-500">{m.sub}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {step === "slot" && (
              <div className="mt-4">
                <p className="text-sm text-stone-400">
                  Pick a time — shown in <b className="text-stone-200">your</b> timezone ({visitorTz()}).
                </p>
                {slotsError && <p className="mt-3 text-sm text-red-400">{slotsError}</p>}
                {!slots && !slotsError && (
                  <p className="mt-3 animate-pulse text-sm text-stone-500">Checking the calendar… ☕</p>
                )}
                {slots && slots.length === 0 && (
                  <p className="mt-3 text-sm text-stone-400">
                    No free slots in the next two weeks — check back soon!
                  </p>
                )}
                <div className="mt-3 max-h-72 space-y-3 overflow-y-auto pr-1">
                  {slotsByDay.map(([day, times]) => (
                    <div key={day}>
                      <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                        {day}
                      </p>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {times.map((t) => (
                          <button
                            key={t.iso}
                            onClick={() => {
                              setSlot(t.iso);
                              setStep("details");
                            }}
                            className="cursor-pointer rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-sm text-stone-200 transition-all duration-150 hover:border-amber-glow/50 hover:bg-amber-glow/10 active:scale-[0.97]"
                          >
                            {t.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
                <button
                  onClick={() => setStep("mode")}
                  className="mt-4 cursor-pointer text-sm text-stone-500 underline-offset-2 hover:text-stone-300 hover:underline"
                >
                  ← back
                </button>
              </div>
            )}

            {step === "details" && slot && (
              <form onSubmit={submit} className="mt-4 space-y-3">
                <p className="rounded-xl border border-white/[0.06] bg-white/[0.04] p-3 text-sm text-stone-200">
                  {mode === "meet" ? "🎥 Google Meet" : "🏙️ In person, Copenhagen"} ·{" "}
                  <b>
                    {new Intl.DateTimeFormat("en-GB", {
                      dateStyle: "full",
                      timeStyle: "short",
                      timeZone: visitorTz(),
                    }).format(new Date(slot))}
                  </b>
                </p>
                <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" required maxLength={100} className={inputCls} />
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Your email" required maxLength={200} className={inputCls} />
                <textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="What do you want to chat about? (optional)" maxLength={500} rows={3} className={inputCls} />
                {/* honeypot — humans never see it */}
                <input
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  name="website"
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  className="hidden"
                />
                {error && <p className="text-sm text-red-400">{error}</p>}
                <div className="flex items-center gap-3 pt-1">
                  <button
                    type="submit"
                    disabled={busy || !name.trim() || !email.trim()}
                    className="cursor-pointer rounded-xl bg-amber-glow px-6 py-2.5 text-sm font-semibold text-espresso transition-transform duration-100 active:scale-[0.97] disabled:cursor-default disabled:opacity-40"
                  >
                    {busy ? "Sending… ☕" : "Request coffee ☕"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep("slot")}
                    className="cursor-pointer text-sm text-stone-500 underline-offset-2 hover:text-stone-300 hover:underline"
                  >
                    ← back
                  </button>
                </div>
              </form>
            )}

            {step === "done" && (
              <div className="mt-4">
                <p className="text-stone-300">
                  Request sent! You&apos;ll get a confirmation email once Nabil approves ☕
                </p>
                <button
                  onClick={close}
                  className="mt-5 cursor-pointer rounded-xl bg-amber-glow px-6 py-2.5 text-sm font-semibold text-espresso transition-transform duration-100 active:scale-[0.97]"
                >
                  Back to the café
                </button>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** Small client button that opens the booking sheet (usable from server pages). */
export function BookingLauncher({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const { openBooking } = useScene();
  return (
    <button onClick={openBooking} className={className}>
      {children}
    </button>
  );
}
