"use client";

import { SCENE_STATES } from "@/lib/scene/states";
import { useScene } from "./SceneProvider";

/**
 * Dev-only panel to exercise every scene state and eyeball the crossfades.
 * Removed automatically from production builds.
 */
export function StateSwitcher() {
  const { state, setScene, motionOk } = useScene();
  if (process.env.NODE_ENV !== "development") return null;
  return (
    <div className="absolute bottom-3 left-3 z-30 max-w-[calc(100%-1.5rem)] rounded-2xl bg-black/60 p-2 backdrop-blur">
      <p className="px-1 pb-1 text-[10px] uppercase tracking-wider text-cream/70">
        scene test panel (dev) · motion: {motionOk ? "on" : "posters only"}
      </p>
      <div className="flex flex-wrap gap-1">
        {SCENE_STATES.map((s) => (
          <button
            key={s}
            onClick={() => setScene(s)}
            className={`cursor-pointer rounded-full px-2.5 py-1 text-xs transition-colors ${
              s === state
                ? "bg-amber-glow font-bold text-espresso"
                : "bg-white/15 text-cream hover:bg-white/30"
            }`}
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}
