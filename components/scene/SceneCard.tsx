"use client";

import { SceneBackground } from "./SceneBackground";
import { SpeechBubble } from "./SpeechBubble";
import { StateSwitcher } from "./StateSwitcher";
import { useScene } from "./SceneProvider";

/**
 * The stage: Nabil's video scene inside a cinematic glass card, with the
 * comic bubble anchored near his head. The chat drives the bubble content.
 */
export function SceneCard() {
  const { state, bubble } = useScene();
  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-3xl border border-white/10 bg-zinc-950 shadow-[0_24px_60px_-16px_rgba(0,0,0,0.8)]">
      <SceneBackground />
      {/* soft vignette so overlays stay legible over the bright video */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-black/10"
      />
      {bubble.text && (
        <SpeechBubble
          key={`${state}-${bubble.text.slice(0, 24)}`}
          variant={bubble.variant}
          className="left-[4%] top-[6%] max-w-[62%] sm:max-w-[46%]"
        >
          <span className="block max-h-28 overflow-y-auto text-sm sm:max-h-36 sm:text-base">
            {bubble.text}
          </span>
        </SpeechBubble>
      )}
      <StateSwitcher />
    </div>
  );
}
