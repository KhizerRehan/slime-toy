/** User-tweakable slime look + feel. Bound to the control panel. */
export interface SlimeSettings {
  /** Hex base color. */
  color: string;
  /** 0 = matte, 1 = mirror-gloss. Maps to inverse roughness + clearcoat. */
  gloss: number;
  /** 0 = none, 1 = max sparkle. */
  glitter: number;
  /** 0 = opaque, 1 = jelly see-through. Maps to transmission. */
  translucency: number;
  /** Spring stiffness for the squish jiggle. Higher = snappier. */
  jiggle: number;
}

export const DEFAULT_SETTINGS: SlimeSettings = {
  color: "#5ce1a6",
  gloss: 0.85,
  glitter: 0.5,
  translucency: 0.55,
  jiggle: 0.5,
};

export const COLOR_SWATCHES = [
  "#5ce1a6", // mint
  "#ff7ad5", // bubblegum
  "#7aa2ff", // sky
  "#ffd166", // lemon
  "#b388ff", // grape
  "#ff8a5c", // coral
];
