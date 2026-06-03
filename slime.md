# Slime Toy — notes

Interactive React + WebGL slime toy. Single screen. Squish + customize. No backend.

- **Build:** approach A (3D glossy blob): R3F icosphere + vertex-shader squish on
  a `MeshPhysicalMaterial`, glossy/translucent with env reflections.
- **Core feel:** grab/drag dents the blob; a JS spring (`src/slime/spring.ts`)
  springs it back with jiggle.
- **Customize:** color, gloss, glitter, translucency, jiggle.

See `README.md` for run steps and file layout.
