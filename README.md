# Slime Toy

Interactive WebGL slime toy built with React + Three.js. Grab the glossy blob to
squish it, let go and it jiggles back. Customize color, gloss, glitter,
translucency, and jiggle.

## Stack

- React 18 + TypeScript + Vite
- `@react-three/fiber` + `@react-three/drei`
- `three` `MeshPhysicalMaterial` extended with a custom vertex squish + glitter
  shader (see `src/slime/slimeMaterial.ts`)

## Run

```bash
npm install
npm run dev      # http://localhost:5173
```

```bash
npm run build    # type-check + production build
npm run preview  # serve the build
npm run test     # vitest
```

## How it works

- **Squish** — the vertex shader displaces an icosphere with simplex noise
  (organic lumps) plus a pointer-driven dent. The dent depth is a JS spring
  (`src/slime/spring.ts`) so a press pushes in and release overshoots back.
- **Look** — color/gloss/glitter/translucency map to material props + a shader
  uniform, updated each frame without React re-rendering.
- **Controls** — grab the blob to squish; drag empty space to orbit; scroll to
  zoom.

## Layout

```
src/
├─ App.tsx                 WebGL guard → scene + panel
├─ slime/
│  ├─ slimeMaterial.ts     shader injection + uniforms
│  ├─ SlimeBlob.tsx        mesh, pointer squish, per-frame spring
│  ├─ SlimeScene.tsx       canvas, lights, env, orbit
│  ├─ spring.ts            pure spring physics (unit-tested)
│  ├─ types.ts             SlimeSettings + presets
│  └─ webgl.ts             capability check
└─ ui/
   └─ ControlPanel.tsx     customize UI
```
