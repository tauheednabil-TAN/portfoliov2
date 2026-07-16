"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import type { SceneState } from "@/lib/scene/states";

export type Bubble = { text: string; variant: "speech" | "thought" };

const GREETING: Bubble = {
  text: "Hi, I am Nabil! ☕ Ask me anything about my work ✨",
  variant: "speech",
};

type SceneContextValue = {
  state: SceneState;
  setScene: (next: SceneState) => void;
  /** false → reduced motion / data saver / slow connection: posters only */
  motionOk: boolean;
  /** the comic bubble shown over the scene */
  bubble: Bubble;
  setBubble: (b: Bubble) => void;
  /** booking sheet visibility (openable from header, chat, /#coffee) */
  bookingOpen: boolean;
  openBooking: () => void;
  closeBooking: () => void;
};

const SceneContext = createContext<SceneContextValue | null>(null);

const IDLE_AFTER_MS = 20_000;
/** States that decay to `idle` after inactivity (active flows never decay). */
const IDLE_FROM: readonly SceneState[] = [
  "welcome",
  "talking",
  "celebrate",
  "confused",
];

type NetworkInformation = { saveData?: boolean; effectiveType?: string };

export function SceneProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<SceneState>("welcome");
  const [motionOk, setMotionOk] = useState(true);
  const [bubble, setBubble] = useState<Bubble>(GREETING);
  const [bookingOpen, setBookingOpen] = useState(false);
  const idleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stateRef = useRef(state);
  stateRef.current = state;

  const armIdleTimer = useCallback(() => {
    if (idleTimer.current) clearTimeout(idleTimer.current);
    idleTimer.current = setTimeout(() => {
      if (IDLE_FROM.includes(stateRef.current)) setState("idle");
    }, IDLE_AFTER_MS);
  }, []);

  const setScene = useCallback(
    (next: SceneState) => {
      setState(next);
      armIdleTimer();
    },
    [armIdleTimer],
  );

  const openBooking = useCallback(() => {
    setBookingOpen(true);
    setScene("coffee_invite");
  }, [setScene]);

  const closeBooking = useCallback(() => setBookingOpen(false), []);

  // /simple's "Book a 30-min chat" links to /#coffee
  useEffect(() => {
    if (window.location.hash === "#coffee") openBooking();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    armIdleTimer();
    const onActivity = () => armIdleTimer();
    window.addEventListener("pointerdown", onActivity);
    window.addEventListener("keydown", onActivity);
    return () => {
      if (idleTimer.current) clearTimeout(idleTimer.current);
      window.removeEventListener("pointerdown", onActivity);
      window.removeEventListener("keydown", onActivity);
    };
  }, [armIdleTimer]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const conn = (navigator as Navigator & { connection?: NetworkInformation })
      .connection;
    const update = () =>
      setMotionOk(
        !mq.matches &&
          !conn?.saveData &&
          !["slow-2g", "2g"].includes(conn?.effectiveType ?? ""),
      );
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  return (
    <SceneContext.Provider
      value={{
        state,
        setScene,
        motionOk,
        bubble,
        setBubble,
        bookingOpen,
        openBooking,
        closeBooking,
      }}
    >
      {children}
    </SceneContext.Provider>
  );
}

export function useScene() {
  const ctx = useContext(SceneContext);
  if (!ctx) throw new Error("useScene must be used inside <SceneProvider>");
  return ctx;
}
