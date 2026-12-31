"use client";

/* ------------------------------------------------------------------ */
/* BoreholeScene — stylised 3D underground cross-section for the       */
/* "System Design" section. Self-contained: no textures, no models.    */
/*                                                                     */
/* Props:                                                              */
/*   depth ∈ [0, 1] — scroll-driven. 0 = water table high/shallow      */
/*   with a level camera; 1 = water table deep and the view tilts      */
/*   downward into the shaft. Internal damping smooths prop jumps.     */
/*   Parent must provide a sized wrapper div.                          */
/*                                                                     */
/* Features: HUD annotations with leader lines, depth ruler with       */
/* travelling marker, surface kit (wellhead / solar / tank), animated  */
/* flow line, bubbles, shimmer + splash ripple, blueprint edges,       */
/* one-time camera intro. All static under reduced motion.             */
/* ------------------------------------------------------------------ */

import {
  Component,
  Suspense,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentRef,
  type ReactNode,
} from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Edges, Html, Line, OrbitControls, Sparkles, useGLTF } from "@react-three/drei";
import * as THREE from "three";

/* ------------------------------------------------------------------ */
/* Palette & layout constants                                          */
/* ------------------------------------------------------------------ */

/* Scene colours are theme-driven: the component reads --scene-* CSS
   vars set by the active theme (see index.css) and re-reads them when
   the owner theme explorer dispatches jj-theme-change. */

type SceneColors = {
  water: string;
  waterBright: string;
  gold: string;
  goldBright: string;
  rocks: string[];
};

/* Rock colours: regraded to real geology hues (topsoil brown → ochre clay →
   grey quartzite → dolomite → deep slate). The live tokens in
   styles/readability.css override these defaults. */
const DEFAULT_COLORS: SceneColors = {
  water: "hsl(187 70% 50%)",
  waterBright: "hsl(187 85% 62%)",
  gold: "hsl(38 60% 55%)",
  goldBright: "hsl(42 70% 64%)",
  rocks: [
    "hsl(28 26% 24%)",
    "hsl(32 30% 32%)",
    "hsl(210 14% 38%)",
    "hsl(215 12% 29%)",
    "hsl(222 16% 20%)",
  ],
};

function readSceneColors(): SceneColors {
  try {
    const cs = getComputedStyle(document.documentElement);
    const get = (name: string, fallback: string) => {
      const v = cs.getPropertyValue(name).trim();
      if (!v) return fallback;
      /* three.js parses "hsl(240, 30%, 32%)" — comma syntax only */
      return `hsl(${v.split(/\s+/).join(", ")})`;
    };
    return {
      water: get("--scene-water", DEFAULT_COLORS.water),
      waterBright: get("--scene-water-bright", DEFAULT_COLORS.waterBright),
      gold: get("--scene-gold", DEFAULT_COLORS.gold),
      goldBright: get("--scene-gold-bright", DEFAULT_COLORS.goldBright),
      rocks: [1, 2, 3, 4, 5].map((i) =>
        get(`--scene-rock-${i}`, DEFAULT_COLORS.rocks[i - 1])
      ),
    };
  } catch {
    return DEFAULT_COLORS;
  }
}

function useSceneColors(): SceneColors {
  const [c, setC] = useState<SceneColors>(() =>
    typeof document !== "undefined" ? readSceneColors() : DEFAULT_COLORS
  );
  useEffect(() => {
    const on = () => setC(readSceneColors());
    window.addEventListener("jj-theme-change", on);
    return () => window.removeEventListener("jj-theme-change", on);
  }, []);
  return c;
}

const SLAB_W = 11.5;
const SLAB_D = 5.5;
const SLAB_H = 0.5;
const GAP = 0.02;
const SLAB_COUNT = 5;

const SHAFT_X = 3.0;
const SHAFT_R = 0.35;
const CHANNEL_HW = 0.5; // cutaway channel half-width
const SHAFT_BOTTOM = -(SLAB_COUNT * (SLAB_H + GAP)); // ≈ -2.6
const SHAFT_CENTER_Y = SHAFT_BOTTOM / 2;
const SHAFT_H = -SHAFT_BOTTOM + 0.1;

const WATER_HIGH = -0.55; // depth 0 → water near the surface
const WATER_LOW = -2.35; // depth 1 → water deep in the shaft
const PARTICLE_TOP = 0.3;

/* ruler: borehole metres mapped onto the shaft */
const RULER_MAX_M = 120;
const RULER_START = -0.05; // just below the collar
const RULER_END = SHAFT_BOTTOM + 0.15;
const yToMetres = (y: number) =>
  Math.max(0, Math.round(((RULER_START - y) / (RULER_START - RULER_END)) * RULER_MAX_M));

const waterYFor = (d: number) =>
  THREE.MathUtils.lerp(WATER_HIGH, WATER_LOW, THREE.MathUtils.clamp(d, 0, 1));

/* camera framing — low enough that the strata side faces read */
/* Hero working angle: nearly head-on down the cutaway slot (slot centre is
   SHAFT_X - 0.6 in world x) so the pump, casing and water read clearly. */
const CAM_POS: [number, number, number] = [2.75, 0.85, 10.3];
const CAM_INTRO: [number, number, number] = [8.5, 7.5, 13.5];
const CAM_FOV = 36;
const SCENE_SCALE = 0.82;

type AnimProps = { depth: number; reduced: boolean };

/* ------------------------------------------------------------------ */
/* Strata — split slabs around the shaft channel, blueprint edges      */
/* ------------------------------------------------------------------ */

/* Procedural sediment texture — greyscale noise + horizontal streaks so the
   strata read as rock, not flat boxes. Tinted per-slab by material colour. */
function makeRockTexture(): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.fillStyle = "#b4b4b4";
  ctx.fillRect(0, 0, size, size);
  /* sediment speckle */
  for (let i = 0; i < 5200; i++) {
    const v = 130 + Math.floor(Math.random() * 105);
    ctx.fillStyle = `rgba(${v},${v},${v},${0.24 + Math.random() * 0.3})`;
    const r = 0.4 + Math.random() * 1.7;
    ctx.beginPath();
    ctx.arc(Math.random() * size, Math.random() * size, r, 0, Math.PI * 2);
    ctx.fill();
  }
  /* horizontal deposition streaks */
  for (let i = 0; i < 34; i++) {
    const y = Math.random() * size;
    const h = 1 + Math.random() * 4;
    ctx.fillStyle = `rgba(${Math.random() > 0.5 ? 190 : 40},${Math.random() > 0.5 ? 190 : 40},${Math.random() > 0.5 ? 195 : 45},${0.08 + Math.random() * 0.14})`;
    ctx.fillRect(0, y, size, h);
  }
  /* faint vertical fractures */
  for (let i = 0; i < 10; i++) {
    const x = Math.random() * size;
    ctx.strokeStyle = `rgba(30,32,38,${0.12 + Math.random() * 0.16})`;
    ctx.lineWidth = 0.7 + Math.random() * 1.1;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.bezierCurveTo(
      x + (Math.random() - 0.5) * 26, size * 0.33,
      x + (Math.random() - 0.5) * 26, size * 0.66,
      x + (Math.random() - 0.5) * 16, size,
    );
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2.4, 1);
  tex.anisotropy = 4;
  return tex;
}

function Strata({ c, gold = false }: { c: SceneColors; gold?: boolean }) {
  const slabs = useMemo(
    () =>
      c.rocks.map((color, i) => ({
        color,
        y: -(i * (SLAB_H + GAP)) - SLAB_H / 2,
      })),
    [c.rocks]
  );
  /* material sets: front face (pz, index 4) and top (py, index 2) carry the
     sediment texture tinted by the rock colour; sides stay plain + darker */
  const texture = useMemo(() => makeRockTexture(), []);
  const rockMats = useMemo(() => {
    return c.rocks.map((color) => {
      const tint = new THREE.Color(color);
      const side = new THREE.MeshStandardMaterial({
        color: tint.clone().multiplyScalar(0.78),
        roughness: 0.96,
        metalness: 0.02,
      });
      const top = new THREE.MeshStandardMaterial({
        color: tint.clone().multiplyScalar(1.12),
        roughness: 0.9,
        metalness: 0.02,
        map: texture ?? undefined,
      });
      const front = new THREE.MeshStandardMaterial({
        color: tint,
        roughness: 0.86,
        metalness: 0.03,
        map: texture ?? undefined,
      });
      return [side, side, top, side, front, side] as THREE.MeshStandardMaterial[];
    });
  }, [c.rocks, texture]);
  const seams = useMemo(
    () =>
      Array.from(
        { length: SLAB_COUNT - 1 },
        (_, i) => -(i + 1) * (SLAB_H + GAP) + GAP / 2
      ),
    []
  );

  const leftW = SHAFT_X - CHANNEL_HW - -SLAB_W / 2;
  const leftCx = (-SLAB_W / 2 + (SHAFT_X - CHANNEL_HW)) / 2;
  const rightW = SLAB_W / 2 - (SHAFT_X + CHANNEL_HW);
  const rightCx = ((SHAFT_X + CHANNEL_HW) + SLAB_W / 2) / 2;

  const edgeProps = useMemo(
    () => ({ color: c.water, opacity: 0.28, transparent: true, threshold: 15 }) as const,
    [c.water]
  );

  return (
    <group>
      {slabs.map((slab, i) => (
        <group key={`slab-${i}`}>
          <mesh position={[leftCx, slab.y, 0]} castShadow receiveShadow material={rockMats[i]}>
            <boxGeometry args={[leftW, SLAB_H, SLAB_D]} />
            <Edges {...edgeProps} />
          </mesh>
          <mesh position={[rightCx, slab.y, 0]} castShadow receiveShadow material={rockMats[i]}>
            <boxGeometry args={[rightW, SLAB_H, SLAB_D]} />
            <Edges {...edgeProps} />
          </mesh>
        </group>
      ))}
      {seams.map((y, i) => (
        <group key={`seam-${i}`}>
          <mesh position={[leftCx, y, 0]}>
            <boxGeometry args={[leftW, 0.01, SLAB_D]} />
            <meshStandardMaterial
              color="#0c1016"
              emissive={gold ? c.goldBright : c.water}
              emissiveIntensity={gold ? 0.75 : 0.9}
              transparent
              opacity={gold ? 0.3 : 0.35}
              roughness={0.6}
            />
          </mesh>
          <mesh position={[rightCx, y, 0]}>
            <boxGeometry args={[rightW, 0.01, SLAB_D]} />
            <meshStandardMaterial
              color="#0c1016"
              emissive={gold ? c.goldBright : c.water}
              emissiveIntensity={gold ? 0.75 : 0.9}
              transparent
              opacity={gold ? 0.3 : 0.35}
              roughness={0.6}
            />
          </mesh>
        </group>
      ))}
      {/* ground plate on the surface — split around the channel */}
      <group>
        <mesh position={[leftCx, 0.02, 0]}>
          <boxGeometry args={[leftW, 0.04, SLAB_D]} />
          <meshStandardMaterial color="#26344a" roughness={0.55} metalness={0.3} />
          <Edges {...edgeProps} />
        </mesh>
        <mesh position={[rightCx, 0.02, 0]}>
          <boxGeometry args={[rightW, 0.04, SLAB_D]} />
          <meshStandardMaterial color="#26344a" roughness={0.55} metalness={0.3} />
          <Edges {...edgeProps} />
        </mesh>
      </group>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Surface kit — wellhead, pressure gauge, solar array, storage tank   */
/* ------------------------------------------------------------------ */

function SurfaceKit({ c, gold = false }: { c: SceneColors; gold?: boolean }) {
  const steel = "#7d8b9c";
  return (
    <group>
      {/* wellhead at the collar */}
      <group position={[SHAFT_X, 0.05, 0]}>
        <mesh position={[0, 0.1, 0]}>
          <cylinderGeometry args={[0.1, 0.1, 0.2, 16]} />
          <meshStandardMaterial color={steel} metalness={0.7} roughness={0.3} />
        </mesh>
        {/* elbow */}
        <mesh position={[0.14, 0.24, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.05, 0.05, 0.3, 12]} />
          <meshStandardMaterial color={steel} metalness={0.7} roughness={0.3} />
        </mesh>
        {/* pressure gauge */}
        <mesh position={[-0.16, 0.26, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.07, 0.07, 0.03, 20]} />
          <meshStandardMaterial color="#aeb9c6" metalness={0.5} roughness={0.35} />
        </mesh>
        <mesh position={[-0.16, 0.28, 0]}>
          <cylinderGeometry args={[0.05, 0.05, 0.01, 20]} />
          <meshStandardMaterial color="#e8eef4" emissive={c.water} emissiveIntensity={0.35} />
        </mesh>
      </group>

      {/* solar array on the left segment — kept near the collar so the
          hero framing catches it */}
      <group position={[-0.7, 0.05, 0.4]}>
        {[-0.5, 0.5].map((x, i) => (
          <group key={i} position={[x, 0, 0]}>
            {/* posts */}
            <mesh position={[0, 0.18, 0]}>
              <boxGeometry args={[0.04, 0.36, 0.04]} />
              <meshStandardMaterial color="#39465a" metalness={0.4} roughness={0.6} />
            </mesh>
            {/* tilted panel */}
            <mesh position={[0, 0.42, 0]} rotation={[-0.42, 0, 0]}>
              <boxGeometry args={[0.72, 0.02, 0.5]} />
              <meshStandardMaterial color="#1d2c4e" metalness={0.6} roughness={0.25} />
            </mesh>
            <mesh position={[0, 0.435, -0.02]} rotation={[-0.42, 0, 0]}>
              <boxGeometry args={[0.66, 0.005, 0.44]} />
              <meshStandardMaterial
                color="#3d5a8c"
                metalness={0.8}
                roughness={0.15}
                emissive="#2b4d8f"
                emissiveIntensity={0.4}
              />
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

      {/* storage tank on the right segment */}
      <group position={[4.35, 0.05, 0.3]}>
        <mesh position={[0, 0.42, 0]}>
          <cylinderGeometry args={[0.42, 0.42, 0.84, 28]} />
          <meshStandardMaterial color="#9aa7b4" metalness={0.35} roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.85, 0]}>
          <cylinderGeometry args={[0.44, 0.44, 0.04, 28]} />
          <meshStandardMaterial color="#b9c3cd" metalness={0.4} roughness={0.4} />
        </mesh>
        {/* level strip */}
        <mesh position={[0.43, 0.42, 0]}>
          <boxGeometry args={[0.005, 0.5, 0.02]} />
          <meshStandardMaterial color={c.water} emissive={c.water} emissiveIntensity={0.8} />
        </mesh>
        {/* tank tap */}
        <mesh position={[0.44, 0.12, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.02, 0.02, 0.1, 10]} />
          <meshStandardMaterial color="#7d8b9c" metalness={0.7} roughness={0.35} />
        </mesh>
      </group>

      {/* pump controller / inverter on a stand — conduit drops to the slab
          and runs to the wellhead (the electrical story, in miniature) */}
      <group position={[-0.25, 0, 0.5]}>
        <mesh position={[0, 0.16, 0]}>
          <boxGeometry args={[0.05, 0.32, 0.05]} />
          <meshStandardMaterial color="#39465a" metalness={0.4} roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.44, 0]}>
          <boxGeometry args={[0.3, 0.38, 0.16]} />
          <meshStandardMaterial color="#68758a" metalness={0.45} roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.44, 0.082]}>
          <boxGeometry args={[0.24, 0.26, 0.005]} />
          <meshStandardMaterial color="#46536a" metalness={0.3} roughness={0.4} />
        </mesh>
        {/* status LED */}
        <mesh position={[0.08, 0.56, 0.085]}>
          <sphereGeometry args={[0.012, 8, 8]} />
          <meshBasicMaterial color="#5fe6f8" />
        </mesh>
        {/* conduit: box -> slab -> wellhead */}
        <mesh position={[0, 0.06, 0]}>
          <cylinderGeometry args={[0.014, 0.014, 0.28, 8]} />
          <meshStandardMaterial color="#39465a" metalness={0.4} roughness={0.6} />
        </mesh>
      </group>

      {/* filtration train — two pressure vessels with valve heads, fed by
          the ground pipe run between wellhead and tank */}
      <group position={[1.78, 0, 0.38]}>
        {[0, 0.42].map((dx, i) => (
          <group key={i} position={[dx, 0, 0]}>
            <mesh position={[0, 0.3, 0]}>
              <cylinderGeometry args={[0.13, 0.13, 0.6, 18]} />
              <meshStandardMaterial color="#2e6fae" metalness={0.35} roughness={0.45} />
            </mesh>
            <mesh position={[0, 0.64, 0]}>
              <cylinderGeometry args={[0.05, 0.05, 0.1, 12]} />
              <meshStandardMaterial color="#8b96a3" metalness={0.7} roughness={0.3} />
            </mesh>
            <mesh position={[0, 0.6, 0]}>
              <cylinderGeometry args={[0.135, 0.135, 0.03, 18]} />
              <meshStandardMaterial color="#5d6b7c" metalness={0.5} roughness={0.4} />
            </mesh>
          </group>
        ))}
      </group>

      {/* ground pipe run: wellhead -> filtration -> tank, with riser elbows */}
      <group position={[0, 0.07, 0.38]}>
        <mesh position={[2.4, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.032, 0.032, 1.5, 10]} />
          <meshStandardMaterial color="#3f7fb5" metalness={0.3} roughness={0.45} />
        </mesh>
        <mesh position={[4.35, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.032, 0.032, 2.35, 10]} />
          <meshStandardMaterial color="#3f7fb5" metalness={0.3} roughness={0.45} />
        </mesh>
        {/* riser elbows up to the tank inlet */}
        <mesh position={[4.35, 0.16, 0]}>
          <cylinderGeometry args={[0.032, 0.032, 0.34, 10]} />
          <meshStandardMaterial color="#3f7fb5" metalness={0.3} roughness={0.45} />
        </mesh>
      </group>

      {/* concrete plinth + anchor bolts under the wellhead */}
      <group position={[SHAFT_X, 0, 0]}>
        <mesh position={[0, 0.025, 0.1]}>
          <boxGeometry args={[0.72, 0.05, 0.52]} />
          <meshStandardMaterial color="#8d97a5" metalness={0.1} roughness={0.85} />
        </mesh>
        {[
          [-0.28, -0.12],
          [0.28, -0.12],
          [-0.28, 0.3],
          [0.28, 0.3],
        ].map(([bx, bz], i) => (
          <mesh key={i} position={[bx, 0.06, bz]}>
            <cylinderGeometry args={[0.014, 0.014, 0.03, 8]} />
            <meshStandardMaterial color={c.goldBright} metalness={0.8} roughness={0.35} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Borehole shaft — liner, collar, cable, pump (with life)             */
/* ------------------------------------------------------------------ */

function BoreholeShaft({
  reduced,
  c,
  gold = false,
  pumpUrl,
}: {
  reduced: boolean;
  c: SceneColors;
  gold?: boolean;
  pumpUrl?: string;
}) {
  const pumpRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (reduced) return;
    if (pumpRef.current) {
      pumpRef.current.position.y = -2.0 + Math.sin(clock.elapsedTime * 34) * 0.004;
    }
  });

  return (
    <group position={[SHAFT_X, 0, 0]}>
      {/* dark open liner — BackSide so the near wall reads as cut away */}
      <mesh position={[0, SHAFT_CENTER_Y, 0]}>
        <cylinderGeometry args={[SHAFT_R, SHAFT_R, SHAFT_H, 32, 1, true]} />
        <meshStandardMaterial
          color="#0d1420"
          roughness={0.7}
          metalness={0.15}
          side={THREE.BackSide}
          emissive="#16273c"
          emissiveIntensity={0.55}
        />
      </mesh>
      {/* casing collar ring — brushed gold in the Descent chapter */}
      <mesh position={[0, 0.05, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.38, 0.055, 16, 40]} />
        <meshStandardMaterial
          color={gold ? c.goldBright : "#8b96a3"}
          metalness={gold ? 0.85 : 0.7}
          roughness={gold ? 0.32 : 0.3}
        />
      </mesh>
      {/* gold practical — warm ring light at the collar */}
      {gold ? (
        <pointLight
          position={[0, 0.5, 0.55]}
          color={c.goldBright}
          intensity={1.15}
          distance={2.4}
          decay={1.6}
        />
      ) : null}
      {/* suspension cable */}
      <mesh position={[0, -0.85, 0]}>
        <cylinderGeometry args={[0.01, 0.01, 1.6, 6]} />
        <meshStandardMaterial color="#11161f" roughness={0.9} />
      </mesh>
      {/* steel casing — visible inside the slot, above the water line */}
      <mesh position={[0, SHAFT_CENTER_Y + 0.15, 0]}>
        <cylinderGeometry args={[0.27, 0.27, SHAFT_H * 0.55, 24, 1, true]} />
        <meshStandardMaterial
          color="#5d6b7c"
          metalness={0.65}
          roughness={0.42}
          side={THREE.DoubleSide}
        />
      </mesh>
      {/* centraliser rings — real borehole anatomy */}
      {[-0.45, -1.35, -2.25].map((y, i) => (
        <mesh key={i} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.245, 0.014, 8, 26]} />
          <meshStandardMaterial color="#7d8b9c" metalness={0.7} roughness={0.4} />
        </mesh>
      ))}
      {/* rising main: water travels up the blue PVC column beside the cable */}
      <mesh position={[0.06, -0.875, 0]}>
        <cylinderGeometry args={[0.034, 0.034, 2.25, 12]} />
        <meshStandardMaterial color="#3f7fb5" metalness={0.3} roughness={0.45} />
      </mesh>
      {/* pump power cable, strapped alongside */}
      <mesh position={[-0.07, -0.875, 0]}>
        <cylinderGeometry args={[0.012, 0.012, 2.25, 8]} />
        <meshStandardMaterial color="#11161f" roughness={0.9} />
      </mesh>
      {/* submersible pump (procedural by default; small GLB slot available) */}
      <group ref={pumpRef} position={[0, -2.0, 0]}>
        <PumpMesh url={pumpUrl} gold={gold} c={c} />
      </group>
    </group>
  );
}

/* Procedural pump — zero external bytes, blueprint-grade detail */
function ProceduralPump({ gold, c }: { gold: boolean; c: SceneColors }) {
  const statusRef = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (statusRef.current) {
      const m = statusRef.current.material as THREE.MeshBasicMaterial;
      m.opacity = 0.55 + Math.sin(clock.elapsedTime * 3.4) * 0.45;
    }
  });
  return (
    <group>
      <mesh>
        <cylinderGeometry args={[0.15, 0.15, 0.46, 20]} />
        <meshStandardMaterial
          color="#46587a"
          metalness={0.6}
          roughness={0.35}
          emissive="#1d3a56"
          emissiveIntensity={0.5}
        />
      </mesh>
      <mesh position={[0, 0.3, 0]}>
        <boxGeometry args={[0.22, 0.13, 0.22]} />
        <meshStandardMaterial
          color="#52627a"
          metalness={0.5}
          roughness={0.45}
          emissive="#22344e"
          emissiveIntensity={0.4}
        />
      </mesh>
      {/* screened intake bands — where the water enters */}
      {[-0.24, -0.34].map((y, i) => (
        <mesh key={i} position={[0, y, 0]}>
          <cylinderGeometry args={[0.152, 0.152, 0.035, 20]} />
          <meshStandardMaterial color="#22303f" metalness={0.5} roughness={0.5} emissive="#0f2f42" emissiveIntensity={0.7} />
        </mesh>
      ))}
      {/* motor section below the wet end */}
      <mesh position={[0, -0.34, 0]}>
        <cylinderGeometry args={[0.145, 0.145, 0.22, 20]} />
        <meshStandardMaterial color="#2f3a4a" metalness={0.65} roughness={0.4} />
      </mesh>
      <mesh position={[0, -0.47, 0]}>
        <coneGeometry args={[0.09, 0.09, 16]} />
        <meshStandardMaterial color="#26303c" metalness={0.6} roughness={0.45} />
      </mesh>
      {/* gold motor bands — hardware accent */}
      {gold ? (
        <>
          <mesh position={[0, -0.16, 0]}>
            <cylinderGeometry args={[0.153, 0.153, 0.028, 20]} />
            <meshStandardMaterial color={c.gold} metalness={0.85} roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.235, 0]}>
            <cylinderGeometry args={[0.161, 0.161, 0.02, 20]} />
            <meshStandardMaterial color={c.goldBright} metalness={0.85} roughness={0.3} />
          </mesh>
        </>
      ) : null}
      {/* status glow — reads at any angle */}
      <mesh ref={statusRef} position={[0, 0.08, 0.16]}>
        <sphereGeometry args={[0.035, 12, 12]} />
        <meshBasicMaterial color={c.waterBright} transparent toneMapped={false} />
      </mesh>
    </group>
  );
}

/* GLB pump slot — supply public/models/pump.glb (<200 KB, <40k tris);
   load failure falls back to the procedural pump, never breaking the page */
function PumpMesh({ url, gold, c }: { url?: string; gold: boolean; c: SceneColors }) {
  if (!url) return <ProceduralPump gold={gold} c={c} />;
  return (
    <PumpBoundary fallback={<ProceduralPump gold={gold} c={c} />}>
      <Suspense fallback={<ProceduralPump gold={gold} c={c} />}>
        <GltfPump url={url} c={c} />
      </Suspense>
    </PumpBoundary>
  );
}

function GltfPump({ url, c }: { url: string; c: SceneColors }) {
  const { scene } = useGLTF(url) as unknown as { scene: THREE.Group };
  const inner = useMemo(() => {
    const clone = scene.clone(true);
    const box = new THREE.Box3().setFromObject(clone);
    const size = new THREE.Vector3();
    box.getSize(size);
    clone.scale.setScalar(0.5 / Math.max(size.y, 0.0001));
    const box2 = new THREE.Box3().setFromObject(clone);
    const center = new THREE.Vector3();
    box2.getCenter(center);
    clone.position.sub(center);
    return clone;
  }, [scene]);
  return (
    <group>
      <primitive object={inner} />
      <mesh position={[0, 0.08, 0.17]}>
        <sphereGeometry args={[0.035, 12, 12]} />
        <meshBasicMaterial color={c.waterBright} transparent opacity={0.9} toneMapped={false} />
      </mesh>
    </group>
  );
}

class PumpBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

/* ------------------------------------------------------------------ */
/* Water table — glowing disc, shimmer, ripple, pulsing light          */
/* ------------------------------------------------------------------ */

function WaterTable({
  depth,
  reduced,
  c,
  depthRef,
}: AnimProps & { c: SceneColors; depthRef?: { current: number } }) {
  const groupRef = useRef<THREE.Group>(null);
  const lightRef = useRef<THREE.PointLight>(null);
  const shimmerRef = useRef<THREE.Mesh>(null);
  const rippleRef = useRef<THREE.Mesh>(null);
  const smooth = useRef(depth);

  useFrame(({ clock }, delta) => {
    /* scrub channel wins when present (written by the chapter on scroll) */
    const target = depthRef ? depthRef.current : depth;
    smooth.current = reduced
      ? target
      : THREE.MathUtils.damp(smooth.current, target, 4, delta);
    const y = waterYFor(smooth.current);
    if (groupRef.current) groupRef.current.position.y = y;
    if (lightRef.current) {
      lightRef.current.position.y = 0.4;
      lightRef.current.intensity = reduced
        ? 2.2
        : 2.0 + Math.sin(clock.elapsedTime * 1.7) * 0.45;
    }
    if (shimmerRef.current && !reduced) {
      const t = clock.elapsedTime;
      shimmerRef.current.scale.setScalar(1 + Math.sin(t * 1.9) * 0.06);
      (shimmerRef.current.material as THREE.MeshBasicMaterial).opacity =
        0.35 + Math.sin(t * 1.9) * 0.2;
    }
    if (rippleRef.current && !reduced) {
      const cycle = (clock.elapsedTime * 0.5) % 1;
      rippleRef.current.scale.setScalar(1 + cycle * 2.4);
      (rippleRef.current.material as THREE.MeshBasicMaterial).opacity =
        0.5 * (1 - cycle);
    }
  });

  return (
    <group position={[SHAFT_X, waterYFor(depth), 0]}>
      <group ref={groupRef}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.3, 48]} />
          <meshBasicMaterial color={c.water} transparent opacity={1} toneMapped={false} />
        </mesh>
        {/* shimmer halo */}
        <mesh ref={shimmerRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]}>
          <ringGeometry args={[0.3, 0.44, 48]} />
          <meshBasicMaterial
            color={c.waterBright}
            transparent
            opacity={0.45}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
        {/* splash ripple */}
        <mesh ref={rippleRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, 0]}>
          <ringGeometry args={[0.32, 0.35, 48]} />
          <meshBasicMaterial
            color={c.waterBright}
            transparent
            opacity={0.4}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      </group>
      <pointLight ref={lightRef} color={c.water} intensity={3} distance={4.5} decay={1.5} />
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Bubbles — rising from the pump to the water surface                 */
/* ------------------------------------------------------------------ */

const BUBBLE_COUNT = 42;

function Bubbles({
  depth,
  reduced,
  c,
  depthRef,
}: AnimProps & { c: SceneColors; depthRef?: { current: number } }) {
  const pointsRef = useRef<THREE.Points>(null);
  const waterY = useRef(waterYFor(depth));

  const { positions, speeds, sizes } = useMemo(() => {
    const pos = new Float32Array(BUBBLE_COUNT * 3);
    const sp = new Float32Array(BUBBLE_COUNT);
    const sz = new Float32Array(BUBBLE_COUNT);
    for (let i = 0; i < BUBBLE_COUNT; i++) {
      const r = Math.sqrt(Math.random()) * (SHAFT_R - 0.12);
      const a = Math.random() * Math.PI * 2;
      pos[i * 3] = SHAFT_X + Math.cos(a) * r;
      pos[i * 3 + 1] = SHAFT_BOTTOM + Math.random() * 1.4;
      pos[i * 3 + 2] = Math.sin(a) * r;
      sp[i] = 0.18 + Math.random() * 0.3;
      sz[i] = 0.018 + Math.random() * 0.022;
    }
    return { positions: pos, speeds: sp, sizes: sz };
  }, []);

  useFrame((_, delta) => {
    const target = depthRef ? depthRef.current : depth;
    waterY.current = reduced ? target : THREE.MathUtils.damp(waterY.current, target, 4, delta);
    if (reduced) return;
    const attr = pointsRef.current?.geometry.getAttribute("position");
    if (!attr) return;
    for (let i = 0; i < BUBBLE_COUNT; i++) {
      let y = attr.getY(i) + speeds[i] * delta;
      if (y > waterY.current) y = -2.2 + Math.random() * 0.1;
      attr.setY(i, y);
    }
    attr.needsUpdate = true;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-size" args={[sizes, 1]} />
      </bufferGeometry>
      <pointsMaterial
        color={c.waterBright}
        size={0.03}
        sizeAttenuation
        transparent
        opacity={0.85}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
}

/* ------------------------------------------------------------------ */
/* Rising motes — ambient particles up the whole shaft                 */
/* ------------------------------------------------------------------ */

const MOTE_COUNT = 140;

function RisingMotes({ reduced, c }: { reduced: boolean; c: SceneColors }) {
  const pointsRef = useRef<THREE.Points>(null);

  const positions = useMemo(() => {
    const arr = new Float32Array(MOTE_COUNT * 3);
    for (let i = 0; i < MOTE_COUNT; i++) {
      const r = Math.sqrt(Math.random()) * (SHAFT_R - 0.09);
      const a = Math.random() * Math.PI * 2;
      arr[i * 3] = SHAFT_X + Math.cos(a) * r;
      arr[i * 3 + 1] = SHAFT_BOTTOM + Math.random() * (PARTICLE_TOP - SHAFT_BOTTOM);
      arr[i * 3 + 2] = Math.sin(a) * r;
    }
    return arr;
  }, []);

  const speeds = useMemo(
    () => Array.from({ length: MOTE_COUNT }, () => 0.25 + Math.random() * 0.45),
    []
  );

  useFrame((_, delta) => {
    if (reduced) return;
    const attr = pointsRef.current?.geometry.getAttribute("position");
    if (!attr) return;
    for (let i = 0; i < MOTE_COUNT; i++) {
      let y = attr.getY(i) + speeds[i] * delta;
      if (y > PARTICLE_TOP) y = SHAFT_BOTTOM;
      attr.setY(i, y);
    }
    attr.needsUpdate = true;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        color={c.water}
        size={0.032}
        sizeAttenuation
        transparent
        opacity={0.65}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
}

/* ------------------------------------------------------------------ */
/* Flow line — pump → surface kit, animated dashes                     */
/* ------------------------------------------------------------------ */

const TANK_X = 4.35;

function FlowLine({ reduced, c }: { reduced: boolean; c: SceneColors }) {
  const lineRef = useRef<ComponentRef<typeof Line>>(null);

  const points = useMemo(() => {
    const pts: [number, number, number][] = [
      [SHAFT_X, -2.0, 0],
      [SHAFT_X, 0.28, 0],
      [SHAFT_X + 0.35, 0.34, 0],
      [TANK_X - 0.42, 0.34, 0.3],
    ];
    return pts.map((p) => new THREE.Vector3(...p));
  }, []);

  useFrame(({ clock }) => {
    if (reduced) return;
    const mat = (lineRef.current as unknown as { material?: { dashOffset?: number } } | null)
      ?.material;
    if (mat?.dashOffset !== undefined) {
      mat.dashOffset = -clock.elapsedTime * 0.55;
    }
  });

  return (
    <Line
      ref={lineRef}
      points={points}
      color={c.waterBright}
      lineWidth={1.6}
      dashed
      dashScale={26}
      dashSize={0.09}
      gapSize={0.07}
      transparent
      opacity={0.9}
      toneMapped={false}
    />
  );
}

/* ------------------------------------------------------------------ */
/* Depth ruler — ticks, labels, travelling marker                      */
/* ------------------------------------------------------------------ */

function DepthRuler({
  depth,
  reduced,
  c,
  depthRef,
}: AnimProps & { c: SceneColors; depthRef?: { current: number } }) {
  const markerRef = useRef<THREE.Mesh>(null);
  const [labelY, setLabelY] = useState(waterYFor(depth));
  const [labelM, setLabelM] = useState(yToMetres(waterYFor(depth)));

  const smooth = useRef(depth);
  useFrame((_, delta) => {
    const target = depthRef ? depthRef.current : depth;
    smooth.current = reduced
      ? target
      : THREE.MathUtils.damp(smooth.current, target, 4, delta);
    const y = waterYFor(smooth.current);
    if (markerRef.current) markerRef.current.position.y = y;
    const m = yToMetres(y);
    if (m !== labelM) {
      setLabelM(m);
      setLabelY(y);
    }
  });

  const wallX = SHAFT_X - CHANNEL_HW + 0.015; // inner face of left channel wall
  const ticks = useMemo(
    () => [0, 0.25, 0.5, 0.75, 1].map((f) => RULER_START - f * (RULER_START - RULER_END)),
    []
  );

  return (
    <group>
      {ticks.map((y, i) => (
        <group key={i}>
          <mesh position={[wallX, y, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.008, 0.008, i === 0 ? 0.22 : 0.13, 6]} />
            <meshBasicMaterial color={c.water} transparent opacity={0.7} toneMapped={false} />
          </mesh>
          <Html
            position={[wallX - 0.02, y, 0]}
            center
            zIndexRange={[20, 0]}
            style={{ pointerEvents: "none" }}
          >
            <span
              style={{
                transform: "translateX(-130%)",
                fontFamily: "JetBrains Mono, monospace",
                fontSize: "8px",
                letterSpacing: "0.14em",
                color: "rgba(232,240,244,0.55)",
                whiteSpace: "nowrap",
              }}
            >
              {Math.round((i / (ticks.length - 1)) * RULER_MAX_M)} m
            </span>
          </Html>
        </group>
      ))}
      {/* travelling marker */}
      <mesh ref={markerRef} position={[wallX, labelY, 0]}>
        <coneGeometry args={[0.055, 0.12, 4]} />
        <meshBasicMaterial color={c.waterBright} toneMapped={false} />
      </mesh>
      <Html
        position={[wallX, labelY, 0]}
        center
        zIndexRange={[30, 10]}
        style={{ pointerEvents: "none" }}
      >
        <span
          style={{
            transform: "translateX(150%)",
            fontFamily: "JetBrains Mono, monospace",
            fontSize: "8.5px",
            fontWeight: 600,
            letterSpacing: "0.12em",
            color: c.waterBright,
            whiteSpace: "nowrap",
          }}
        >
          ▼ {labelM} m
        </span>
      </Html>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* HUD annotations — labels pinned in space with leader lines          */
/* ------------------------------------------------------------------ */

type Annotation = {
  id: string;
  text: string;
  sub?: string;
  anchor: [number, number, number];
  labelOffset: [number, number, number];
  align?: "left" | "right";
};

function useAnnotations(depth: number): Annotation[] {
  return useMemo(
    () => [
      {
        id: "collar",
        text: "COLLAR · 0 m",
        anchor: [SHAFT_X, 0.05, 0.35],
        labelOffset: [1.15, 0.55, 0],
        align: "left",
      },
      {
        id: "wellhead",
        text: "WELLHEAD + GAUGE",
        anchor: [SHAFT_X - 0.16, 0.31, 0],
        labelOffset: [-0.55, 0.95, 0],
        align: "left",
      },
      {
        id: "solar",
        text: "SOLAR ARRAY · MPPT",
        anchor: [-2.6, 0.5, 0.4],
        labelOffset: [-0.15, 0.8, 0],
        align: "left",
      },
      {
        id: "tank",
        text: "STORAGE · LEVEL MONITORED",
        anchor: [TANK_X, 0.87, 0.3],
        labelOffset: [1.0, 0.5, 0],
        align: "left",
      },
      {
        id: "pump",
        text: "SUBMERSIBLE PUMP",
        sub: `${Math.max(60, yToMetres(waterYFor(depth)) + 40)} m SET`,
        anchor: [SHAFT_X, -2.0, 0.18],
        labelOffset: [1.35, -0.25, 0],
        align: "left",
      },
      {
        id: "aquifer",
        text: "AQUIFER · 4.2 kℓ/h",
        anchor: [SHAFT_X - 1.2, SHAFT_BOTTOM + 0.25, 1.2],
        labelOffset: [-1.4, -0.35, 0],
        align: "right",
      },
    ],
    [depth]
  );
}

function Annotations({ depth, reduced, c, gold = false }: AnimProps & { c: SceneColors; gold?: boolean }) {
  const notes = useAnnotations(depth);
  /* in the Descent chapter the aquifer callout is covered by the beat
     captions — drop it there to avoid a HUD collision */
  const visible = gold ? notes.filter((n) => n.id !== "aquifer") : notes;
  const [shown, setShown] = useState(reduced);

  useEffect(() => {
    if (reduced) return;
    const t = window.setTimeout(() => setShown(true), 1400);
    return () => window.clearTimeout(t);
  }, [reduced]);

  return (
    <group>
      {visible.map((n, i) => {
        const label: [number, number, number] = [
          n.anchor[0] + n.labelOffset[0],
          n.anchor[1] + n.labelOffset[1],
          n.anchor[2] + n.labelOffset[2],
        ];
        return (
          <group key={n.id}>
            {/* leader line */}
            <Line
              points={[
                new THREE.Vector3(...n.anchor),
                new THREE.Vector3(...label),
              ]}
              color={c.water}
              lineWidth={1}
              transparent
              opacity={shown ? 0.5 : 0}
              toneMapped={false}
            />
            {/* anchor dot */}
            <mesh position={n.anchor}>
              <sphereGeometry args={[0.025, 10, 10]} />
              <meshBasicMaterial
                color={c.waterBright}
                transparent
                opacity={shown ? 0.95 : 0}
                toneMapped={false}
              />
            </mesh>
            <Html
              position={label}
              center
              zIndexRange={[40, 20]}
              style={{ pointerEvents: "none", transition: "opacity .8s ease", opacity: shown ? 1 : 0 }}
            >
              <div
                style={{
                  transform: n.align === "right" ? "translateX(-115%)" : "translateX(15%)",
                  whiteSpace: "nowrap",
                  padding: "3px 8px",
                  borderRadius: 5,
                  border: "1px solid rgba(47,191,159,0.35)",
                  background: "rgba(10,16,24,0.78)",
                  backdropFilter: "blur(3px)",
                  animationDelay: `${i * 0.12}s`,
                }}
              >
                <span
                  style={{
                    display: "block",
                    fontFamily: "JetBrains Mono, monospace",
                    fontSize: "8.5px",
                    fontWeight: 600,
                    letterSpacing: "0.16em",
                    color: "rgba(238,244,248,0.92)",
                  }}
                >
                  {n.text}
                </span>
                {n.sub ? (
                  <span
                    style={{
                      display: "block",
                      fontFamily: "JetBrains Mono, monospace",
                      fontSize: "7.5px",
                      letterSpacing: "0.12em",
                      color: c.waterBright,
                      marginTop: "1px",
                    }}
                  >
                    {n.sub}
                  </span>
                ) : null}
              </div>
            </Html>
          </group>
        );
      })}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Ambient motes above ground — dust in the light                      */
/* ------------------------------------------------------------------ */

function Scene({
  depth,
  reduced,
  c,
  gold = false,
  pumpUrl,
  depthRef,
}: AnimProps & { c: SceneColors; gold?: boolean; pumpUrl?: string; depthRef?: { current: number } }) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (reduced || !groupRef.current) return;
    /* breathing bob + a whisper of pendulum sway — the rig feels hung,
       not pinned to the screen */
    groupRef.current.position.y = Math.sin(clock.elapsedTime * 0.6) * 0.06;
    groupRef.current.rotation.z = Math.sin(clock.elapsedTime * 0.4) * 0.004;
  });

  return (
    <group ref={groupRef} position={[-0.6, 0, 0]} scale={SCENE_SCALE}>
      <Strata c={c} gold={gold} />
      <SurfaceKit c={c} gold={gold} />
      <BoreholeShaft reduced={reduced} c={c} gold={gold} pumpUrl={pumpUrl} />
      <FlowLine reduced={reduced} c={c} />
      <RisingMotes reduced={reduced} c={c} />
      <Bubbles depth={depth} reduced={reduced} c={c} depthRef={depthRef} />
      <WaterTable depth={depth} reduced={reduced} c={c} depthRef={depthRef} />
      <DepthRuler depth={depth} reduced={reduced} c={c} depthRef={depthRef} />
      {/* water glints inside the cutaway slot */}
      <Sparkles
        count={46}
        scale={[0.9, 4.4, 0.9]}
        size={2.4}
        speed={0.32}
        position={[SHAFT_X, -1.25, 0.12]}
        color="#aef0fc"
        opacity={0.55}
        noise={0.6}
      />
      <Annotations depth={depth} reduced={reduced} c={c} gold={gold} />
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Controls — auto-rotate, clamped polar range, depth tilt bias        */
/* ------------------------------------------------------------------ */

function Controls({
  depth,
  reduced,
  introDone,
}: AnimProps & { introDone: boolean }) {
  const controlsRef = useRef<ComponentRef<typeof OrbitControls>>(null);
  const smooth = useRef(depth);

  useFrame((_, delta) => {
    smooth.current = reduced
      ? depth
      : THREE.MathUtils.damp(smooth.current, depth, 3, delta);
    const controls = controlsRef.current;
    if (controls) {
      controls.target.y = THREE.MathUtils.lerp(-0.95, -1.65, smooth.current);
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enabled={introDone}
      target={[2.4, -1.05, 0]}
      autoRotate={false}
      enableZoom={false}
      enablePan={false}
      enableDamping
      dampingFactor={0.08}
      minPolarAngle={0.9}
      maxPolarAngle={1.5}
      minAzimuthAngle={-0.45}
      maxAzimuthAngle={0.6}
    />
  );
}

/* ------------------------------------------------------------------ */
/* Camera intro — glide from overview to working angle, once           */
/* ------------------------------------------------------------------ */

function CameraIntro({ reduced, onDone }: { reduced: boolean; onDone: () => void }) {
  const t = useRef(0);
  const from = useMemo(() => new THREE.Vector3(...CAM_INTRO), []);
  const to = useMemo(() => new THREE.Vector3(...CAM_POS), []);

  useFrame(({ camera, clock }, delta) => {
    if (reduced) return;
    t.current = Math.min(1, t.current + delta / 2.2);
    const e = 1 - Math.pow(1 - t.current, 3); // ease-out cubic
    camera.position.lerpVectors(from, to, e);
    camera.lookAt(1.0, -1.05, 0);
    if (t.current >= 1) onDone();
    void clock;
  });

  return null;
}

/* ------------------------------------------------------------------ */
/* Descent camera — scroll-progress-driven beat path + mouse parallax  */
/* Beat 1 surface -> beat 2 through strata -> beat 3 pump & aquifer    */
/* ------------------------------------------------------------------ */

const smoothstep = (t: number) => t * t * (3 - 2 * t);

function DescentCamera({
  progress,
  progressRef,
  reduced,
}: {
  progress: number;
  progressRef?: { current: number };
  reduced: boolean;
}) {
  const smooth = useRef(progress);
  const mouse = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (reduced) return;
    const onMove = (e: PointerEvent) => {
      mouse.current.x = e.clientX / window.innerWidth - 0.5;
      mouse.current.y = e.clientY / window.innerHeight - 0.5;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [reduced]);

  useFrame(({ camera }, delta) => {
    /* scrub channel wins when present (written by the chapter on scroll) */
    const target = progressRef ? progressRef.current : progress;
    smooth.current = reduced
      ? target
      : THREE.MathUtils.damp(smooth.current, target, 3.2, delta);
    const p = smooth.current;
    const e = smoothstep(p);
    /* descend + close in — beat 3 aligns the camera straight down the
       cutaway slot (the Scene group offsets x by -0.6, so the slot centre
       is SHAFT_X - 0.6) so the pump inside is framed head-on */
    const camY = THREE.MathUtils.lerp(1.0, -0.9, e);
    const camZ = THREE.MathUtils.lerp(10.2, 4.6, e);
    const camX = THREE.MathUtils.lerp(5.6, SHAFT_X - 0.6, e);
    const targetX = THREE.MathUtils.lerp(SHAFT_X * 0.55, SHAFT_X - 0.6, e);
    const targetY = THREE.MathUtils.lerp(0.35, -1.95, e);
    camera.position.set(
      camX + mouse.current.x * 0.55,
      camY + mouse.current.y * 0.4,
      camZ
    );
    camera.lookAt(targetX, targetY, 0);
  });

  return null;
}

/* ------------------------------------------------------------------ */
/* Exported component                                                  */
/* ------------------------------------------------------------------ */

export function BoreholeScene({
  depth = 0.55,
  mode = "inspector",
  progress = 0.5,
  pumpUrl,
  depthRef,
  progressRef,
  active,
  gold: goldProp,
}: {
  depth?: number;
  mode?: "inspector" | "descent";
  progress?: number;
  pumpUrl?: string;
  /* scroll-scrub channels: the chapter writes refs on scroll (no React
     re-render per frame); the scene reads them inside useFrame. */
  depthRef?: { current: number };
  progressRef?: { current: number };
  /* frameloop gate — pause rendering while the chapter is off-screen */
  active?: boolean;
  /* cinematic grade: gold hardware + raking key light + dark fog in the
     inspector camera — used by the hero panel */
  gold?: boolean;
}) {
  const reduced =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const [introDone, setIntroDone] = useState(reduced);
  const c = useSceneColors();
  const descent = mode === "descent";
  const gold = descent || goldProp === true;
  const cinematic = descent || gold;
  /* descent: the water table rides the chapter progress (shallow -> deep) */
  const effDepth = descent
    ? depthRef
      ? depthRef.current
      : THREE.MathUtils.lerp(0.2, 0.95, smoothstep(THREE.MathUtils.clamp(progress, 0, 1)))
    : depth;

  return (
    <Canvas
      shadows
      dpr={cinematic ? [1, 1.5] : [1, 1.75]}
      gl={{ antialias: true, alpha: true }}
      frameloop={descent && active === false ? "never" : gold && active === false ? "never" : "always"}
      onCreated={({ gl }) => {
        /* cinematic rolloff — ACES keeps the aqua glow from clipping white */
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.22;
      }}
      camera={{
        fov: CAM_FOV,
        position: descent ? [5.6, 1.35, 10.6] : reduced ? CAM_POS : CAM_INTRO,
        near: 0.1,
        far: 60,
      }}
    >
      <fog
        attach="fog"
        args={
          cinematic
            ? ["#080811", 13, 32] /* melt into the Royal page background */
            : ["#0e1621", 18, 38]
        }
      />
      {cinematic ? (
        <>
          {/* cinematic rig: warm raking key + cool aqua up-light, low ambient */}
          <hemisphereLight args={["#39516b", "#2b2016", 0.55]} />
          <ambientLight intensity={0.35} color="#39465c" />
          {/* frontal fill: the cutaway faces the camera — the raking key at
              45° barely grazes it, so a soft cool fill opens the geology */}
          <directionalLight position={[1.5, 1.6, 8.5]} intensity={0.85} color="#9db2c9" />
          <directionalLight
            position={[7, 9, 5]}
            intensity={1.35}
            color="#ffd9a8"
            castShadow
            shadow-mapSize-width={1024}
            shadow-mapSize-height={1024}
            shadow-camera-left={-9}
            shadow-camera-right={9}
            shadow-camera-top={6}
            shadow-camera-bottom={-6}
            shadow-bias={-0.0004}
          />
          <directionalLight position={[-6, 2, -4]} intensity={0.4} color="#33465e" />
          {/* aqua under-glow inside the cutaway slot — a point light so the
              pump and water read from inside the shaft */}
          <pointLight
            position={[SHAFT_X, -2.75, 0.8]}
            intensity={2.4}
            distance={3.4}
            decay={1.4}
            color="#57d8ea"
          />
        </>
      ) : (
        <>
          <ambientLight intensity={0.85} color="#4c5c72" />
          <directionalLight position={[6, 8, 6]} intensity={1.6} color="#cfd8e3" />
          <directionalLight position={[-6, 3, -4]} intensity={0.5} color="#33465e" />
          <directionalLight position={[-2, 1.2, 10]} intensity={0.9} color="#7e93ac" />
        </>
      )}
      <Scene depth={effDepth} reduced={reduced} c={c} gold={gold} pumpUrl={pumpUrl} depthRef={depthRef} />
      {descent ? (
        <DescentCamera progress={progress} progressRef={progressRef} reduced={reduced} />
      ) : (
        <>
          {!introDone ? <CameraIntro reduced={reduced} onDone={() => setIntroDone(true)} /> : null}
          <Controls depth={effDepth} reduced={reduced} introDone={introDone} />
        </>
      )}
    </Canvas>
  );
}

export default BoreholeScene;
