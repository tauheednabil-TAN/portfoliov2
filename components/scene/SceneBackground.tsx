"use client";

import { useEffect, useRef, useState } from "react";
import {
  NEXT_LIKELY,
  STATE_LABELS,
  STATE_TINTS,
  scenePaths,
  type SceneState,
} from "@/lib/scene/states";
import { useScene } from "./SceneProvider";

const FADE_MS = 400;

type Layer = { state: SceneState; id: number };

/**
 * Full-viewport background. State changes crossfade (~400 ms) between two
 * stacked layers. Each layer plays the state's looping video (poster
 * fallback); if assets are missing it renders a labeled placeholder so the
 * site is fully buildable before the real art is dropped into /public/scene.
 */
export function SceneBackground() {
  const { state, motionOk } = useScene();
  const [layers, setLayers] = useState<Layer[]>([{ state, id: 0 }]);
  const nextId = useRef(1);

  useEffect(() => {
    setLayers((prev) => {
      if (prev[prev.length - 1].state === state) return prev;
      // keep at most the previous layer + the incoming one
      return [...prev.slice(-1), { state, id: nextId.current++ }];
    });
  }, [state]);

  // drop the old layer once the crossfade is done
  useEffect(() => {
    if (layers.length < 2) return;
    const t = setTimeout(
      () => setLayers((prev) => prev.slice(-1)),
      FADE_MS + 80,
    );
    return () => clearTimeout(t);
  }, [layers]);

  const preloadState = NEXT_LIKELY[state];

  return (
    <div className="absolute inset-0 z-0 overflow-hidden bg-espresso">
      {layers.map((layer, i) => (
        <FadeLayer key={layer.id} fadeIn={i === layers.length - 1 && layer.id !== 0}>
          <SceneMedia state={layer.state} motionOk={motionOk} />
        </FadeLayer>
      ))}
      {motionOk && preloadState !== state && (
        <video
          key={preloadState}
          className="hidden"
          muted
          preload="auto"
          src={scenePaths(preloadState).video}
          aria-hidden
        />
      )}
    </div>
  );
}

function FadeLayer({
  children,
  fadeIn,
}: {
  children: React.ReactNode;
  fadeIn: boolean;
}) {
  const [visible, setVisible] = useState(!fadeIn);
  useEffect(() => {
    if (!fadeIn) return;
    const raf = requestAnimationFrame(() => setVisible(true));
    return () => cancelAnimationFrame(raf);
  }, [fadeIn]);
  return (
    <div
      className="absolute inset-0 transition-opacity ease-in-out"
      style={{ opacity: visible ? 1 : 0, transitionDuration: `${FADE_MS}ms` }}
    >
      {children}
    </div>
  );
}

function SceneMedia({
  state,
  motionOk,
}: {
  state: SceneState;
  motionOk: boolean;
}) {
  const { video, poster } = scenePaths(state);
  const [videoFailed, setVideoFailed] = useState(false);
  const [posterFailed, setPosterFailed] = useState(false);

  if (motionOk && !videoFailed) {
    return (
      <video
        className="h-full w-full object-cover"
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        poster={posterFailed ? undefined : poster}
        src={video}
        onError={() => setVideoFailed(true)}
        onLoadedData={(e) => void e.currentTarget.play().catch(() => {})}
        onPause={(e) => {
          // some browsers pause looping videos to save energy — resume quietly
          const el = e.currentTarget;
          if (!el.ended && document.visibilityState === "visible") {
            void el.play().catch(() => {});
          }
        }}
        aria-hidden
      />
    );
  }

  if (!posterFailed) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- full-bleed poster, no next/image sizing needed
      <img
        className="h-full w-full object-cover"
        src={poster}
        alt=""
        onError={() => setPosterFailed(true)}
        aria-hidden
      />
    );
  }

  return <PlaceholderScene state={state} />;
}

/** Labeled stand-in shown until real assets exist in /public/scene. */
function PlaceholderScene({ state }: { state: SceneState }) {
  const [from, to] = STATE_TINTS[state];
  return (
    <div
      className="flex h-full w-full flex-col items-center justify-center gap-3 text-cream"
      style={{ background: `radial-gradient(ellipse at 60% 35%, ${from}, ${to})` }}
    >
      <span className="animate-pulse text-6xl">☕</span>
      <p className="font-display text-2xl font-bold tracking-wide sm:text-4xl">
        {state}
      </p>
      <p className="text-sm opacity-80">{STATE_LABELS[state]}</p>
      <p className="mt-2 rounded-full bg-black/25 px-4 py-1 text-xs opacity-70">
        placeholder — drop <code>/public/scene/{state}.mp4</code> +{" "}
        <code>{state}.jpg</code> (see ASSET_GUIDE.md)
      </p>
    </div>
  );
}
