import * as THREE from "three";

/**
 * Uniforms we inject into a MeshPhysicalMaterial to make it squish + sparkle.
 * Kept as a flat object so useFrame can mutate `.value` cheaply (no re-render).
 */
export interface SlimeUniforms {
  uTime: { value: number };
  uNoiseAmp: { value: number };
  uNoiseFreq: { value: number };
  uDentPoint: { value: THREE.Vector3 };
  uDentRadius: { value: number };
  uDentDepth: { value: number };
  uGlitter: { value: number };
}

export function createSlimeUniforms(): SlimeUniforms {
  return {
    uTime: { value: 0 },
    uNoiseAmp: { value: 0.16 },
    uNoiseFreq: { value: 1.3 },
    uDentPoint: { value: new THREE.Vector3(0, 0, 1.4) },
    uDentRadius: { value: 0.9 },
    uDentDepth: { value: 0 },
    uGlitter: { value: 0.5 },
  };
}

// Ashima 3D simplex noise — public domain. Drives the organic lumpiness.
const SIMPLEX_NOISE_GLSL = /* glsl */ `
vec4 slime_permute(vec4 x){ return mod(((x*34.0)+1.0)*x, 289.0); }
vec4 slime_taylorInvSqrt(vec4 r){ return 1.79284291400159 - 0.85373472095314 * r; }
float snoise(vec3 v){
  const vec2 C = vec2(1.0/6.0, 1.0/3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i  = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + 1.0 * C.xxx;
  vec3 x2 = x0 - i2 + 2.0 * C.xxx;
  vec3 x3 = x0 - 1.0 + 3.0 * C.xxx;
  i = mod(i, 289.0);
  vec4 p = slime_permute(slime_permute(slime_permute(
            i.z + vec4(0.0, i1.z, i2.z, 1.0))
          + i.y + vec4(0.0, i1.y, i2.y, 1.0))
          + i.x + vec4(0.0, i1.x, i2.x, 1.0));
  float n_ = 1.0/7.0;
  vec3 ns = n_ * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);
  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);
  vec4 norm = slime_taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
  vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m*m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
}
`;

// Shared displacement helpers used by both the vertex and normal passes.
const DISPLACE_GLSL = /* glsl */ `
uniform float uTime;
uniform float uNoiseAmp;
uniform float uNoiseFreq;
uniform vec3  uDentPoint;
uniform float uDentRadius;
uniform float uDentDepth;
varying vec3  vSlimePos;

float slimeDisplacement(vec3 p){
  float n = snoise(p * uNoiseFreq + vec3(0.0, 0.0, uTime * 0.15));
  float d = n * uNoiseAmp;
  // Press: push surface inward near the grab point, soft falloff.
  float dist = distance(p, uDentPoint);
  float infl = 1.0 - smoothstep(0.0, uDentRadius, dist);
  d -= infl * uDentDepth;
  return d;
}

vec3 slimeDisplaced(vec3 pos, vec3 nor){
  return pos + nor * slimeDisplacement(pos);
}

// Finite-difference normal so lighting follows the lumps + dent.
vec3 slimeNormal(vec3 pos, vec3 nor){
  float eps = 0.02;
  vec3 t1 = normalize(cross(nor, abs(nor.y) < 0.99 ? vec3(0.0,1.0,0.0) : vec3(1.0,0.0,0.0)));
  vec3 t2 = normalize(cross(nor, t1));
  vec3 p  = slimeDisplaced(pos, nor);
  vec3 pa = slimeDisplaced(pos + t1 * eps, nor);
  vec3 pb = slimeDisplaced(pos + t2 * eps, nor);
  vec3 newNor = normalize(cross(pa - p, pb - p));
  return dot(newNor, nor) < 0.0 ? -newNor : newNor;
}
`;

const GLITTER_GLSL = /* glsl */ `
uniform float uTime;
uniform float uGlitter;
varying vec3 vSlimePos;

float slimeHash(vec3 p){
  p = fract(p * vec3(123.34, 456.21, 789.12));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y * p.z);
}
`;

/**
 * Build the slime material: a glossy translucent MeshPhysicalMaterial with
 * vertex squish + glitter injected via onBeforeCompile. Returns the material
 * plus the live uniforms object to drive from useFrame.
 */
export function makeSlimeMaterial(uniforms: SlimeUniforms): THREE.MeshPhysicalMaterial {
  const mat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color("#5ce1a6"),
    roughness: 0.12,
    metalness: 0.0,
    transmission: 0.4,
    thickness: 1.6,
    ior: 1.45,
    attenuationColor: new THREE.Color("#5ce1a6"),
    attenuationDistance: 1.2,
    clearcoat: 1.0,
    clearcoatRoughness: 0.15,
    transparent: true,
    sheen: 0.6,
    sheenColor: new THREE.Color("#ffffff"),
    envMapIntensity: 1.2,
  });

  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);

    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        `#include <common>\n${SIMPLEX_NOISE_GLSL}\n${DISPLACE_GLSL}`
      )
      .replace(
        "#include <beginnormal_vertex>",
        `vec3 objectNormal = slimeNormal(position, normal);`
      )
      .replace(
        "#include <begin_vertex>",
        `vec3 transformed = slimeDisplaced(position, normal);\n vSlimePos = position;`
      );

    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\n${GLITTER_GLSL}`)
      .replace(
        "#include <dithering_fragment>",
        `#include <dithering_fragment>
         {
           float cells = 60.0;
           vec3 id = floor(vSlimePos * cells);
           float rnd = slimeHash(id);
           float twinkle = 0.5 + 0.5 * sin(uTime * 3.0 + rnd * 6.2831);
           float spark = step(1.0 - uGlitter * 0.12, rnd) * twinkle;
           gl_FragColor.rgb += spark * vec3(1.0) * (0.6 + uGlitter);
         }`
      );
  };

  // Force a recompile if a renderer caches by program key.
  mat.customProgramCacheKey = () => "slime-material-v1";
  return mat;
}
