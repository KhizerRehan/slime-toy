/**
 * Critically-ish damped spring for the squish depth. Advances one step toward
 * `target` and returns the new {value, velocity}. Pure — easy to reason about
 * and to unit test without a WebGL context.
 */
export interface SpringState {
  value: number;
  velocity: number;
}

export function stepSpring(
  state: SpringState,
  target: number,
  stiffness: number,
  damping: number,
  dt: number
): SpringState {
  // Clamp dt so a hitched frame can't explode the spring.
  const step = Math.min(dt, 1 / 30);
  const accel = (target - state.value) * stiffness - state.velocity * damping;
  const velocity = state.velocity + accel * step;
  const value = state.value + velocity * step;
  return { value, velocity };
}

/** Map the 0..1 "jiggle" slider to stiffness/damping. Higher = snappier, less wobble. */
export function jiggleToSpring(jiggle: number): { stiffness: number; damping: number } {
  const stiffness = 80 + jiggle * 220; // 80..300
  const damping = 6 + jiggle * 10; // 6..16
  return { stiffness, damping };
}
