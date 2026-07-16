export const SCENE_STATES = [
  "welcome",
  "idle",
  "listening",
  "thinking",
  "talking",
  "coffee_invite",
  "celebrate",
  "confused",
] as const;

export type SceneState = (typeof SCENE_STATES)[number];

/** Which state is most likely to follow — used to preload the next video. */
export const NEXT_LIKELY: Record<SceneState, SceneState> = {
  welcome: "idle",
  idle: "listening",
  listening: "thinking",
  thinking: "talking",
  talking: "idle",
  coffee_invite: "celebrate",
  celebrate: "idle",
  confused: "idle",
};

export const STATE_LABELS: Record<SceneState, string> = {
  welcome: "Waving hello",
  idle: "Sipping coffee",
  listening: "Leaning in",
  thinking: "Pondering",
  talking: "Explaining",
  coffee_invite: "Raising a mug",
  celebrate: "Thumbs up",
  confused: "Head-scratch",
};

/** Placeholder gradient per state so missing assets are obvious but pretty. */
export const STATE_TINTS: Record<SceneState, [string, string]> = {
  welcome: ["#8d5e32", "#4e311c"],
  idle: ["#6d4626", "#351f12"],
  listening: ["#ad7a45", "#4e311c"],
  thinking: ["#5b4a6b", "#2b2233"],
  talking: ["#8d5e32", "#6d4626"],
  coffee_invite: ["#a3652c", "#552f10"],
  celebrate: ["#b07a2a", "#6d4626"],
  confused: ["#67553f", "#33291d"],
};

export function scenePaths(state: SceneState) {
  return {
    video: `/scene/${state}.mp4`,
    poster: `/scene/${state}.jpg`,
  };
}
