import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { Environment, Lightformer, OrbitControls } from "@react-three/drei";
import { SlimeBlob } from "./SlimeBlob";
import type { SlimeSettings } from "./types";

interface SlimeSceneProps {
  settings: SlimeSettings;
}

/** R3F canvas: lights, env reflections, orbit camera, and the blob. */
export function SlimeScene({ settings }: SlimeSceneProps) {
  return (
    <Canvas
      camera={{ position: [0, 0, 4.2], fov: 45 }}
      dpr={[1, 2]}
      gl={{ antialias: true, alpha: true }}
    >
      <color attach="background" args={["#10131a"]} />
      <ambientLight intensity={0.4} />
      <directionalLight position={[3, 4, 5]} intensity={1.2} />
      <directionalLight position={[-4, -2, -3]} intensity={0.5} color="#b388ff" />

      <Suspense fallback={null}>
        <SlimeBlob settings={settings} />

        {/* Procedural env map — built from Lightformers, no network fetch.
            Powers glossy reflections + transmission refraction offline. */}
        <Environment resolution={256}>
          <Lightformer
            form="rect"
            intensity={3}
            position={[0, 3, 3]}
            scale={[6, 4, 1]}
            color="#ffffff"
          />
          <Lightformer
            form="rect"
            intensity={2}
            position={[-4, 1, 2]}
            scale={[4, 4, 1]}
            color="#7aa2ff"
          />
          <Lightformer
            form="circle"
            intensity={2}
            position={[4, -2, 2]}
            scale={[3, 3, 1]}
            color="#ff7ad5"
          />
        </Environment>
      </Suspense>

      {/* Drag empty space to orbit; dragging the blob squishes (stopPropagation). */}
      <OrbitControls
        enablePan={false}
        enableZoom
        minDistance={2.6}
        maxDistance={7}
        rotateSpeed={0.6}
      />
    </Canvas>
  );
}
