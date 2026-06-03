import { describe, expect, it } from "vitest";
import { jiggleToSpring, stepSpring, type SpringState } from "./spring";

describe("stepSpring", () => {
  it("moves toward the target", () => {
    const start: SpringState = { value: 0, velocity: 0 };
    const next = stepSpring(start, 1, 200, 12, 1 / 60);
    expect(next.value).toBeGreaterThan(0);
    expect(next.value).toBeLessThanOrEqual(1);
  });

  it("settles at the target after many steps", () => {
    let s: SpringState = { value: 0, velocity: 0 };
    for (let i = 0; i < 600; i++) s = stepSpring(s, 1, 200, 14, 1 / 60);
    expect(s.value).toBeCloseTo(1, 1);
    expect(Math.abs(s.velocity)).toBeLessThan(0.01);
  });

  it("clamps large dt so it cannot explode", () => {
    const start: SpringState = { value: 0, velocity: 0 };
    const huge = stepSpring(start, 1, 300, 16, 5); // 5s frame
    expect(Number.isFinite(huge.value)).toBe(true);
    expect(Math.abs(huge.value)).toBeLessThan(2);
  });
});

describe("jiggleToSpring", () => {
  it("higher jiggle gives higher stiffness", () => {
    expect(jiggleToSpring(1).stiffness).toBeGreaterThan(jiggleToSpring(0).stiffness);
  });
});
