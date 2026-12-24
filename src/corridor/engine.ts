/**
 * Pure WebGL 3D Wireframe Corridor Engine + Animated GLSL Artwork Shaders.
 * Zero external dependencies. Renders:
 *  1) Endless vaulted wireframe gallery corridor with depth fog
 *  2) Emissive glow halos cast by each piece behind its panel
 *  3) Perspective-correct rounded glowing artwork panels with live shaders
 *  4) Exact 3D-to-screen quad projection for hover & click hit-testing
 *  5) Standalone DetailArtworkRenderer for the open piece drawer
 */
import type { CorridorPiece, CorridorPlacement } from "./types";

const CORRIDOR = {
  halfW: 3.75,
  floorY: -2.25,
  ceilY: 2.65,
  vaultR: 1.55,
  zStep: 1.4,
  numRings: 42,
  /** Gap to the next looped piece after the last one. */
  loopGap: 7.4,
  fogNear: 6.0,
  fogFar: 56.0,
} as const;

export interface CorridorCallbacks {
  onActiveChange?: (index: number, piece: CorridorPiece) => void;
  onOpenProject?: (piece: CorridorPiece) => void;
  onHoverChange?: (piece: CorridorPiece | null, clientX: number, clientY: number) => void;
}

type Vec3 = [number, number, number];

// ---- Minimal mat4 helpers (column-major Float32Array) ----

function mat4Perspective(fovRad: number, aspect: number, near: number, far: number): Float32Array {
  const f = 1.0 / Math.tan(fovRad * 0.5);
  const nf = 1.0 / (near - far);
  return new Float32Array([
    f / aspect, 0, 0, 0,
    0, f, 0, 0,
    0, 0, (far + near) * nf, -1,
    0, 0, 2 * far * near * nf, 0,
  ]);
}

function mat4LookAt(eye: Vec3, target: Vec3, up: Vec3): Float32Array {
  let zx = eye[0] - target[0];
  let zy = eye[1] - target[1];
  let zz = eye[2] - target[2];
  const zLen = Math.hypot(zx, zy, zz) || 1;
  zx /= zLen;
  zy /= zLen;
  zz /= zLen;

  let xx = up[1] * zz - up[2] * zy;
  let xy = up[2] * zx - up[0] * zz;
  let xz = up[0] * zy - up[1] * zx;
  const xLen = Math.hypot(xx, xy, xz) || 1;
  xx /= xLen;
  xy /= xLen;
  xz /= xLen;

  const yx = zy * xz - zz * xy;
  const yy = zz * xx - zx * xz;
  const yz = zx * xy - zy * xx;

  return new Float32Array([
    xx, yx, zx, 0,
    xy, yy, zy, 0,
    xz, yz, zz, 0,
    -(xx * eye[0] + xy * eye[1] + xz * eye[2]),
    -(yx * eye[0] + yy * eye[1] + yz * eye[2]),
    -(zx * eye[0] + zy * eye[1] + zz * eye[2]),
    1,
  ]);
}

function mat4Multiply(a: Float32Array, b: Float32Array): Float32Array {
  const out = new Float32Array(16);
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      out[j * 4 + i] =
        a[0 * 4 + i] * b[j * 4 + 0] +
        a[1 * 4 + i] * b[j * 4 + 1] +
        a[2 * 4 + i] * b[j * 4 + 2] +
        a[3 * 4 + i] * b[j * 4 + 3];
    }
  }
  return out;
}

interface ScreenPoint {
  x: number;
  y: number;
  w: number;
}

function projectPoint(mvp: Float32Array, p: Vec3, width: number, height: number): ScreenPoint | null {
  const x = mvp[0] * p[0] + mvp[4] * p[1] + mvp[8] * p[2] + mvp[12];
  const y = mvp[1] * p[0] + mvp[5] * p[1] + mvp[9] * p[2] + mvp[13];
  const w = mvp[3] * p[0] + mvp[7] * p[1] + mvp[11] * p[2] + mvp[15];
  if (w <= 0.05) return null;
  const ndcX = x / w;
  const ndcY = y / w;
  return {
    x: (ndcX * 0.5 + 0.5) * width,
    y: (1.0 - (ndcY * 0.5 + 0.5)) * height,
    w,
  };
}

function pointInQuad(px: number, py: number, quad: { x: number; y: number }[]): boolean {
  // Winding-agnostic convex quad check using cross product signs
  let pos = 0;
  let neg = 0;
  for (let i = 0; i < 4; i++) {
    const a = quad[i];
    const b = quad[(i + 1) % 4];
    const cross = (b.x - a.x) * (py - a.y) - (b.y - a.y) * (px - a.x);
    if (cross >= 0) pos++;
    if (cross <= 0) neg++;
  }
  return pos === 4 || neg === 4;
}

function compileShader(gl: WebGLRenderingContext, type: number, source: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.error("Shader compile error:", gl.getShaderInfoLog(shader));
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function createProgram(
  gl: WebGLRenderingContext,
  vsSrc: string,
  fsSrc: string,
): WebGLProgram | null {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vsSrc);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSrc);
  if (!vs || !fs) return null;
  const prog = gl.createProgram();
  if (!prog) return null;
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    console.error("Program link error:", gl.getProgramInfoLog(prog));
    gl.deleteProgram(prog);
    return null;
  }
  return prog;
}

// Generate cross-section points around the vaulted corridor (counter-clockwise)
function buildCrossSection(): [number, number][] {
  const { halfW, floorY, ceilY, vaultR } = CORRIDOR;
  const pts: [number, number][] = [];

  // Floor: left -> right (6 segments)
  const floorSegs = 6;
  for (let i = 0; i < floorSegs; i++) {
    const t = i / floorSegs;
    pts.push([-halfW + t * (halfW * 2), floorY]);
  }

  // Right wall: bottom -> vault start (4 segments)
  const wallTopY = ceilY - vaultR;
  const wallSegs = 4;
  for (let i = 0; i < wallSegs; i++) {
    const t = i / wallSegs;
    pts.push([halfW, floorY + t * (wallTopY - floorY)]);
  }

  // Right upper vault arc (0 -> PI/2) (6 segments)
  const arcSegs = 6;
  for (let i = 0; i < arcSegs; i++) {
    const a = (i / arcSegs) * (Math.PI * 0.5);
    pts.push([halfW - vaultR + Math.cos(a) * vaultR, wallTopY + Math.sin(a) * vaultR]);
  }

  // Ceiling: right -> left (4 segments)
  const ceilStart = halfW - vaultR;
  const ceilEnd = -halfW + vaultR;
  const ceilSegs = 4;
  for (let i = 0; i < ceilSegs; i++) {
    const t = i / ceilSegs;
    pts.push([ceilStart + t * (ceilEnd - ceilStart), ceilY]);
  }

  // Left upper vault arc (PI/2 -> PI) (6 segments)
  for (let i = 0; i < arcSegs; i++) {
    const a = Math.PI * 0.5 + (i / arcSegs) * (Math.PI * 0.5);
    pts.push([-halfW + vaultR + Math.cos(a) * vaultR, wallTopY + Math.sin(a) * vaultR]);
  }

  // Left wall: vault start -> bottom (4 segments)
  for (let i = 0; i < wallSegs; i++) {
    const t = i / wallSegs;
    pts.push([-halfW, wallTopY + t * (floorY - wallTopY)]);
  }

  return pts;
}

function buildWireframeVertices(): Float32Array {
  const profile = buildCrossSection();
  const n = profile.length;
  const { zStep, numRings } = CORRIDOR;
  const maxZ = numRings * zStep;
  const verts: number[] = [];

  // 1) Cross-section arch rings (shifted dynamically by modulo zStep in vertex shader)
  for (let r = 0; r < numRings; r++) {
    const z = -r * zStep;
    for (let i = 0; i < n; i++) {
      const a = profile[i];
      const b = profile[(i + 1) % n];
      // tag: 0 = arch ring (wraps with camera mod zStep)
      verts.push(a[0], a[1], z, 0.0);
      verts.push(b[0], b[1], z, 0.0);
    }
  }

  // 2) Longitudinal rails extending deep into the tunnel (tag: 1 = fixed relative to camera Z)
  for (let i = 0; i < n; i++) {
    const p = profile[i];
    const railSegs = 28;
    for (let s = 0; s < railSegs; s++) {
      const z0 = -(s / railSegs) * maxZ + zStep;
      const z1 = -((s + 1) / railSegs) * maxZ;
      verts.push(p[0], p[1], z0, 1.0);
      verts.push(p[0], p[1], z1, 1.0);
    }
  }

  return new Float32Array(verts);
}

/**
 * Compute 4 corners of a piece panel quad in corridor space (relative z = 0 around centerZ).
 * Returns [BL, BR, TR, TL] mapped to panel UVs (0,0) (1,0) (1,1) (0,1).
 */
function getPanelQuad(
  placement: CorridorPlacement,
  zDist: number,
  extraScale = 1.0,
  extraOffset = 0.0,
): Vec3[] {
  const { halfW, floorY, ceilY, vaultR } = CORRIDOR;
  const wallTopY = ceilY - vaultR;
  const hw = placement.width * 0.5 * extraScale;
  const hh = placement.height * 0.5 * extraScale;
  const z = -zDist;
  const off = placement.offset + extraOffset;

  if (placement.surface === "right") {
    const cy = floorY + (wallTopY - floorY) * (0.52 + placement.centerAlong * 0.25);
    const x = halfW - off;
    return [
      [x, cy - hh, z - hw],
      [x, cy - hh, z + hw],
      [x, cy + hh, z + hw],
      [x, cy + hh, z - hw],
    ];
  }

  if (placement.surface === "left") {
    const cy = floorY + (wallTopY - floorY) * (0.52 + placement.centerAlong * 0.25);
    const x = -halfW + off;
    return [
      [x, cy - hh, z + hw],
      [x, cy - hh, z - hw],
      [x, cy + hh, z - hw],
      [x, cy + hh, z + hw],
    ];
  }

  if (placement.surface === "ceiling") {
    const cx = placement.centerAlong * (halfW - vaultR * 0.72);
    const y = ceilY - off;
    return [
      [cx - hh, y, z + hw],
      [cx + hh, y, z + hw],
      [cx + hh, y, z - hw],
      [cx - hh, y, z - hw],
    ];
  }

  // floor
  const cx = placement.centerAlong * (halfW * 0.65);
  const y = floorY + off;
  return [
    [cx - hh, y, z - hw],
    [cx + hh, y, z - hw],
    [cx + hh, y, z + hw],
    [cx - hh, y, z + hw],
  ];
}

// ---- Shaders ----

const WIRE_VS = `
  attribute vec4 aPosTag; // xyz + tag (0=ring wraps, 1=rail fixed)
  uniform mat4 uMVP;
  uniform float uRingShift;
  uniform float uFogNear;
  uniform float uFogFar;
  varying float vDepthFade;

  void main() {
    vec3 pos = aPosTag.xyz;
    if (aPosTag.w < 0.5) {
      pos.z += uRingShift;
    }
    float dist = max(0.0, -pos.z);
    float fade = 1.0 - smoothstep(uFogNear, uFogFar, dist);
    float nearFade = smoothstep(0.25, 2.2, dist);
    vDepthFade = fade * (0.35 + 0.65 * nearFade);
    gl_Position = uMVP * vec4(pos, 1.0);
  }
`;

const WIRE_FS = `
  precision mediump float;
  uniform vec3 uLineColor;
  uniform float uLineAlpha;
  varying float vDepthFade;

  void main() {
    float a = uLineAlpha * vDepthFade;
    if (a < 0.004) discard;
    gl_FragColor = vec4(uLineColor, a);
  }
`;

const PANEL_VS = `
  attribute vec3 aPos;
  attribute vec2 aUV;
  uniform mat4 uMVP;
  uniform float uFogNear;
  uniform float uFogFar;
  varying vec2 vUV;
  varying float vFade;

  void main() {
    vUV = aUV;
    float dist = max(0.0, -aPos.z);
    vFade = 1.0 - smoothstep(uFogNear + 12.0, uFogFar + 8.0, dist);
    gl_Position = uMVP * vec4(aPos, 1.0);
  }
`;

const ARTWORK_FS_CORE = `
  precision highp float;
  uniform float uTime;
  uniform float uHover;
  uniform float uMode;
  uniform float uLight;
  uniform float uAspect;
  uniform float uIsHalo;
  uniform vec3 uC0;
  uniform vec3 uC1;
  uniform vec3 uC2;
  uniform vec3 uC3;
  varying vec2 vUV;
  varying float vFade;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = p * 2.02 + vec2(1.7, 9.2);
      a *= 0.5;
    }
    return v;
  }

  float sdRoundBox(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
  }

  vec3 evalArtwork(vec2 uv, float t) {
    vec2 p = (uv - 0.5) * vec2(uAspect, 1.0);
    float n = fbm(p * 2.1 + vec2(t * 0.14, -t * 0.09));
    float n2 = fbm(p * 3.2 - vec2(t * 0.11, t * 0.16) + n * 1.4);

    if (uMode < 0.5) {
      // 0: Afterglow — molten solar core radiating to crimson/magenta edges
      float d = length((uv - vec2(0.54 + sin(t * 0.25) * 0.06, 0.48 + cos(t * 0.22) * 0.05)) * vec2(1.15, 1.35));
      float field = clamp(1.18 - d * 1.28 + (n2 - 0.5) * 0.52, 0.0, 1.0);
      vec3 col = mix(uC0, uC1, smoothstep(0.0, 0.36, field));
      col = mix(col, uC2, smoothstep(0.32, 0.68, field));
      col = mix(col, uC3, smoothstep(0.62, 0.96, field));
      float core = exp(-pow(max(d * 2.1, 0.0001), 2.0)) * 0.35;
      return col + uC3 * core;
    } else if (uMode < 1.5) {
      // 1: Chroma Drift — flowing coral & rose ribbons
      float wave = sin(p.x * 2.4 + t * 0.35 + n * 3.6) * 0.5 + 0.5;
      float glow = exp(-length(p - vec2(sin(t * 0.2) * 0.25, cos(t * 0.18) * 0.14)) * 1.4);
      float f = clamp(mix(wave, n2, 0.5) * 0.8 + glow * 0.45, 0.0, 1.0);
      vec3 col = mix(uC0, uC1, smoothstep(0.0, 0.38, f));
      col = mix(col, uC2, smoothstep(0.35, 0.72, f));
      col = mix(col, uC3, smoothstep(0.7, 1.0, f));
      return col;
    } else if (uMode < 2.5) {
      // 2: Subzero Signal — violet aurora horizon
      float band = exp(-abs(uv.y - 0.46 - sin(uv.x * 4.5 + t * 0.4) * 0.12 - (n - 0.5) * 0.22) * 5.2);
      float d = length((uv - vec2(0.58, 0.42)) * vec2(1.2, 1.3));
      vec3 col = mix(uC0, uC1, smoothstep(0.0, 0.75, 1.0 - d + n * 0.35));
      col = mix(col, uC2, clamp(band * 0.85 + n2 * 0.28, 0.0, 1.0));
      col = mix(col, uC3, smoothstep(0.55, 1.05, band + (1.0 - d) * 0.35));
      return col;
    } else if (uMode < 3.5) {
      // 3: Glass Meridian — cyan caustic membrane
      float caustic = pow(max(abs(sin(p.x * 4.5 + n * 5.0 + t * 0.25) * cos(p.y * 3.8 - n2 * 4.0)), 0.0001), 0.75);
      float f = clamp(0.25 + caustic * 0.65 + (1.0 - length(p) * 0.85) * 0.35, 0.0, 1.0);
      vec3 col = mix(uC0, uC1, smoothstep(0.0, 0.35, f));
      col = mix(col, uC2, smoothstep(0.32, 0.7, f));
      col = mix(col, uC3, smoothstep(0.68, 0.98, f));
      return col;
    } else if (uMode < 4.5) {
      // 4: Monolith Pulse — amber harmonic striations
      float stripes = 0.5 + 0.5 * sin((uv.x * 16.0 + n * 2.2) - t * 0.75);
      float center = exp(-pow(max(length((uv - 0.5) * vec2(1.25, 1.5)), 0.0001), 2.0) * 1.9);
      float f = clamp(center * 0.85 + stripes * 0.32 * center + n2 * 0.18, 0.0, 1.0);
      vec3 col = mix(uC0, uC1, smoothstep(0.05, 0.35, f));
      col = mix(col, uC2, smoothstep(0.32, 0.68, f));
      col = mix(col, uC3, smoothstep(0.66, 0.98, f));
      return col;
    } else {
      // 5: Velvet Static — iridescent magenta waves
      float w = 0.5 + 0.5 * sin(p.x * 3.2 - p.y * 2.4 + n * 4.4 + t * 0.3);
      float orb = exp(-length(p - vec2(cos(t * 0.21) * 0.2, sin(t * 0.17) * 0.12)) * 1.35);
      float f = clamp(w * 0.55 + orb * 0.58 + n2 * 0.16, 0.0, 1.0);
      vec3 col = mix(uC0, uC1, smoothstep(0.0, 0.36, f));
      col = mix(col, uC2, smoothstep(0.32, 0.72, f));
      col = mix(col, uC3, smoothstep(0.7, 1.0, f));
      return col;
    }
  }

  void main() {
    if (uIsHalo > 0.5) {
      vec2 c = (vUV - 0.5) * 2.0;
      float falloff = exp(-dot(c * vec2(1.22, 1.32), c * vec2(1.22, 1.32)) * 2.6);
      vec3 glowCol = mix(uC1, uC2, 0.5 + 0.2 * sin(uTime * 0.4));
      float intensity = mix(0.46, 0.22, uLight) + uHover * 0.24;
      float alpha = falloff * intensity * vFade;
      if (alpha < 0.004) discard;
      gl_FragColor = vec4(glowCol * alpha, alpha);
      return;
    }

    // Rounded rectangle SDF mask
    vec2 p = vUV - 0.5;
    float d = sdRoundBox(p, vec2(0.495, 0.495), 0.028);
    float mask = 1.0 - smoothstep(-0.004, 0.006, d);
    if (mask < 0.004) discard;

    vec3 col = evalArtwork(vUV, uTime);

    // Subtle inner luminance + hover lift
    float rim = 1.0 - smoothstep(0.0, 0.032, abs(d));
    col += mix(uC2, vec3(1.0), 0.55) * rim * (0.28 + uHover * 0.45);
    col *= (1.0 + uHover * 0.14);

    // Delicate film grain
    float grain = (hash(vUV * 420.0 + fract(uTime * 7.3)) - 0.5) * 0.045;
    col = clamp(col + grain, 0.0, 1.0);

    // Soft depth vignette on very distant panels
    float alpha = mask * (0.14 + 0.86 * vFade);
    gl_FragColor = vec4(col, alpha);
  }
`;

const DETAIL_VS = `
  attribute vec2 aPos;
  varying vec2 vUV;
  varying float vFade;
  void main() {
    vUV = aPos * 0.5 + 0.5;
    vFade = 1.0;
    gl_Position = vec4(aPos, 0.0, 1.0);
  }
`;

interface WireLocations {
  aPosTag: number;
  uMVP: WebGLUniformLocation | null;
  uRingShift: WebGLUniformLocation | null;
  uFogNear: WebGLUniformLocation | null;
  uFogFar: WebGLUniformLocation | null;
  uLineColor: WebGLUniformLocation | null;
  uLineAlpha: WebGLUniformLocation | null;
}

interface PanelLocations {
  aPos: number;
  aUV: number;
  uMVP: WebGLUniformLocation | null;
  uFogNear: WebGLUniformLocation | null;
  uFogFar: WebGLUniformLocation | null;
  uTime: WebGLUniformLocation | null;
  uHover: WebGLUniformLocation | null;
  uMode: WebGLUniformLocation | null;
  uLight: WebGLUniformLocation | null;
  uAspect: WebGLUniformLocation | null;
  uIsHalo: WebGLUniformLocation | null;
  uC0: WebGLUniformLocation | null;
  uC1: WebGLUniformLocation | null;
  uC2: WebGLUniformLocation | null;
  uC3: WebGLUniformLocation | null;
}

interface DetailLocations {
  aPos: number;
  uTime: WebGLUniformLocation | null;
  uHover: WebGLUniformLocation | null;
  uMode: WebGLUniformLocation | null;
  uLight: WebGLUniformLocation | null;
  uAspect: WebGLUniformLocation | null;
  uIsHalo: WebGLUniformLocation | null;
  uC0: WebGLUniformLocation | null;
  uC1: WebGLUniformLocation | null;
  uC2: WebGLUniformLocation | null;
  uC3: WebGLUniformLocation | null;
}

interface HitQuad {
  project: CorridorPiece;
  quad: ScreenPoint[];
}

/** Ring length so the last piece loops back to the first with a consistent gap. */
function computeLoopLen(pieces: CorridorPiece[]): number {
  if (pieces.length === 0) return 48;
  let minZ = Infinity;
  let maxZ = -Infinity;
  for (const p of pieces) {
    minZ = Math.min(minZ, p.placement.z);
    maxZ = Math.max(maxZ, p.placement.z);
  }
  return Math.max(48, maxZ + CORRIDOR.loopGap - minZ);
}

// ---- Main Corridor Engine ----

export class CorridorEngine {
  readonly supported: boolean;

  private gl: WebGLRenderingContext | null = null;
  private canvas: HTMLCanvasElement;
  private projects: CorridorPiece[];
  private callbacks: CorridorCallbacks;
  private loopLen: number;

  private themeTarget = 0; // 0 = dark, 1 = light
  private themeMix = 0;

  // Scroll / camera state
  private scrollTarget = 0;
  private scrollPos = 0;
  private mouseX = 0;
  private mouseY = 0;
  private smoothMouseX = 0;
  private smoothMouseY = 0;
  private hoveredId: string | null = null;
  private activeIndex = 0;
  private isPaused = false;
  private pointerClientX = 0;
  private pointerClientY = 0;
  private isPointerInside = false;

  // Screen quads for hit-testing (kept far-to-near)
  private hitQuads: HitQuad[] = [];

  private wireProg: WebGLProgram | null = null;
  private panelProg: WebGLProgram | null = null;
  private wireVerts!: Float32Array;
  private wireCount = 0;
  private wireBuf: WebGLBuffer | null = null;
  private quadBuf: WebGLBuffer | null = null;
  private quadData = new Float32Array(6 * 5);
  private wireLoc!: WireLocations;
  private panelLoc!: PanelLocations;
  private hoverSmoothed: Record<string, number> = {};

  private width = 1;
  private height = 1;
  private startTime = 0;
  private lastFrame = 0;
  private rafId = 0;

  // Pointer drag state
  private isDragging = false;
  private dragMoved = 0;
  private lastY = 0;

  constructor(canvas: HTMLCanvasElement, projects: CorridorPiece[], callbacks: CorridorCallbacks = {}) {
    this.canvas = canvas;
    this.projects = projects;
    this.callbacks = callbacks;
    this.loopLen = computeLoopLen(projects);

    const gl = canvas.getContext("webgl", {
      antialias: true,
      alpha: false,
      powerPreference: "high-performance",
    });
    this.gl = gl;
    if (!gl) {
      this.supported = false;
      return;
    }
    this.supported = true;

    this.initGL(gl);
    this.resize();
    this.bindEvents();

    this.startTime = performance.now();
    this.lastFrame = this.startTime;
    this.rafId = requestAnimationFrame(this.render);
  }

  private initGL(gl: WebGLRenderingContext): void {
    this.wireProg = createProgram(gl, WIRE_VS, WIRE_FS);
    this.panelProg = createProgram(gl, PANEL_VS, ARTWORK_FS_CORE);

    // Wireframe buffer
    this.wireVerts = buildWireframeVertices();
    this.wireCount = this.wireVerts.length / 4;
    this.wireBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.wireBuf);
    gl.bufferData(gl.ARRAY_BUFFER, this.wireVerts, gl.STATIC_DRAW);

    // Dynamic quad buffer (pos xyz + uv xy) for panels & halos
    this.quadBuf = gl.createBuffer();

    // Uniform & attribute locations (null-safe if a program failed to build)
    const wireProg = this.wireProg;
    const panelProg = this.panelProg;
    const uLoc = (program: WebGLProgram | null, name: string): WebGLUniformLocation | null =>
      program ? gl.getUniformLocation(program, name) : null;
    const aLoc = (program: WebGLProgram | null, name: string): number =>
      program ? gl.getAttribLocation(program, name) : -1;

    this.wireLoc = {
      aPosTag: aLoc(wireProg, "aPosTag"),
      uMVP: uLoc(wireProg, "uMVP"),
      uRingShift: uLoc(wireProg, "uRingShift"),
      uFogNear: uLoc(wireProg, "uFogNear"),
      uFogFar: uLoc(wireProg, "uFogFar"),
      uLineColor: uLoc(wireProg, "uLineColor"),
      uLineAlpha: uLoc(wireProg, "uLineAlpha"),
    };

    this.panelLoc = {
      aPos: aLoc(panelProg, "aPos"),
      aUV: aLoc(panelProg, "aUV"),
      uMVP: uLoc(panelProg, "uMVP"),
      uFogNear: uLoc(panelProg, "uFogNear"),
      uFogFar: uLoc(panelProg, "uFogFar"),
      uTime: uLoc(panelProg, "uTime"),
      uHover: uLoc(panelProg, "uHover"),
      uMode: uLoc(panelProg, "uMode"),
      uLight: uLoc(panelProg, "uLight"),
      uAspect: uLoc(panelProg, "uAspect"),
      uIsHalo: uLoc(panelProg, "uIsHalo"),
      uC0: uLoc(panelProg, "uC0"),
      uC1: uLoc(panelProg, "uC1"),
      uC2: uLoc(panelProg, "uC2"),
      uC3: uLoc(panelProg, "uC3"),
    };

    this.hoverSmoothed = {};
    for (const p of this.projects) this.hoverSmoothed[p.id] = 0;

    gl.enable(gl.BLEND);
    gl.disable(gl.DEPTH_TEST);
  }

  private resize(): void {
    const gl = this.gl;
    if (!gl) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.width = w;
    this.height = h;
    this.canvas.width = Math.max(1, Math.floor(w * dpr));
    this.canvas.height = Math.max(1, Math.floor(h * dpr));
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
  }

  private onWindowResize = (): void => {
    this.resize();
  };

  private onWheel = (e: WheelEvent): void => {
    if (this.isPaused) return;
    e.preventDefault();
    const delta = e.deltaY * 0.0115;
    this.scrollTarget += delta;
  };

  private onPointerMove = (e: PointerEvent): void => {
    this.pointerClientX = e.clientX;
    this.pointerClientY = e.clientY;
    this.isPointerInside = true;
    this.mouseX = (e.clientX / Math.max(1, this.width) - 0.5) * 2;
    this.mouseY = (e.clientY / Math.max(1, this.height) - 0.5) * 2;

    if (this.isDragging && !this.isPaused) {
      const dy = this.lastY - e.clientY;
      this.dragMoved += Math.abs(dy);
      this.scrollTarget += dy * 0.032;
      this.lastY = e.clientY;
    }
  };

  private onPointerDown = (e: PointerEvent): void => {
    if (this.isPaused) return;
    this.isDragging = true;
    this.dragMoved = 0;
    this.lastY = e.clientY;
    try {
      this.canvas.setPointerCapture(e.pointerId);
    } catch {
      /* pointer capture not available */
    }
  };

  private onPointerUp = (e: PointerEvent): void => {
    if (!this.isDragging) return;
    this.isDragging = false;
    try {
      if (this.canvas.hasPointerCapture(e.pointerId)) {
        this.canvas.releasePointerCapture(e.pointerId);
      }
    } catch {
      /* ignore */
    }

    if (!this.isPaused && this.dragMoved < 7) {
      const hit = this.pickPanel(e.clientX, e.clientY);
      if (hit && this.callbacks.onOpenProject) {
        this.callbacks.onOpenProject(hit);
      }
    }
  };

  private onPointerLeave = (): void => {
    this.isPointerInside = false;
    if (this.hoveredId !== null) {
      this.hoveredId = null;
      if (this.callbacks.onHoverChange) this.callbacks.onHoverChange(null, 0, 0);
    }
  };

  private bindEvents(): void {
    window.addEventListener("resize", this.onWindowResize);
    window.addEventListener("wheel", this.onWheel, { passive: false });
    window.addEventListener("pointermove", this.onPointerMove);
    this.canvas.addEventListener("pointerdown", this.onPointerDown);
    this.canvas.addEventListener("pointerup", this.onPointerUp);
    this.canvas.addEventListener("pointerleave", this.onPointerLeave);
  }

  setPieces(pieces: CorridorPiece[]): void {
    this.projects = pieces;
    const smoothed: Record<string, number> = {};
    for (const p of pieces) smoothed[p.id] = this.hoverSmoothed[p.id] ?? 0;
    this.hoverSmoothed = smoothed;
    this.loopLen = computeLoopLen(pieces);
  }

  setTheme(isLight: boolean): void {
    this.themeTarget = isLight ? 1 : 0;
  }

  setPaused(paused: boolean): void {
    this.isPaused = paused;
    if (paused) {
      this.isDragging = false;
      if (this.hoveredId !== null) {
        this.hoveredId = null;
        if (this.callbacks.onHoverChange) this.callbacks.onHoverChange(null, 0, 0);
      }
    }
  }

  walkBy(delta: number): void {
    this.scrollTarget += delta;
  }

  jumpToProject(index: number): void {
    const p = this.projects[index];
    if (!p) return;
    // Place camera slightly in front of the target panel so it fills the hero nicely
    const idealZ = p.placement.z - 6.2;
    const len = this.loopLen;
    const curMod = ((this.scrollPos % len) + len) % len;
    let delta = idealZ - curMod;
    if (delta > len * 0.5) delta -= len;
    if (delta < -len * 0.5) delta += len;
    this.scrollTarget = this.scrollPos + delta;
  }

  private pickPanel(cx: number, cy: number): CorridorPiece | null {
    // Iterate front-to-back (hitQuads sorted far-to-near during render)
    for (let i = this.hitQuads.length - 1; i >= 0; i--) {
      const entry = this.hitQuads[i];
      if (pointInQuad(cx, cy, entry.quad)) {
        return entry.project;
      }
    }
    return null;
  }

  private writeQuad(corners: Vec3[]): void {
    // 2 triangles: (0,1,2) and (0,2,3)
    const gl = this.gl;
    if (!gl) return;
    const uvs: [number, number][] = [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1],
    ];
    const indices = [0, 1, 2, 0, 2, 3];
    const d = this.quadData;
    for (let i = 0; i < 6; i++) {
      const idx = indices[i];
      const p = corners[idx];
      const uv = uvs[idx];
      const off = i * 5;
      d[off + 0] = p[0];
      d[off + 1] = p[1];
      d[off + 2] = p[2];
      d[off + 3] = uv[0];
      d[off + 4] = uv[1];
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, this.quadBuf);
    gl.bufferData(gl.ARRAY_BUFFER, d, gl.DYNAMIC_DRAW);
  }

  private computeActiveIndex(): number {
    const len = this.loopLen;
    let bestIdx = 0;
    let bestScore = Infinity;
    const focusDist = 6.2; // comfortable viewing distance in front of camera

    for (let i = 0; i < this.projects.length; i++) {
      const zBase = this.projects[i].placement.z;
      let relZ = (zBase - this.scrollPos) % len;
      if (relZ < -4) relZ += len;
      if (relZ > len - 4) relZ -= len;
      // Prefer pieces currently ahead of camera near focusDist
      const distScore = relZ < 0.8 ? Math.abs(relZ - focusDist) + 28 : Math.abs(relZ - focusDist);
      if (distScore < bestScore) {
        bestScore = distScore;
        bestIdx = i;
      }
    }
    return bestIdx;
  }

  private render = (now: number): void => {
    const gl = this.gl;
    if (!gl) return;

    const dt = Math.min(0.05, (now - this.lastFrame) * 0.001);
    this.lastFrame = now;
    const t = (now - this.startTime) * 0.001;

    // Smooth inertial camera movement & theme crossfade
    const lerpFactor = 1 - Math.exp(-dt * 6.5);
    this.scrollPos += (this.scrollTarget - this.scrollPos) * lerpFactor;
    this.smoothMouseX += (this.mouseX - this.smoothMouseX) * (1 - Math.exp(-dt * 5.0));
    this.smoothMouseY += (this.mouseY - this.smoothMouseY) * (1 - Math.exp(-dt * 5.0));
    this.themeMix += (this.themeTarget - this.themeMix) * (1 - Math.exp(-dt * 6.0));

    // Background color interpolation: #050506 -> #f1f0ec
    const bgR = 0.02 + (0.945 - 0.02) * this.themeMix;
    const bgG = 0.02 + (0.941 - 0.02) * this.themeMix;
    const bgB = 0.024 + (0.925 - 0.024) * this.themeMix;
    gl.clearColor(bgR, bgG, bgB, 1.0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    // Build camera matrix with subtle off-center gallery vanishing point + mouse parallax
    const aspect = this.width / Math.max(1, this.height);
    const proj = mat4Perspective((56 * Math.PI) / 180, aspect, 0.25, 95.0);
    const eye: Vec3 = [
      -0.28 + this.smoothMouseX * 0.48,
      -0.18 - this.smoothMouseY * 0.28,
      0.0,
    ];
    const target: Vec3 = [
      -0.62 + this.smoothMouseX * 0.95,
      -0.12 - this.smoothMouseY * 0.55,
      -18.0,
    ];
    const view = mat4LookAt(eye, target, [0, 1, 0]);
    const mvp = mat4Multiply(proj, view);

    // ---- 1. Draw Wireframe Corridor ----
    gl.useProgram(this.wireProg);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.wireBuf);
    gl.enableVertexAttribArray(this.wireLoc.aPosTag);
    gl.vertexAttribPointer(this.wireLoc.aPosTag, 4, gl.FLOAT, false, 16, 0);

    const ringShift = ((this.scrollPos % CORRIDOR.zStep) + CORRIDOR.zStep) % CORRIDOR.zStep;
    const lineR = 1.0 + (0.08 - 1.0) * this.themeMix;
    const lineG = 1.0 + (0.08 - 1.0) * this.themeMix;
    const lineB = 1.0 + (0.1 - 1.0) * this.themeMix;
    const lineAlpha = 0.26 + (0.18 - 0.26) * this.themeMix;

    gl.uniformMatrix4fv(this.wireLoc.uMVP, false, mvp);
    gl.uniform1f(this.wireLoc.uRingShift, ringShift);
    gl.uniform1f(this.wireLoc.uFogNear, CORRIDOR.fogNear);
    gl.uniform1f(this.wireLoc.uFogFar, CORRIDOR.fogFar);
    gl.uniform3f(this.wireLoc.uLineColor, lineR, lineG, lineB);
    gl.uniform1f(this.wireLoc.uLineAlpha, lineAlpha);
    gl.drawArrays(gl.LINES, 0, this.wireCount);

    // ---- 2. Collect visible looping piece instances (sort back-to-front) ----
    const len = this.loopLen;
    const instances: { project: CorridorPiece; zDist: number }[] = [];
    for (let i = 0; i < this.projects.length; i++) {
      const projItem = this.projects[i];
      let relZ = (((projItem.placement.z - this.scrollPos) % len) + len) % len;
      if (relZ > len - 3.0) relZ -= len;
      // Show one loop ahead too so the horizon stays populated
      for (const zDist of [relZ, relZ + len]) {
        if (zDist > -2.5 && zDist < CORRIDOR.fogFar + 14.0) {
          instances.push({ project: projItem, zDist });
        }
      }
    }
    instances.sort((a, b) => b.zDist - a.zDist);

    // ---- 3. Draw Halos & Glowing Artwork Panels ----
    gl.useProgram(this.panelProg);
    gl.uniformMatrix4fv(this.panelLoc.uMVP, false, mvp);
    gl.uniform1f(this.panelLoc.uFogNear, CORRIDOR.fogNear);
    gl.uniform1f(this.panelLoc.uFogFar, CORRIDOR.fogFar);
    gl.uniform1f(this.panelLoc.uTime, t);
    gl.uniform1f(this.panelLoc.uLight, this.themeMix);

    this.hitQuads = [];

    for (const inst of instances) {
      const p = inst.project;
      const targetHover = this.hoveredId === p.id ? 1.0 : 0.0;
      this.hoverSmoothed[p.id] =
        (this.hoverSmoothed[p.id] ?? 0) + (targetHover - (this.hoverSmoothed[p.id] ?? 0)) * (1 - Math.exp(-dt * 10.0));
      const hVal = this.hoverSmoothed[p.id] ?? 0;

      gl.uniform1f(this.panelLoc.uHover, hVal);
      gl.uniform1f(this.panelLoc.uMode, p.shaderMode);
      gl.uniform1f(this.panelLoc.uAspect, p.placement.width / p.placement.height);
      gl.uniform3fv(this.panelLoc.uC0, p.palette.c0);
      gl.uniform3fv(this.panelLoc.uC1, p.palette.c1);
      gl.uniform3fv(this.panelLoc.uC2, p.palette.c2);
      gl.uniform3fv(this.panelLoc.uC3, p.palette.c3);

      // Soft emissive halo behind the panel
      const haloCorners = getPanelQuad(p.placement, inst.zDist, 1.85, -0.05);
      this.writeQuad(haloCorners);
      gl.enableVertexAttribArray(this.panelLoc.aPos);
      gl.vertexAttribPointer(this.panelLoc.aPos, 3, gl.FLOAT, false, 20, 0);
      gl.enableVertexAttribArray(this.panelLoc.aUV);
      gl.vertexAttribPointer(this.panelLoc.aUV, 2, gl.FLOAT, false, 20, 12);

      if (this.themeMix < 0.5) {
        gl.blendFunc(gl.ONE, gl.ONE);
      } else {
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      }
      gl.uniform1f(this.panelLoc.uIsHalo, 1.0);
      gl.drawArrays(gl.TRIANGLES, 0, 6);

      // Crisp rounded glowing artwork panel
      const panelCorners = getPanelQuad(p.placement, inst.zDist, 1.0 + hVal * 0.025, 0.0);
      this.writeQuad(panelCorners);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.uniform1f(this.panelLoc.uIsHalo, 0.0);
      gl.drawArrays(gl.TRIANGLES, 0, 6);

      // Record projected screen quad for pointer hit-testing
      if (inst.zDist > 0.4 && inst.zDist < 42.0) {
        const pts = panelCorners.map((c) => projectPoint(mvp, c, this.width, this.height));
        if (pts.every((pt): pt is ScreenPoint => pt !== null)) {
          this.hitQuads.push({ project: p, quad: pts });
        }
      }
    }

    // ---- 4. Update active piece & hover state ----
    const nextActive = this.computeActiveIndex();
    if (nextActive !== this.activeIndex) {
      this.activeIndex = nextActive;
      if (this.callbacks.onActiveChange) {
        this.callbacks.onActiveChange(nextActive, this.projects[nextActive]);
      }
    }

    if (!this.isPaused && this.isPointerInside) {
      const hit = this.pickPanel(this.pointerClientX, this.pointerClientY);
      const hitId = hit ? hit.id : null;
      if (hitId !== this.hoveredId) {
        this.hoveredId = hitId;
      }
      if (this.callbacks.onHoverChange) {
        this.callbacks.onHoverChange(hit, this.pointerClientX, this.pointerClientY);
      }
    }

    this.rafId = requestAnimationFrame(this.render);
  };

  destroy(): void {
    cancelAnimationFrame(this.rafId);
    window.removeEventListener("resize", this.onWindowResize);
    window.removeEventListener("wheel", this.onWheel);
    window.removeEventListener("pointermove", this.onPointerMove);
    this.canvas.removeEventListener("pointerdown", this.onPointerDown);
    this.canvas.removeEventListener("pointerup", this.onPointerUp);
    this.canvas.removeEventListener("pointerleave", this.onPointerLeave);
  }
}

/**
 * Standalone WebGL animated shader renderer for the open piece drawer canvas.
 */
export class DetailArtworkRenderer {
  private canvas: HTMLCanvasElement;
  private gl: WebGLRenderingContext | null;
  private prog: WebGLProgram | null = null;
  private buf: WebGLBuffer | null = null;
  private loc: DetailLocations | null = null;
  private project: CorridorPiece | null = null;
  private rafId: number | null = null;
  private startTime = performance.now();

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.gl = canvas.getContext("webgl", { antialias: true, alpha: false });
    if (!this.gl) return;

    this.prog = createProgram(this.gl, DETAIL_VS, ARTWORK_FS_CORE);
    this.buf = this.gl.createBuffer();
    this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this.buf);
    this.gl.bufferData(
      this.gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, 1, 1, -1, -1, 1, 1, -1, 1]),
      this.gl.STATIC_DRAW,
    );
    if (!this.prog) return;
    this.loc = {
      aPos: this.gl.getAttribLocation(this.prog, "aPos"),
      uTime: this.gl.getUniformLocation(this.prog, "uTime"),
      uHover: this.gl.getUniformLocation(this.prog, "uHover"),
      uMode: this.gl.getUniformLocation(this.prog, "uMode"),
      uLight: this.gl.getUniformLocation(this.prog, "uLight"),
      uAspect: this.gl.getUniformLocation(this.prog, "uAspect"),
      uIsHalo: this.gl.getUniformLocation(this.prog, "uIsHalo"),
      uC0: this.gl.getUniformLocation(this.prog, "uC0"),
      uC1: this.gl.getUniformLocation(this.prog, "uC1"),
      uC2: this.gl.getUniformLocation(this.prog, "uC2"),
      uC3: this.gl.getUniformLocation(this.prog, "uC3"),
    };
  }

  start(project: CorridorPiece): void {
    this.project = project;
    if (!this.gl || !this.prog || !this.loc) return;
    this.stop();

    const tick = (now: number): void => {
      const gl = this.gl;
      const loc = this.loc;
      const current = this.project;
      if (!gl || !loc || !current) return;

      gl.viewport(0, 0, this.canvas.width, this.canvas.height);
      gl.useProgram(this.prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.buf);
      gl.enableVertexAttribArray(loc.aPos);
      gl.vertexAttribPointer(loc.aPos, 2, gl.FLOAT, false, 0, 0);
      gl.uniform1f(loc.uTime, (now - this.startTime) * 0.001);
      gl.uniform1f(loc.uHover, 0.0);
      gl.uniform1f(loc.uMode, current.shaderMode);
      gl.uniform1f(loc.uLight, 0.0);
      gl.uniform1f(loc.uAspect, this.canvas.width / Math.max(1, this.canvas.height));
      gl.uniform1f(loc.uIsHalo, 0.0);
      gl.uniform3fv(loc.uC0, current.palette.c0);
      gl.uniform3fv(loc.uC1, current.palette.c1);
      gl.uniform3fv(loc.uC2, current.palette.c2);
      gl.uniform3fv(loc.uC3, current.palette.c3);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  stop(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  destroy(): void {
    this.stop();
    this.project = null;
    if (!this.gl) return;
    if (this.buf) this.gl.deleteBuffer(this.buf);
    if (this.prog) this.gl.deleteProgram(this.prog);
    this.buf = null;
    this.prog = null;
    this.loc = null;
  }
}
