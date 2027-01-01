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
import {
  BoltQuad,
  BoltRing,
  CAM_FOV,
  CAM_INTRO,
  CAM_POS,
  CHANNEL_HW,
  GAP,
  makeGroundTexture,
  makeRockFaceTexture,
  PARTICLE_TOP,
  RULER_END,
  RULER_MAX_M,
  RULER_START,
  SCENE_SCALE,
  SHAFT_BOTTOM,
  SHAFT_CENTER_Y,
  SHAFT_H,
  SHAFT_R,
  SHAFT_X,
  SLAB_COUNT,
  SLAB_D,
  SLAB_H,
  SLAB_W,
  SpanClips,
  SurfaceKit,
  TANK_X,
  waterYFor,
  yToMetres,
  useHardwareMats,
  type SceneColors,
} from "./scene-details";

/* ------------------------------------------------------------------ */
/* Palette & layout constants                                          */
/* ------------------------------------------------------------------ */

/* Scene colours are theme-driven: the component reads --scene-* CSS
   vars set by the active theme (see index.css) and re-reads them when
   the owner theme explorer dispatches jj-theme-change. The SceneColors
   type and all layout constants live in ./scene-details (single source
   of truth shared with the equipment-detail library). */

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

type AnimProps = { depth: number; reduced: boolean };

/* ------------------------------------------------------------------ */
/* Strata — split slabs around the shaft channel, blueprint edges      */
/* ------------------------------------------------------------------ */

/* Strata — split slabs around the shaft channel, blueprint edges.
   Per-band sediment: every band bakes its own seeded CanvasTexture
   (grain seed, streak density, bedding planes) plus a joint-shading
   gradient at its top/bottom, so the seams carry a contact-shadow
   read and no two bands repeat the same surface. */
function Strata({ c, gold = false }: { c: SceneColors; gold?: boolean }) {
  const slabs = useMemo(
    () =>
      c.rocks.map((color, i) => ({
        color,
        y: -(i * (SLAB_H + GAP)) - SLAB_H / 2,
      })),
    [c.rocks]
  );
  /* one seeded face texture per band index — never one shared texture */
  const faceTexs = useMemo(
    () => c.rocks.map((_, i) => makeRockFaceTexture(i)),
    [c.rocks]
  );
  const groundTex = useMemo(() => makeGroundTexture(), []);
  const rockMats = useMemo(() => {
    return c.rocks.map((color, i) => {
      const tint = new THREE.Color(color);
      /* deterministic per-band hue/value drift — adjacent bands never
         sit at the exact same value */
      const jitter = ((i * 53) % 9) / 9 - 0.44;
      const faceTint = tint
        .clone()
        .offsetHSL(jitter * 0.02, jitter * 0.015, jitter * 0.012);
      const side = new THREE.MeshStandardMaterial({
        color: tint.clone().multiplyScalar(0.76 + i * 0.012),
        roughness: 0.96 - i * 0.012,
        metalness: 0.02,
      });
      const top = new THREE.MeshStandardMaterial({
        color: faceTint.clone().multiplyScalar(1.12),
        roughness: 0.9 - i * 0.01,
        metalness: 0.02,
        map: faceTexs[i] ?? undefined,
      });
      const front = new THREE.MeshStandardMaterial({
        color: faceTint,
        roughness: 0.86 - i * 0.015,
        metalness: 0.03,
        map: faceTexs[i] ?? undefined,
      });
      return [side, side, top, side, front, side] as THREE.MeshStandardMaterial[];
    });
  }, [c.rocks, faceTexs]);
  const plateMats = useMemo(() => {
    const mk = (tint: string) =>
      new THREE.MeshStandardMaterial({
        color: tint,
        roughness: 0.88,
        metalness: 0.06,
        map: groundTex ?? undefined,
      });
    return [mk("#2e3c52"), mk("#2b384d")];
  }, [groundTex]);
  const kerbMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: "#5d6b7c", roughness: 0.4, metalness: 0.7 }),
    []
  );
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
      {/* ground plate on the surface — split around the channel,
          gravel-textured, receives the raking key's contact shadows */}
      <group>
        <mesh position={[leftCx, 0.02, 0]} material={plateMats[0]} receiveShadow>
          <boxGeometry args={[leftW, 0.04, SLAB_D]} />
          <Edges {...edgeProps} />
        </mesh>
        <mesh position={[rightCx, 0.02, 0]} material={plateMats[1]} receiveShadow>
          <boxGeometry args={[rightW, 0.04, SLAB_D]} />
          <Edges {...edgeProps} />
        </mesh>
        {/* brushed steel edge trim along the cutaway channel mouth */}
        <mesh position={[SHAFT_X - CHANNEL_HW + 0.013, 0.048, 0]} material={kerbMat} receiveShadow>
          <boxGeometry args={[0.03, 0.055, SLAB_D - 0.02]} />
        </mesh>
        <mesh position={[SHAFT_X + CHANNEL_HW - 0.013, 0.048, 0]} material={kerbMat} receiveShadow>
          <boxGeometry args={[0.03, 0.055, SLAB_D - 0.02]} />
        </mesh>
      </group>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Surface kit — fully rebuilt with real installation anatomy.        */
/* Lives in ./scene-details (wellhead sanitary seal + bolted flanges,  */
/* live gauge dial, main line + isolating valve, tank gooseneck inlet, */
/* ribbed JoJo-style tank + outlet manifold, twin filter loop on a     */
/* skid, controller vents + glands, junction box, conduit + cable      */
/* runs, two-tier concrete plinth).                                    */
/* ------------------------------------------------------------------ */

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
  /* clip/strap material — dark iron (shared by all 4 strap instances) */
  const ironMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: "#2b333e", roughness: 0.8, metalness: 0.5 }),
    []
  );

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
      <mesh position={[0, 0.05, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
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
      <mesh position={[0, SHAFT_CENTER_Y + 0.15, 0]} castShadow>
        <cylinderGeometry args={[0.27, 0.27, SHAFT_H * 0.55, 24, 1, true]} />
        <meshStandardMaterial
          color="#5d6b7c"
          metalness={0.78}
          roughness={0.38}
          side={THREE.DoubleSide}
        />
      </mesh>
      {/* centraliser rings — real borehole anatomy */}
      {[-0.45, -1.35, -2.25].map((y, i) => (
        <mesh key={i} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <torusGeometry args={[0.245, 0.014, 8, 26]} />
          <meshStandardMaterial color="#7d8b9c" metalness={0.8} roughness={0.34} />
        </mesh>
      ))}
      {/* rising main: water travels up the blue PVC column beside the cable */}
      <mesh position={[0.06, -0.875, 0]} castShadow>
        <cylinderGeometry args={[0.034, 0.034, 2.25, 12]} />
        <meshStandardMaterial color="#3f7fb5" metalness={0.08} roughness={0.42} />
      </mesh>
      {/* rising-main couplings — real sections join with socket couplings */}
      {[-0.55, -1.45].map((y, i) => (
        <mesh key={i} position={[0.06, y, 0]} castShadow>
          <cylinderGeometry args={[0.046, 0.046, 0.05, 12]} />
          <meshStandardMaterial color="#2f608e" metalness={0.1} roughness={0.4} />
        </mesh>
      ))}
      {/* pump power cable, strapped alongside */}
      <mesh position={[-0.07, -0.875, 0]}>
        <cylinderGeometry args={[0.012, 0.012, 2.25, 8]} />
        <meshStandardMaterial color="#151a21" roughness={0.92} metalness={0} />
      </mesh>
      {/* cable clips — strap the power cable to the rising main */}
      <SpanClips
        from={[-0.005, -0.35, 0]}
        to={[-0.005, -1.72, 0]}
        count={4}
        size={[0.145, 0.011, 0.02]}
        material={ironMat}
      />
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
  const hw = useHardwareMats(c);
  const boltMat = gold ? hw.gold : hw.steelDark;
  useFrame(({ clock }) => {
    if (statusRef.current) {
      const m = statusRef.current.material as THREE.MeshBasicMaterial;
      m.opacity = 0.55 + Math.sin(clock.elapsedTime * 3.4) * 0.45;
    }
  });
  return (
    <group>
      <mesh castShadow>
        <cylinderGeometry args={[0.15, 0.15, 0.46, 20]} />
        <meshStandardMaterial
          color="#46587a"
          metalness={0.68}
          roughness={0.36}
          emissive="#1d3a56"
          emissiveIntensity={0.5}
        />
      </mesh>
      <mesh position={[0, 0.3, 0]} castShadow>
        <boxGeometry args={[0.22, 0.13, 0.22]} />
        <meshStandardMaterial
          color="#52627a"
          metalness={0.55}
          roughness={0.42}
          emissive="#22344e"
          emissiveIntensity={0.4}
        />
      </mesh>
      {/* discharge head — flanged riser joint with gasket + bolt ring */}
      <mesh position={[0, 0.238, 0]} material={hw.gasket} castShadow>
        <cylinderGeometry args={[0.132, 0.132, 0.008, 20]} />
      </mesh>
      <mesh position={[0, 0.249, 0]} material={hw.steel} castShadow>
        <cylinderGeometry args={[0.17, 0.17, 0.022, 20]} />
      </mesh>
      <BoltRing at={[0, 0.249, 0]} radius={0.138} count={6} boltR={0.0095} boltH={0.02} material={boltMat} />
      {/* screened intake bands — where the water enters */}
      {[-0.24, -0.34].map((y, i) => (
        <mesh key={i} position={[0, y, 0]} castShadow>
          <cylinderGeometry args={[0.152, 0.152, 0.035, 20]} />
          <meshStandardMaterial color="#22303f" metalness={0.5} roughness={0.5} emissive="#0f2f42" emissiveIntensity={0.7} />
        </mesh>
      ))}
      {/* motor section below the wet end */}
      <mesh position={[0, -0.34, 0]} castShadow>
        <cylinderGeometry args={[0.145, 0.145, 0.22, 20]} />
        <meshStandardMaterial color="#2f3a4a" metalness={0.65} roughness={0.4} />
      </mesh>
      {/* wet-end / motor coupling band with gasket shadow line */}
      <mesh position={[0, -0.222, 0]} material={hw.steelDark} castShadow>
        <cylinderGeometry args={[0.152, 0.152, 0.042, 20]} />
      </mesh>
      <mesh position={[0, -0.245, 0]} material={hw.gasket}>
        <cylinderGeometry args={[0.148, 0.148, 0.006, 20]} />
      </mesh>
      <mesh position={[0, -0.47, 0]} castShadow>
        <coneGeometry args={[0.09, 0.09, 16]} />
        <meshStandardMaterial color="#26303c" metalness={0.6} roughness={0.45} />
      </mesh>
      {/* gold motor bands — hardware accent */}
      {gold ? (
        <>
          <mesh position={[0, -0.16, 0]} castShadow>
            <cylinderGeometry args={[0.153, 0.153, 0.028, 20]} />
            <meshStandardMaterial color={c.gold} metalness={0.85} roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.235, 0]} castShadow>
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
    clone.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
    });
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
        labelOffset: [0.85, 0.72, 0],
        align: "left",
      },
      {
        id: "wellhead",
        text: "WELLHEAD + GAUGE",
        anchor: [SHAFT_X, 0.23, 0.22],
        labelOffset: [-0.55, 0.9, 0],
        align: "left",
      },
      {
        id: "solar",
        text: "SOLAR ARRAY · MPPT",
        anchor: [-1.2, 0.52, 0.4],
        labelOffset: [-0.3, 0.75, 0],
        align: "left",
      },
      {
        id: "tank",
        text: "STORAGE · LEVEL MONITORED",
        anchor: [TANK_X, 0.95, 0.3],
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
        /* pinned to the front face of the bottom slab — the old z sat
           inside the slab where the dot was occluded by the rock */
        anchor: [SHAFT_X - 1.2, SHAFT_BOTTOM + 0.25, 2.78],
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
                  /* floating HUD label — no card box: pure mono text with a
                     soft dark halo for legibility over rock + a whisper of
                     aqua bloom so it reads as part of the scene, not a chip */
                  textShadow:
                    "0 1px 10px rgba(4,8,14,0.92), 0 0 16px rgba(87,216,234,0.22)",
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
  hero = false,
}: AnimProps & { c: SceneColors; gold?: boolean; pumpUrl?: string; depthRef?: { current: number }; hero?: boolean }) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (reduced || !groupRef.current) return;
    /* breathing bob + a whisper of pendulum sway — the rig feels hung,
       not pinned to the screen */
    groupRef.current.position.y = Math.sin(clock.elapsedTime * 0.6) * 0.06;
    groupRef.current.rotation.z = Math.sin(clock.elapsedTime * 0.4) * 0.004;
  });

  return (
    <group
      ref={groupRef}
      position={[-0.6, 0, 0]}
      /* hero inspector: a whisper of extra scale so the outer slab faces
         reach into the edge-melt bands (vignette + mask) and dissolve —
         descent/other consumers keep the raw SCENE_SCALE */
      scale={hero ? SCENE_SCALE * 1.05 : SCENE_SCALE}
    >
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
      controls.target.y = THREE.MathUtils.lerp(-0.7, -1.45, smooth.current);
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enabled={introDone}
      target={[2.4, -0.75, 0]}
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

/* ------------------------------------------------------------------ */
/* Descent light rig — per-beat cinematic story, zero re-renders       */
/*   beat 1 LOCATE  : warm raking sun dominates, real contact shadows  */
/*   beat 2 REACH   : the sun cools and the aqua up-light rides the    */
/*                    strata, washing the cut from below               */
/*   beat 3 DELIVER : a deep shaft spot keys the pump + aquifer glow   */
/* All lerps read the progress scrub inside useFrame (refs only).      */
/* ------------------------------------------------------------------ */

const beatWeight = (p: number, a: number, b: number) =>
  smoothstep(THREE.MathUtils.clamp((p - a) / (b - a), 0, 1));

/* the pump's true world position: the Scene group translates x by −0.6
   and scales 0.82 — the spot must light it where it actually sits */
const PUMP_WORLD: [number, number, number] = [
  SHAFT_X * SCENE_SCALE - 0.6,
  -2.0 * SCENE_SCALE,
  0,
];

function DescentLightRig({
  progress,
  progressRef,
  reduced,
}: {
  progress: number;
  progressRef?: { current: number };
  reduced: boolean;
}) {
  const hemiRef = useRef<THREE.HemisphereLight>(null);
  const ambRef = useRef<THREE.AmbientLight>(null);
  const fillRef = useRef<THREE.DirectionalLight>(null);
  const keyRef = useRef<THREE.DirectionalLight>(null);
  const rimRef = useRef<THREE.DirectionalLight>(null);
  const aquaRef = useRef<THREE.PointLight>(null);
  const spotRef = useRef<THREE.SpotLight>(null);

  const smooth = useRef(progressRef ? progressRef.current : progress);

  /* reusable colour temps — no per-frame allocation */
  const cols = useMemo(
    () => ({
      sunWarm: new THREE.Color("#ffd9a8"),
      sunCool: new THREE.Color("#a9c7de"),
      skyDay: new THREE.Color("#39516b"),
      skyAqua: new THREE.Color("#2f6f80"),
      groundDay: new THREE.Color("#2b2016"),
      groundDeep: new THREE.Color("#141e28"),
    }),
    []
  );

  useFrame((_, delta) => {
    /* scrub channel wins when present (written by the chapter on scroll) */
    const target = progressRef ? progressRef.current : progress;
    smooth.current = reduced
      ? target
      : THREE.MathUtils.damp(smooth.current, target, 3.2, delta);
    const p = smoothstep(THREE.MathUtils.clamp(smooth.current, 0, 1));

    /* beat weights — the transitions live in the caption gaps */
    const wWarm = 1 - beatWeight(p, 0.3, 0.44);
    const wCool = beatWeight(p, 0.34, 0.48) - 0.45 * beatWeight(p, 0.72, 0.86);
    const wDeep = beatWeight(p, 0.7, 0.84);

    if (keyRef.current) {
      keyRef.current.intensity = 0.7 + 1.25 * wWarm;
      keyRef.current.color.lerpColors(cols.sunWarm, cols.sunCool, (1 - wWarm) * 0.72);
    }
    if (fillRef.current) {
      fillRef.current.intensity = 0.85 + 0.35 * wCool - 0.25 * wDeep;
    }
    if (hemiRef.current) {
      hemiRef.current.intensity = 0.55 + 0.2 * wCool - 0.1 * wDeep;
      hemiRef.current.color.lerpColors(cols.skyDay, cols.skyAqua, wCool * 0.85);
      hemiRef.current.groundColor.lerpColors(cols.groundDay, cols.groundDeep, wDeep);
    }
    if (ambRef.current) ambRef.current.intensity = 0.35 - 0.08 * wDeep;
    if (rimRef.current) rimRef.current.intensity = 0.4 + 0.28 * wDeep;
    if (aquaRef.current) {
      aquaRef.current.intensity = 2.1 + 1.3 * wCool + 1.2 * wDeep;
      aquaRef.current.distance = 3.4 + 0.9 * wDeep;
      /* beat 2: the up-light rides mid-slot to wash the strata walls from
         below; beat 3: it settles back onto the aquifer */
      aquaRef.current.position.y = -2.75 + 1.2 * wCool * (1 - wDeep);
    }
    if (spotRef.current) {
      const spot = spotRef.current;
      spot.intensity = 30 * wDeep;
      spot.target.position.set(PUMP_WORLD[0], PUMP_WORLD[1] - 0.05, PUMP_WORLD[2]);
      spot.target.updateMatrixWorld();
    }
  });

  return (
    <>
      <hemisphereLight ref={hemiRef} args={["#39516b", "#2b2016", 0.55]} />
      <ambientLight ref={ambRef} intensity={0.35} color="#39465c" />
      {/* frontal fill: the cutaway faces the camera — the raking key barely
          grazes it, so a soft cool fill opens the geology */}
      <directionalLight ref={fillRef} position={[1.5, 1.6, 8.5]} intensity={0.85} color="#9db2c9" />
      <directionalLight
        ref={keyRef}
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
        /* Tight near/far matters: with the default 0.5–500 frustum the whole
           scene compresses into a sliver of NDC depth, where even a small
           bias swallows every directional contribution (everything reads
           self-shadowed). 4–30 brackets the scene along the light axis. */
        shadow-camera-near={4}
        shadow-camera-far={30}
        shadow-bias={0.002}
        shadow-normalBias={0.02}
        shadow-blur={4}
        shadow-blurSamples={16}
      />
      <directionalLight ref={rimRef} position={[-6, 2, -4]} intensity={0.4} color="#33465e" />
      {/* aqua under-glow inside the cutaway slot */}
      <pointLight
        ref={aquaRef}
        position={[SHAFT_X, -2.75, 0.8]}
        intensity={2.4}
        distance={3.4}
        decay={1.4}
        color="#57d8ea"
      />
      {/* deep shaft spot — beat 3 key so the pump clearly reads in the slot */}
      <spotLight
        ref={spotRef}
        position={[2.6, -0.55, 1.55]}
        angle={0.5}
        penumbra={0.7}
        distance={6.5}
        decay={1.6}
        intensity={0}
        color="#cdeeff"
      />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Descent camera — one continuous pull-back-and-descend               */
/*   0 → 0.12 : glide from the hero's end framing into the beat-1      */
/*              surface view, so the hero scene "continues" on scroll  */
/*   0.12 → 1 : descend through the strata to the pump & aquifer       */
/* Mouse parallax stays subtle. Refs + damp — zero re-renders.         */
/* ------------------------------------------------------------------ */

const HERO_END_CAM = new THREE.Vector3(...CAM_POS);
/* the hero inspector target (locked framing — see Controls) */
const HERO_END_TGT = new THREE.Vector3(2.4, -0.75, 0);
const BEAT1_CAM = new THREE.Vector3(5.6, 1.0, 10.2);
const BEAT1_TGT = new THREE.Vector3(SHAFT_X * 0.55, 0.35, 0);
const BEAT3_CAM = new THREE.Vector3(SHAFT_X - 0.6, -0.9, 4.6);
const BEAT3_TGT = new THREE.Vector3(SHAFT_X - 0.6, -1.95, 0);
/* the hero → beat-1 glide lands before the first caption is fully in */
const GLIDE_END = 0.12;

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
  const camPos = useMemo(() => new THREE.Vector3(), []);
  const tgt = useMemo(() => new THREE.Vector3(), []);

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
    if (p <= GLIDE_END) {
      const g = smoothstep(p / GLIDE_END);
      camPos.lerpVectors(HERO_END_CAM, BEAT1_CAM, g);
      tgt.lerpVectors(HERO_END_TGT, BEAT1_TGT, g);
    } else {
      const e = smoothstep((p - GLIDE_END) / (1 - GLIDE_END));
      camPos.lerpVectors(BEAT1_CAM, BEAT3_CAM, e);
      tgt.lerpVectors(BEAT1_TGT, BEAT3_TGT, e);
    }
    camera.position.set(
      camPos.x + mouse.current.x * 0.55,
      camPos.y + mouse.current.y * 0.4,
      camPos.z
    );
    camera.lookAt(tgt);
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
      /* three r165+ removed PCFSoftShadowMap — R3F's bare `shadows` sets that
         dead constant, leaving gl.shadowMap.type undefined and breaking the
         whole shadow pass. Pin an EXPLICIT supported type: VSM for the soft,
         premium contact shadows this design needs. */
      shadows={{ type: THREE.VSMShadowMap }}
      dpr={cinematic ? [1, 1.5] : [1, 1.75]}
      gl={{ antialias: true, alpha: true }}
      /* demand (not never) while gated: the stage must show one clean frozen
         frame as it slides up under the ticker — "never" renders nothing,
         which made the hero→chapters entry read as a black void */
      frameloop={descent && active === false ? "demand" : gold && active === false ? "demand" : "always"}
      onCreated={({ gl }) => {
        /* cinematic rolloff — ACES keeps the aqua glow from clipping white */
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.22;
      }}
      camera={{
        fov: CAM_FOV,
        /* descent mounts on the hero's end framing so the two scenes read
           as one continuous camera; the glide then pulls back + descends */
        position: descent ? CAM_POS : reduced ? CAM_POS : CAM_INTRO,
        near: 0.1,
        far: 60,
      }}
    >
      <fog
        attach="fog"
        args={
          cinematic
            ? /* melt into the Royal page background (#080811): fog starts
                 close enough to wash the outer slab faces the CSS mask
                 dissolves, so no silhouette reads as "cut off" */
              ["#080811", 6, 22]
            : ["#0e1621", 18, 38]
        }
      />
      {descent ? (
        /* the chapter stage carries its own animated rig — per-beat
           intensity/colour lerps driven off the progress scrub (refs only) */
        <DescentLightRig progress={progress} progressRef={progressRef} reduced={reduced} />
      ) : cinematic ? (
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
            /* same tight frustum + VSM bias discipline as the descent rig */
            shadow-camera-near={4}
            shadow-camera-far={30}
            shadow-bias={0.002}
            shadow-normalBias={0.02}
            shadow-blur={4}
            shadow-blurSamples={16}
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
      <Scene depth={effDepth} reduced={reduced} c={c} gold={gold} pumpUrl={pumpUrl} depthRef={depthRef} hero={cinematic && !descent} />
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
