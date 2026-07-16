"use client";

import { motion, useReducedMotion } from "framer-motion";

type BubbleProps = {
  children: React.ReactNode;
  variant?: "speech" | "thought";
  /** absolute-positioning classes from the parent (anchor near the head) */
  className?: string;
};

/**
 * Comic speech bubble / thought cloud, rendered as an HTML overlay (never
 * baked into the scene art). Pops in with a springy comic entrance.
 */
export function SpeechBubble({
  children,
  variant = "speech",
  className = "",
}: BubbleProps) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.4, rotate: -4 }}
      animate={reduce ? { opacity: 1 } : { opacity: 1, scale: 1, rotate: 0 }}
      transition={{ type: "spring", stiffness: 420, damping: 22 }}
      className={`pointer-events-none absolute z-10 ${className}`}
    >
      <div className="relative max-w-[16rem] sm:max-w-xs">
        {/* halftone offset layer */}
        <div
          aria-hidden
          className={`absolute inset-0 translate-x-1.5 translate-y-2 ${
            variant === "speech" ? "rounded-[1.6rem]" : "rounded-[2.2rem]"
          }`}
          style={{
            backgroundImage:
              "radial-gradient(circle, rgba(43,27,18,0.55) 1.4px, transparent 1.5px)",
            backgroundSize: "7px 7px",
          }}
        />
        {/* bubble body */}
        <div
          className={`relative border-[3px] border-espresso bg-white px-5 py-3 text-center font-display text-lg font-bold leading-snug text-espresso shadow-md ${
            variant === "speech" ? "rounded-[1.6rem]" : "rounded-[2.2rem]"
          }`}
        >
          {children}
        </div>
        {variant === "speech" ? (
          <div
            aria-hidden
            className="absolute -bottom-2.5 left-8 h-5 w-5 rotate-45 border-b-[3px] border-r-[3px] border-espresso bg-white"
          />
        ) : (
          <div aria-hidden className="absolute -bottom-6 left-6 flex flex-col gap-1">
            <span className="ml-2 block h-3.5 w-3.5 rounded-full border-[3px] border-espresso bg-white" />
            <span className="block h-2 w-2 rounded-full border-2 border-espresso bg-white" />
          </div>
        )}
      </div>
    </motion.div>
  );
}
