"use client";

/* ------------------------------------------------------------------ */
/* scene-details — Wave A equipment micro-detail library for           */
/* BoreholeScene.                                                      */
/*                                                                     */
/* Single source of truth for scene layout constants (BoreholeScene    */
/* imports them from here — one-way dependency, no cycles), seeded     */
/* procedural detail textures, shared geometry singletons, a hardware  */
/* material factory with deliberate roughness/metalness intent, and    */
/* the rebuilt SurfaceKit: wellhead with sanitary seal + bolted        */
/* flanges + real gauge dial, main line with isolating valve, tank     */
/* gooseneck inlet + JoJo-style ribbed wall + outlet manifold, twin    */
/* filter loop on a skid, controller vents/glands, junction box,       */
/* conduit + surface cable runs, plinth tiers.                         */
/*                                                                     */
/* Material discipline encoded here (deliberate, not default):         */
/*   machined steel   rough ~0.34   metal ~0.85                        */
/*   dark steel       rough ~0.44   metal ~0.72                        */
/*   dark iron        rough ~0.80   metal ~0.50                        */
/*   PVC pipe         rough ~0.42   metal ~0.08                        */
/*   painted steel    rough ~0.55   metal ~0.28                        */
/*   concrete         rough ~0.95   metal ~0.02                        */
/*   roto poly tank   rough ~0.60   metal ~0.04                        */
/*   dark cable       rough ~0.92   metal 0.00                         */
/*                                                                     */
/* Draw-call budget: SurfaceKit adds ~60 main-pass draws (7 of them    */
/* instanced); the wellhead stack, tank, twin vessels + skid, control-  */
/* ler, junction box, conduit runs, solar array and plinth cast; ground */
/* plates, plinth tiers, tank wall/lid and vessel shells receive. The   */
/* shadow pass runs VSM (see BoreholeScene's Canvas shadows prop).       */
/* ------------------------------------------------------------------ */

import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";

/* ------------------------------------------------------------------ */
/* Layout constants (imported by BoreholeScene)                        */
/* ------------------------------------------------------------------ */

export const SLAB_W = 11.5;
export const SLAB_D = 5.5;
export const SLAB_H = 0.5;
export const GAP = 0.02;
export const SLAB_COUNT = 5;

export const SHAFT_X = 3.0;
export const SHAFT_R = 0.35;
export const CHANNEL_HW = 0.5; // cutaway channel half-width
export const SHAFT_BOTTOM = -(SLAB_COUNT * (SLAB_H + GAP)); // ≈ -2.6
export const SHAFT_CENTER_Y = SHAFT_BOTTOM / 2;
export const SHAFT_H = -SHAFT_BOTTOM + 0.1;

export const WATER_HIGH = -0.55; // depth 0 → water near the surface
export const WATER_LOW = -2.35; // depth 1 → water deep in the shaft
export const PARTICLE_TOP = 0.3;

/* ruler: borehole metres mapped onto the shaft */
export const RULER_MAX_M = 120;
export const RULER_START = -0.05; // just below the collar
export const RULER_END = SHAFT_BOTTOM + 0.15;

export const yToMetres = (y: number) =>
  Math.max(0, Math.round(((RULER_START - y) / (RULER_START - RULER_END)) * RULER_MAX_M));

export const waterYFor = (d: number) =>
  THREE.MathUtils.lerp(WATER_HIGH, WATER_LOW, THREE.MathUtils.clamp(d, 0, 1));

/* camera framing — do not drift: hero working angle + intro start */
/* Hero inspector framing — filled-panel pass: z 10.3 left ~35% dead panel
   space top/bottom; 8.8 fills the equipment band while the tank right edge
   stays inside frame (solar bleeds off-left deliberately). */
export const CAM_POS: [number, number, number] = [2.75, 0.75, 8.8];
export const CAM_INTRO: [number, number, number] = [8.5, 7.5, 13.5];
export const CAM_FOV = 36;
export const SCENE_SCALE = 0.82;

export const TANK_X = 4.35;

export type SceneColors = {
  water: string;
  waterBright: string;
  gold: string;
  goldBright: string;
  rocks: string[];
};

/* ------------------------------------------------------------------ */
/* Seeded PRNG — deterministic per band, no per-render flicker         */
/* ------------------------------------------------------------------ */

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function finishTexture(tex: THREE.CanvasTexture): THREE.CanvasTexture {
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

/* ------------------------------------------------------------------ */
/* Per-band sediment texture — grain seed, streak density and bedding  */
/* planes vary by band index; a baked top/bottom gradient carries the  */
/* joint-shading read where slabs meet (baked AO at the seams).        */
/* ------------------------------------------------------------------ */

export function makeRockFaceTexture(band: number): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const size = 256;
  const rand = mulberry32(1013 + band * 77);
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const base = 168 + band * 6;
  ctx.fillStyle = `rgb(${base},${base},${base + 4})`;
  ctx.fillRect(0, 0, size, size);

  /* sediment speckle — density and grain coarsen with depth */
  const specks = 3600 + band * 480;
  const grain = 0.4 + band * 0.14;
  for (let i = 0; i < specks; i++) {
    const v = 108 + Math.floor(rand() * 128);
    ctx.fillStyle = `rgba(${v},${v},${v},${0.24 + rand() * 0.34})`;
    const r = grain * (0.5 + rand() * 1.8);
    ctx.beginPath();
    ctx.arc(rand() * size, rand() * size, r, 0, Math.PI * 2);
    ctx.fill();
  }

  /* horizontal deposition streaks */
  const streaks = 26 + band * 5;
  for (let i = 0; i < streaks; i++) {
    const y = rand() * size;
    const h = 1 + rand() * (3 + band);
    const light = rand() > 0.5;
    ctx.fillStyle = light
      ? `rgba(198,198,202,${0.09 + rand() * 0.14})`
      : `rgba(30,32,38,${0.09 + rand() * 0.15})`;
    ctx.fillRect(0, y, size, h);
  }

  /* bedding planes — wider dark bands; every band gets at least two so
     no slab front reads as one flat colour area */
  const beds = Math.max(2, band - 1);
  for (let i = 0; i < beds; i++) {
    const y = rand() * size;
    const h = 4 + rand() * 7;
    ctx.fillStyle = `rgba(20,22,28,${0.1 + rand() * 0.13})`;
    ctx.fillRect(0, y, size, h);
    ctx.fillStyle = `rgba(205,205,210,${0.06 + rand() * 0.07})`;
    ctx.fillRect(0, y + h, size, 1.5);
  }

  /* faint vertical fractures */
  const fractures = 7 + band * 2;
  for (let i = 0; i < fractures; i++) {
    const x = rand() * size;
    ctx.strokeStyle = `rgba(28,30,36,${0.1 + rand() * 0.15})`;
    ctx.lineWidth = 0.7 + rand() * 1.1;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.bezierCurveTo(
      x + (rand() - 0.5) * 26, size * 0.33,
      x + (rand() - 0.5) * 26, size * 0.66,
      x + (rand() - 0.5) * 16, size,
    );
    ctx.stroke();
  }

  /* baked joint shading — contact shadow at the slab top and bottom */
  const shade = ctx.createLinearGradient(0, 0, 0, size);
  shade.addColorStop(0, "rgba(0,0,0,0.3)");
  shade.addColorStop(0.12, "rgba(0,0,0,0)");
  shade.addColorStop(0.86, "rgba(0,0,0,0)");
  shade.addColorStop(1, "rgba(0,0,0,0.34)");
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, size, size);

  const tex = finishTexture(new THREE.CanvasTexture(canvas));
  tex.repeat.set(2.55 - band * 0.18, 1);
  return tex;
}

/* ------------------------------------------------------------------ */
/* Ground plate texture — fine gravel/concrete speckle + hairline      */
/* cracks, tinted by the plate material colour.                        */
/* ------------------------------------------------------------------ */

export function makeGroundTexture(): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const size = 256;
  const rand = mulberry32(7331);
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.fillStyle = "#8f8f8f";
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 3200; i++) {
    const v = 108 + Math.floor(rand() * 110);
    ctx.fillStyle = `rgba(${v},${v},${v},${0.18 + rand() * 0.3})`;
    const r = 0.4 + rand() * 1.9;
    ctx.beginPath();
    ctx.arc(rand() * size, rand() * size, r, 0, Math.PI * 2);
    ctx.fill();
  }
  /* soft patches */
  for (let i = 0; i < 22; i++) {
    const v = rand() > 0.5 ? 200 : 60;
    ctx.fillStyle = `rgba(${v},${v},${v},${0.04 + rand() * 0.07})`;
    ctx.beginPath();
    ctx.ellipse(rand() * size, rand() * size, 14 + rand() * 40, 8 + rand() * 22, rand() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }
  /* hairline cracks */
  for (let i = 0; i < 9; i++) {
    ctx.strokeStyle = `rgba(38,40,46,${0.08 + rand() * 0.12})`;
    ctx.lineWidth = 0.6 + rand() * 0.9;
    ctx.beginPath();
    const sx = rand() * size;
    const sy = rand() * size;
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + (rand() - 0.5) * 60, sy + (rand() - 0.5) * 60);
    ctx.lineTo(sx + (rand() - 0.5) * 110, sy + (rand() - 0.5) * 110);
    ctx.stroke();
  }
  const tex = finishTexture(new THREE.CanvasTexture(canvas));
  tex.repeat.set(2.6, 0.9);
  return tex;
}

/* ------------------------------------------------------------------ */
/* Gauge dial face — bezel, tick ring, red operating band, needle.     */
/* Clamp-wrapped (no repeat).                                          */
/* ------------------------------------------------------------------ */

export function makeGaugeFaceTexture(): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const s = 128;
  const canvas = document.createElement("canvas");
  canvas.width = s;
  canvas.height = s;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const c = s / 2;

  ctx.fillStyle = "#dde4ec";
  ctx.beginPath();
  ctx.arc(c, c, 62, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#10161e";
  ctx.beginPath();
  ctx.arc(c, c, 54, 0, Math.PI * 2);
  ctx.fill();

  /* tick ring — gauge sweeps 270° from 135° */
  for (let i = 0; i <= 40; i++) {
    const a = ((135 + (i / 40) * 270) * Math.PI) / 180;
    const major = i % 5 === 0;
    ctx.strokeStyle = major ? "rgba(226,234,242,0.92)" : "rgba(226,234,242,0.38)";
    ctx.lineWidth = major ? 2.2 : 1;
    const r1 = major ? 38 : 44;
    ctx.beginPath();
    ctx.moveTo(c + Math.cos(a) * r1, c + Math.sin(a) * r1);
    ctx.lineTo(c + Math.cos(a) * 50, c + Math.sin(a) * 50);
    ctx.stroke();
  }
  /* red operating band */
  ctx.strokeStyle = "rgba(210,78,70,0.9)";
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.arc(c, c, 46, (135 * Math.PI) / 180, ((135 + 62) * Math.PI) / 180);
  ctx.stroke();
  /* needle at ~55% of sweep */
  const na = ((135 + 0.55 * 270) * Math.PI) / 180;
  ctx.strokeStyle = "#e8eef4";
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(c - Math.cos(na) * 9, c - Math.sin(na) * 9);
  ctx.lineTo(c + Math.cos(na) * 39, c + Math.sin(na) * 39);
  ctx.stroke();
  ctx.fillStyle = "#c8d2dc";
  ctx.beginPath();
  ctx.arc(c, c, 5, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/* ------------------------------------------------------------------ */
/* Solar module face — cell grid + busbars + sheen.                    */
/* ------------------------------------------------------------------ */

export function makeSolarCellTexture(): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const w = 128;
  const h = 96;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.fillStyle = "#0d1e3c";
  ctx.fillRect(0, 0, w, h);
  const cols = 6;
  const rows = 4;
  const cw = (w - 8) / cols;
  const ch = (h - 8) / rows;
  for (let r = 0; r < rows; r++) {
    for (let cI = 0; cI < cols; cI++) {
      const v = 20 + Math.floor(Math.random() * 10);
      ctx.fillStyle = `rgb(${v},${Math.floor(v * 1.7)},${Math.floor(v * 3.1)})`;
      ctx.fillRect(4 + cI * cw + 1, 4 + r * ch + 1, cw - 2, ch - 2);
    }
  }
  ctx.fillStyle = "rgba(190,205,225,0.4)";
  ctx.fillRect(4 + cw * 2, 4, 1.4, h - 8);
  ctx.fillRect(4 + cw * 4, 4, 1.4, h - 8);
  const sheen = ctx.createLinearGradient(0, 0, w, h);
  sheen.addColorStop(0, "rgba(255,255,255,0.1)");
  sheen.addColorStop(0.4, "rgba(255,255,255,0.02)");
  sheen.addColorStop(1, "rgba(255,255,255,0.08)");
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, w, h);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/* ------------------------------------------------------------------ */
/* Shared geometry singletons — instanced detail primitives reuse one  */
/* buffer each across every consumer.                                  */
/* ------------------------------------------------------------------ */

export const BOLT_GEO = new THREE.CylinderGeometry(1, 1, 1, 6); // hex head
export const JOINT_GEO = new THREE.SphereGeometry(1, 12, 10); // pipe bend ball
export const SLOT_GEO = new THREE.BoxGeometry(1, 1, 1); // clips / vents / ribs-ski
export const RIB_GEO = new THREE.TorusGeometry(1, 0.035, 10, 48); // tank ribs

/* ------------------------------------------------------------------ */
/* Hardware materials — one shared set per theme; every surface        */
/* carries deliberate roughness/metalness.                             */
/* ------------------------------------------------------------------ */

export type HwMats = {
  steel: THREE.MeshStandardMaterial;
  steelBright: THREE.MeshStandardMaterial;
  steelDark: THREE.MeshStandardMaterial;
  iron: THREE.MeshStandardMaterial;
  gasket: THREE.MeshStandardMaterial;
  paintedSteel: THREE.MeshStandardMaterial;
  paintedBlue: THREE.MeshStandardMaterial;
  paintedDark: THREE.MeshStandardMaterial;
  pvc: THREE.MeshStandardMaterial;
  pvcDark: THREE.MeshStandardMaterial;
  pvcCoupler: THREE.MeshStandardMaterial;
  concrete: THREE.MeshStandardMaterial;
  concreteDark: THREE.MeshStandardMaterial;
  poly: THREE.MeshStandardMaterial;
  polyDark: THREE.MeshStandardMaterial;
  cable: THREE.MeshStandardMaterial;
  gold: THREE.MeshStandardMaterial;
};

export function buildHardwareMats(c: SceneColors): HwMats {
  const std = (color: string, roughness: number, metalness: number) =>
    new THREE.MeshStandardMaterial({ color, roughness, metalness });
  return {
    steel: std("#8a95a3", 0.34, 0.85),
    steelBright: std("#a2adb9", 0.3, 0.8),
    steelDark: std("#5d6b7c", 0.44, 0.72),
    iron: std("#2b333e", 0.8, 0.5),
    gasket: std("#131920", 0.92, 0.2),
    paintedSteel: std("#68758a", 0.55, 0.28),
    paintedBlue: std("#2e6fae", 0.5, 0.22),
    paintedDark: std("#243a52", 0.55, 0.25),
    pvc: std("#3f7fb5", 0.42, 0.08),
    pvcDark: std("#35709f", 0.45, 0.08),
    pvcCoupler: std("#2f608e", 0.4, 0.1),
    concrete: std("#9aa1a9", 0.95, 0.02),
    concreteDark: std("#878e96", 0.95, 0.02),
    poly: std("#8b9bac", 0.6, 0.04),
    polyDark: std("#6d7f92", 0.62, 0.04),
    cable: std("#151a21", 0.92, 0.0),
    gold: std(c.goldBright, 0.32, 0.85),
  };
}

export function useHardwareMats(c: SceneColors): HwMats {
  return useMemo(() => buildHardwareMats(c), [c]);
}

/* ------------------------------------------------------------------ */
/* Instanced detail primitives                                         */
/* ------------------------------------------------------------------ */

/* Ring of hex bolts around a horizontal flange (axis = Y). One draw. */
export function BoltRing({
  at = [0, 0, 0],
  radius,
  y,
  count = 6,
  boltR = 0.011,
  boltH = 0.028,
  material,
}: {
  at?: [number, number, number];
  radius: number;
  y?: number;
  count?: number;
  boltR?: number;
  boltH?: number;
  material: THREE.Material;
}) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const cy = y ?? at[1];
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const s = new THREE.Vector3(boltR, boltH, boltR);
    const p = new THREE.Vector3();
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      p.set(at[0] + Math.cos(a) * radius, cy, at[2] + Math.sin(a) * radius);
      m.compose(p, q, s);
      mesh.setMatrixAt(i, m);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, [at, cy, radius, count, boltR, boltH, material]);
  return <instancedMesh ref={ref} args={[BOLT_GEO, material, count]} frustumCulled={false} />;
}

/* Four corner bolts on an explicit footprint (plinth anchor bolts). */
export function BoltQuad({
  positions,
  boltR = 0.014,
  boltH = 0.028,
  material,
}: {
  positions: [number, number, number][];
  boltR?: number;
  boltH?: number;
  material: THREE.Material;
}) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const s = new THREE.Vector3(boltR, boltH, boltR);
    positions.forEach((p, i) => {
      m.compose(new THREE.Vector3(p[0], p[1], p[2]), q, s);
      mesh.setMatrixAt(i, m);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [positions, boltR, boltH, material]);
  return (
    <instancedMesh
      ref={ref}
      args={[BOLT_GEO, material, Math.max(1, positions.length)]}
      frustumCulled={false}
    />
  );
}

/* Clips / straps spaced along a straight span (cable ties, conduit
   saddles). One draw regardless of count. */
export function SpanClips({
  from,
  to,
  count,
  size,
  material,
}: {
  from: [number, number, number];
  to: [number, number, number];
  count: number;
  size: [number, number, number];
  material: THREE.Material;
}) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const s = new THREE.Vector3(size[0], size[1], size[2]);
    for (let i = 0; i < count; i++) {
      const t = count === 1 ? 0.5 : i / (count - 1);
      m.compose(
        new THREE.Vector3(
          THREE.MathUtils.lerp(from[0], to[0], t),
          THREE.MathUtils.lerp(from[1], to[1], t),
          THREE.MathUtils.lerp(from[2], to[2], t),
        ),
        q,
        s,
      );
      mesh.setMatrixAt(i, m);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, [from, to, count, size, material]);
  return (
    <instancedMesh
      ref={ref}
      args={[SLOT_GEO, material, Math.max(1, count)]}
      frustumCulled={false}
    />
  );
}

/* Vertical stack of ventilation slots on a cabinet face. One draw. */
export function VentSlots({
  at,
  count = 4,
  w = 0.07,
  h = 0.008,
  gap = 0.04,
  material,
}: {
  at: [number, number, number];
  count?: number;
  w?: number;
  h?: number;
  gap?: number;
  material: THREE.Material;
}) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const s = new THREE.Vector3(w, h, 0.006);
    for (let i = 0; i < count; i++) {
      m.compose(
        new THREE.Vector3(at[0], at[1] + i * gap, at[2]),
        q,
        s,
      );
      mesh.setMatrixAt(i, m);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, [at, count, w, h, gap, material]);
  return (
    <instancedMesh
      ref={ref}
      args={[SLOT_GEO, material, Math.max(1, count)]}
      frustumCulled={false}
    />
  );
}

/* Horizontal torus rings (tank wall ribs). One draw. */
export function TankRibs({
  at,
  ys,
  radius,
  material,
}: {
  at: [number, number, number];
  ys: number[];
  radius: number;
  material: THREE.Material;
}) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0));
    const s = new THREE.Vector3(radius, radius, radius);
    ys.forEach((y, i) => {
      m.compose(new THREE.Vector3(at[0], y, at[2]), q, s);
      mesh.setMatrixAt(i, m);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [at, ys, radius, material]);
  return (
    <instancedMesh
      ref={ref}
      args={[RIB_GEO, material, Math.max(1, ys.length)]}
      frustumCulled={false}
      castShadow
    />
  );
}

/* Ball joint used as a cheap pipe elbow. */
export function PipeJoint({
  position,
  r,
  material,
}: {
  position: [number, number, number];
  r: number;
  material: THREE.Material;
}) {
  return (
    <mesh position={position} scale={[r, r, r]} geometry={JOINT_GEO} material={material} castShadow />
  );
}

/* Lever-handle ball valve: painted body + dark lever. */
function LeverValve({
  position,
  r = 0.048,
  mats,
}: {
  position: [number, number, number];
  r?: number;
  mats: HwMats;
}) {
  return (
    <group position={position}>
      <mesh rotation={[0, 0, Math.PI / 2]} material={mats.paintedBlue} castShadow>
        <cylinderGeometry args={[r, r, 0.07, 14]} />
      </mesh>
      <mesh position={[0, r * 0.9, 0.055]} rotation={[0.55, 0, 0]} material={mats.paintedDark} castShadow>
        <boxGeometry args={[0.02, 0.012, 0.1]} />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* SurfaceKit — the full surface plant                                 */
/*                                                                     */
/* Layout anchors (unchanged from the shipped scene):                  */
/*   wellhead  x = SHAFT_X (3.0), z = 0      — top of the casing       */
/*   solar     x = -0.7,  z = 0.4           — left segment             */
/*   control   x = -0.25, z = 0.5           — left segment             */
/*   filters   x = 1.78/2.2, z = 0.62       — left segment             */
/*   tank      x = 4.35,  z = 0.3           — right segment            */
/*   main line y = 0.07,  z = 0.38          — pump → tank              */
/*   treatment y = 0.11,  z = 0.62          — tank → filters           */
/* ------------------------------------------------------------------ */

export function SurfaceKit({ c, gold = false }: { c: SceneColors; gold?: boolean }) {
  const hw = useHardwareMats(c);
  const solarTex = useMemo(() => makeSolarCellTexture(), []);
  const gaugeTex = useMemo(() => makeGaugeFaceTexture(), []);
  const boltMat = gold ? hw.gold : hw.steelDark;

  /* pump cable: wellhead cap exit → junction box gland */
  const cableGeom = useMemo(() => {
    const a = new THREE.Vector3(3.045, 0.35, 0.02);
    const b = new THREE.Vector3(1.608, 0.28, 0.5);
    const dir = b.clone().sub(a);
    const len = Math.max(dir.length(), 0.001);
    const q = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      dir.normalize()
    );
    const mid = a.add(b).multiplyScalar(0.5);
    return {
      len,
      q,
      mid: [mid.x, mid.y, mid.z] as [number, number, number],
    };
  }, []);

  const solarFaceMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#ffffff",
        map: solarTex ?? undefined,
        metalness: 0.55,
        roughness: 0.18,
        emissive: "#1d3a6e",
        emissiveIntensity: 0.45,
      }),
    [solarTex]
  );

  const gaugeFaceMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#ffffff",
        map: gaugeTex ?? undefined,
        metalness: 0.1,
        roughness: 0.35,
      }),
    [gaugeTex]
  );

  return (
    <group>
      {/* ---------------------------------------------------------- */}
      {/* WELLHEAD — casing stub, sanitary seal flange with bolt ring, */}
      {/* seal cap + vent + cable exit, live gauge dial, discharge     */}
      {/* elbow routing down to the main line                          */}
      {/* ---------------------------------------------------------- */}
      <group position={[SHAFT_X, 0.05, 0]}>
        {/* casing stub rising out of the collar */}
        <mesh position={[0, 0.1, 0]} material={hw.steel} castShadow>
          <cylinderGeometry args={[0.1, 0.1, 0.2, 16]} />
        </mesh>
        {/* gasket + sanitary seal flange with bolt ring */}
        <mesh position={[0, 0.206, 0]} material={hw.gasket} castShadow>
          <cylinderGeometry args={[0.11, 0.11, 0.01, 20]} />
        </mesh>
        <mesh position={[0, 0.222, 0]} material={hw.steel} castShadow>
          <cylinderGeometry args={[0.16, 0.16, 0.03, 20]} />
        </mesh>
        <BoltRing at={[0, 0, 0]} y={0.222} radius={0.132} count={6} boltR={0.011} boltH={0.028} material={boltMat} />
        {/* seal cap (domed) with vent + submersible cable exit */}
        <mesh position={[0, 0.257, 0]} material={hw.steelBright} castShadow>
          <cylinderGeometry args={[0.115, 0.115, 0.04, 20]} />
        </mesh>
        <mesh position={[0, 0.286, 0]} material={hw.steelDark}>
          <cylinderGeometry args={[0.075, 0.075, 0.018, 16]} />
        </mesh>
        <mesh position={[-0.04, 0.296, 0]} material={hw.steelDark}>
          <cylinderGeometry args={[0.015, 0.015, 0.018, 10]} />
        </mesh>
        <mesh position={[0.045, 0.298, 0]} material={hw.iron}>
          <cylinderGeometry args={[0.014, 0.014, 0.02, 10]} />
        </mesh>
        {/* pressure gauge — live dial face on a stub off the casing */}
        <mesh position={[0, 0.17, 0.13]} rotation={[Math.PI / 2, 0, 0]} material={hw.steelDark}>
          <cylinderGeometry args={[0.013, 0.013, 0.06, 10]} />
        </mesh>
        <mesh position={[0, 0.17, 0.185]} rotation={[Math.PI / 2, 0, 0]} material={hw.steelBright}>
          <cylinderGeometry args={[0.06, 0.06, 0.05, 18]} />
        </mesh>
        <mesh position={[0, 0.17, 0.212]} material={gaugeFaceMat}>
          <circleGeometry args={[0.054, 24]} />
        </mesh>
        {/* discharge elbow: seal → +x → +z → down to the main line */}
        <PipeJoint position={[0.115, 0.26, 0]} r={0.058} material={hw.steel} />
        <mesh position={[0.27, 0.26, 0]} rotation={[0, 0, Math.PI / 2]} material={hw.steel} castShadow>
          <cylinderGeometry args={[0.048, 0.048, 0.31, 12]} />
        </mesh>
        <PipeJoint position={[0.425, 0.26, 0]} r={0.055} material={hw.steel} />
        <mesh position={[0.425, 0.26, 0.19]} rotation={[Math.PI / 2, 0, 0]} material={hw.steel} castShadow>
          <cylinderGeometry args={[0.048, 0.048, 0.42, 12]} />
        </mesh>
        <PipeJoint position={[0.425, 0.26, 0.38]} r={0.055} material={hw.steel} />
        <mesh position={[0.425, 0.14, 0.38]} material={hw.steel} castShadow>
          <cylinderGeometry args={[0.048, 0.048, 0.24, 12]} />
        </mesh>
      </group>

      {/* ---------------------------------------------------------- */}
      {/* MAIN LINE — wellhead drop → isolating valve → tank gooseneck */}
      {/* ---------------------------------------------------------- */}
      <group>
        <mesh position={[3.625, 0.07, 0.38]} rotation={[0, 0, Math.PI / 2]} material={hw.pvc} castShadow>
          <cylinderGeometry args={[0.034, 0.034, 0.55, 12]} />
        </mesh>
        <LeverValve position={[3.64, 0.07, 0.38]} mats={hw} />
        {/* gooseneck: rises past the tank wall and drops into the lid */}
        <mesh position={[3.86, 0.5, 0.38]} material={hw.pvc} castShadow>
          <cylinderGeometry args={[0.034, 0.034, 0.86, 12]} />
        </mesh>
        <PipeJoint position={[3.9, 0.94, 0.38]} r={0.05} material={hw.pvc} />
        <mesh position={[3.99, 0.94, 0.38]} rotation={[0, 0, Math.PI / 2]} material={hw.pvc} castShadow>
          <cylinderGeometry args={[0.034, 0.034, 0.18, 12]} />
        </mesh>
        <PipeJoint position={[4.08, 0.94, 0.38]} r={0.05} material={hw.pvc} />
        <mesh position={[4.08, 0.915, 0.38]} material={hw.pvc} castShadow>
          <cylinderGeometry args={[0.034, 0.034, 0.05, 12]} />
        </mesh>
      </group>

      {/* ---------------------------------------------------------- */}
      {/* STORAGE TANK — ribbed roto-moulded wall (JoJo silhouette),   */}
      {/* access lid, outlet manifold with isolating valve             */}
      {/* ---------------------------------------------------------- */}
      <group position={[TANK_X, 0.05, 0.3]}>
        <mesh position={[0, 0.42, 0]} material={hw.poly} castShadow receiveShadow>
          <cylinderGeometry args={[0.42, 0.42, 0.84, 28]} />
        </mesh>
        <mesh position={[0, 0.85, 0]} material={hw.polyDark} castShadow receiveShadow>
          <cylinderGeometry args={[0.44, 0.44, 0.04, 28]} />
        </mesh>
        {/* ribbed wall — reads as roto-moulded storage, not steel */}
        <TankRibs at={[0, 0, 0]} ys={[0.18, 0.34, 0.5, 0.66]} radius={0.424} material={hw.polyDark} />
        {/* access lid */}
        <mesh position={[0, 0.865, 0]} material={hw.polyDark} castShadow receiveShadow>
          <cylinderGeometry args={[0.3, 0.3, 0.05, 24]} />
        </mesh>
        {/* level strip */}
        <mesh position={[0.432, 0.42, 0]}>
          <boxGeometry args={[0.005, 0.5, 0.02]} />
          <meshStandardMaterial color={c.water} emissive={c.water} emissiveIntensity={0.8} />
        </mesh>
        {/* outlet manifold: stub → isolating valve → treatment loop */}
        <mesh position={[-0.46, 0.06, 0.32]} rotation={[0, 0, Math.PI / 2]} material={hw.pvc} castShadow>
          <cylinderGeometry args={[0.03, 0.03, 0.08, 12]} />
        </mesh>
      </group>
      <LeverValve position={[3.815, 0.11, 0.62]} mats={hw} />

      {/* ---------------------------------------------------------- */}
      {/* TREATMENT LOOP — tank outlet → twin filter vessels on a      */}
      {/* skid, head bridge manifold, changeover arrangement           */}
      {/* ---------------------------------------------------------- */}
      <group>
        {/* west run at z = 0.62 (bridges the cutaway channel) */}
        <mesh position={[2.79, 0.11, 0.62]} rotation={[0, 0, Math.PI / 2]} material={hw.pvcDark} castShadow>
          <cylinderGeometry args={[0.03, 0.03, 2.04, 12]} />
        </mesh>
        {/* support bracket at the left plate edge */}
        <mesh position={[2.45, 0.05, 0.62]} material={hw.iron} castShadow>
          <boxGeometry args={[0.03, 0.1, 0.05]} />
        </mesh>
        {/* riser into the east vessel */}
        <PipeJoint position={[2.2, 0.11, 0.62]} r={0.04} material={hw.pvcDark} />
        <mesh position={[2.2, 0.375, 0.62]} material={hw.pvcDark} castShadow>
          <cylinderGeometry args={[0.03, 0.03, 0.53, 12]} />
        </mesh>
        <PipeJoint position={[2.2, 0.64, 0.62]} r={0.04} material={hw.pvcDark} />
        {/* head bridge manifold between the twin vessels */}
        <mesh position={[1.99, 0.64, 0.62]} rotation={[0, 0, Math.PI / 2]} material={hw.pvcDark} castShadow>
          <cylinderGeometry args={[0.03, 0.03, 0.42, 12]} />
        </mesh>
        {/* riser out of the west vessel */}
        <mesh position={[1.78, 0.375, 0.62]} material={hw.pvcDark} castShadow>
          <cylinderGeometry args={[0.03, 0.03, 0.53, 12]} />
        </mesh>
        <PipeJoint position={[1.78, 0.64, 0.62]} r={0.04} material={hw.pvcDark} />
      </group>

      {/* twin filter vessels — painted steel, clamp bands, skid base */}
      <group position={[1.78, 0, 0.62]}>
        <mesh position={[0.21, 0.025, 0]} material={hw.iron} castShadow receiveShadow>
          <boxGeometry args={[0.66, 0.05, 0.26]} />
        </mesh>
        {[0, 0.42].map((dx, i) => (
          <group key={i} position={[dx, 0, 0]}>
            <mesh position={[0, 0.3, 0]} material={hw.paintedBlue} castShadow receiveShadow>
              <cylinderGeometry args={[0.13, 0.13, 0.6, 18]} />
            </mesh>
            {/* clamp band */}
            <mesh position={[0, 0.3, 0]} rotation={[Math.PI / 2, 0, 0]} material={hw.steelDark} castShadow>
              <torusGeometry args={[0.145, 0.013, 10, 26]} />
            </mesh>
            <mesh position={[0, 0.64, 0]} material={hw.steel} castShadow>
              <cylinderGeometry args={[0.05, 0.05, 0.1, 12]} />
            </mesh>
            <mesh position={[0, 0.6, 0]} material={hw.steelDark} castShadow receiveShadow>
              <cylinderGeometry args={[0.135, 0.135, 0.03, 18]} />
            </mesh>
          </group>
        ))}
      </group>

      {/* ---------------------------------------------------------- */}
      {/* CONTROL BOX — vents, cable gland; conduit runs west to it    */}
      {/* ---------------------------------------------------------- */}
      <group position={[-0.25, 0, 0.5]}>
        <mesh position={[0, 0.16, 0]} material={hw.iron} castShadow>
          <boxGeometry args={[0.05, 0.32, 0.05]} />
        </mesh>
        <mesh position={[0, 0.44, 0]} material={hw.paintedSteel} castShadow receiveShadow>
          <boxGeometry args={[0.3, 0.38, 0.16]} />
        </mesh>
        <mesh position={[0, 0.44, 0.082]} material={hw.paintedDark}>
          <boxGeometry args={[0.24, 0.26, 0.005]} />
        </mesh>
        {/* ventilation slots */}
        <VentSlots at={[-0.02, 0.49, 0.088]} count={4} w={0.07} h={0.008} gap={0.04} material={hw.gasket} />
        {/* status LED */}
        <mesh position={[0.08, 0.56, 0.085]}>
          <sphereGeometry args={[0.012, 8, 8]} />
          <meshBasicMaterial color="#5fe6f8" />
        </mesh>
        {/* cable gland on the box underside */}
        <mesh position={[0, 0.235, 0.02]} material={hw.iron}>
          <cylinderGeometry args={[0.014, 0.014, 0.03, 10]} />
        </mesh>
        {/* conduit drop into the slab duct */}
        <mesh position={[0, 0.155, 0]} material={hw.steelDark} castShadow>
          <cylinderGeometry args={[0.014, 0.014, 0.19, 8]} />
        </mesh>
      </group>

      {/* junction box on a stake: pump cable in, conduit out west */}
      <group>
        <mesh position={[1.5, 0.17, 0.53]} material={hw.iron} castShadow>
          <boxGeometry args={[0.035, 0.34, 0.035]} />
        </mesh>
        <mesh position={[1.5, 0.28, 0.5]} material={hw.paintedSteel} castShadow receiveShadow>
          <boxGeometry args={[0.14, 0.11, 0.08]} />
        </mesh>
        <mesh position={[1.585, 0.28, 0.5]} rotation={[0, 0, Math.PI / 2]} material={hw.iron}>
          <cylinderGeometry args={[0.014, 0.014, 0.03, 10]} />
        </mesh>
        {/* conduit: junction → controller, saddled to the plate */}
        <mesh position={[0.66, 0.2, 0.5]} rotation={[0, 0, Math.PI / 2]} material={hw.steelDark} castShadow>
          <cylinderGeometry args={[0.016, 0.016, 1.53, 8]} />
        </mesh>
        <SpanClips from={[1.2, 0.2, 0.5]} to={[0.2, 0.2, 0.5]} count={3} size={[0.024, 0.032, 0.048]} material={hw.iron} />
      </group>

      {/* pump power cable: cap exit → junction gland */}
      <mesh position={cableGeom.mid} quaternion={cableGeom.q} material={hw.cable}>
        <cylinderGeometry args={[0.009, 0.009, cableGeom.len, 6]} />
      </mesh>

      {/* ---------------------------------------------------------- */}
      {/* SOLAR ARRAY — posts, rails, cell-grid modules                */}
      {/* ---------------------------------------------------------- */}
      <group position={[-0.7, 0.05, 0.4]}>
        {[-0.5, 0.5].map((x, i) => (
          <group key={i} position={[x, 0, 0]}>
            <mesh position={[0, 0.18, 0]} material={hw.iron} castShadow>
              <boxGeometry args={[0.04, 0.36, 0.04]} />
            </mesh>
            {/* mounting rail under the module */}
            <mesh position={[0, 0.402, 0.004]} rotation={[-0.42, 0, 0]} material={hw.steelDark} castShadow>
              <boxGeometry args={[0.74, 0.018, 0.05]} />
            </mesh>
            <mesh position={[0, 0.42, 0]} rotation={[-0.42, 0, 0]} material={hw.paintedDark} castShadow>
              <boxGeometry args={[0.72, 0.02, 0.5]} />
            </mesh>
            <mesh position={[0, 0.435, -0.02]} rotation={[-0.42, 0, 0]} material={solarFaceMat}>
              <boxGeometry args={[0.66, 0.005, 0.44]} />
            </mesh>
            {/* gold mount bolt — hardware accent */}
            {gold ? (
              <mesh position={[0, 0.36, 0.07]}>
                <sphereGeometry args={[0.016, 8, 8]} />
                <meshStandardMaterial color={c.goldBright} metalness={0.85} roughness={0.3} />
              </mesh>
            ) : null}
          </group>
        ))}
      </group>

      {/* ---------------------------------------------------------- */}
      {/* PLINTH — two-tier concrete with apron + anchor bolts         */}
      {/* ---------------------------------------------------------- */}
      <group position={[SHAFT_X, 0, 0]}>
        <mesh position={[0, 0.025, 0.1]} material={hw.concrete} castShadow receiveShadow>
          <boxGeometry args={[0.72, 0.05, 0.52]} />
        </mesh>
        <mesh position={[0, 0.075, 0.08]} material={hw.concreteDark} castShadow receiveShadow>
          <boxGeometry args={[0.52, 0.05, 0.36]} />
        </mesh>
        {/* sanitary apron around the casing */}
        <mesh position={[0, 0.105, 0.08]} material={hw.concreteDark} castShadow receiveShadow>
          <cylinderGeometry args={[0.19, 0.19, 0.012, 24]} />
        </mesh>
        <BoltQuad
          positions={[
            [-0.2, 0.115, -0.06],
            [0.2, 0.115, -0.06],
            [-0.2, 0.115, 0.22],
            [0.2, 0.115, 0.22],
          ]}
          material={boltMat}
        />
      </group>
    </group>
  );
}
