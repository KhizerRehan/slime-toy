import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import {
  createSlimeUniforms,
  makeSlimeMaterial,
} from "./slimeMaterial";
import { jiggleToSpring, stepSpring, type SpringState } from "./spring";
import type { SlimeSettings } from "./types";

const PRESS_DEPTH = 0.6; // how deep a grab pushes in

interface SlimeBlobProps {
  settings: SlimeSettings;
}

/**
 * The squishy slime ball. Grab + drag to dent it; release and it springs back.
 * All per-frame work mutates uniforms/material directly — no React re-render.
 */
export function SlimeBlob({ settings }: SlimeBlobProps) {
  const uniforms = useMemo(() => createSlimeUniforms(), []);
  const material = useMemo(() => makeSlimeMaterial(uniforms), [uniforms]);
  const meshRef = useRef<THREE.Mesh>(null);

  // Squish state lives in refs so it survives frames without re-rendering.
  const pressing = useRef(false);
  const spring = useRef<SpringState>({ value: 0, velocity: 0 });
  const targetDepth = useRef(0);

  const grab = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation(); // keep OrbitControls from also rotating
    pressing.current = true;
    targetDepth.current = PRESS_DEPTH;
    uniforms.uDentPoint.value.copy(e.point);
    (e.target as Element)?.setPointerCapture?.(e.pointerId);
  };

  const move = (e: ThreeEvent<PointerEvent>) => {
    if (!pressing.current) return;
    e.stopPropagation();
    uniforms.uDentPoint.value.copy(e.point);
  };

  const release = () => {
    pressing.current = false;
    targetDepth.current = 0;
  };

  useFrame((_, delta) => {
    uniforms.uTime.value += delta;

    const { stiffness, damping } = jiggleToSpring(settings.jiggle);
    spring.current = stepSpring(
      spring.current,
      targetDepth.current,
      stiffness,
      damping,
      delta
    );
    uniforms.uDentDepth.value = spring.current.value;
    uniforms.uGlitter.value = settings.glitter;

    // Reflect look settings onto the material.
    material.color.set(settings.color);
    material.attenuationColor.set(settings.color);
    material.roughness = 0.04 + (1 - settings.gloss) * 0.5;
    material.clearcoat = settings.gloss;
    // Cap transmission so the jelly stays visible, never full clear glass.
    material.transmission = settings.translucency * 0.75;
    material.thickness = 0.6 + settings.translucency * 1.8;
  });

  return (
    <mesh
      ref={meshRef}
      material={material}
      onPointerDown={grab}
      onPointerMove={move}
      onPointerUp={release}
      onPointerOut={release}
    >
      <icosahedronGeometry args={[1.3, 32]} />
    </mesh>
  );
}
