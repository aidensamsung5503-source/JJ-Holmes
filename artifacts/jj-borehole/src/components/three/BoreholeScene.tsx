"use client";

/* ------------------------------------------------------------------ */
/* BoreholeScene — stylised 3D underground cross-section for the       */
/* "System Design" section. Self-contained: no textures, no models.    */
/*                                                                     */
/* Props:                                                              */
/*   depth ∈ [0, 1] — scroll-driven value. 0 = water table high/       */
/*   shallow with a level camera; 1 = water table deep/low and the     */
/*   view tilts slightly downward into the shaft. The scene lerps      */
/*   internally toward the prop each frame, so abrupt prop jumps       */
/*   still animate smoothly. Parent must provide a sized wrapper div.  */
/* ------------------------------------------------------------------ */

import { useMemo, useRef, type ComponentRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";

/* ------------------------------------------------------------------ */
/* Palette & layout constants                                          */
/* ------------------------------------------------------------------ */

const TEAL = "#2fbf9f";

const SLAB_W = 11.5;
const SLAB_D = 5.5;
const SLAB_H = 0.5;
const GAP = 0.02;
const STRATA = ["#3b5378", "#30425f", "#26354f", "#1d2a40", "#151f30"];

const SHAFT_X = 3.0;
const SHAFT_R = 0.35;
const SHAFT_BOTTOM = -(STRATA.length * (SLAB_H + GAP)); // ≈ -2.6
const SHAFT_CENTER_Y = SHAFT_BOTTOM / 2;
const SHAFT_H = -SHAFT_BOTTOM + 0.1;

const WATER_HIGH = -0.55; // depth 0 → water near the surface
const WATER_LOW = -2.35; // depth 1 → water deep in the shaft
const PARTICLE_TOP = 0.3;

/* camera framing — low enough that the strata side faces read */
const CAM_POS: [number, number, number] = [5.6, 1.15, 9.4];
const CAM_FOV = 36;
const SCENE_SCALE = 0.82;

const waterYFor = (d: number) =>
  THREE.MathUtils.lerp(WATER_HIGH, WATER_LOW, THREE.MathUtils.clamp(d, 0, 1));

type AnimProps = { depth: number; reduced: boolean };

/* ------------------------------------------------------------------ */
/* Strata — five stacked slabs with thin glowing seams                 */
/* ------------------------------------------------------------------ */

function Strata() {
  const slabs = useMemo(
    () =>
      STRATA.map((color, i) => ({
        color,
        y: -(i * (SLAB_H + GAP)) - SLAB_H / 2,
      })),
    []
  );
  const seams = useMemo(
    () =>
      Array.from(
        { length: STRATA.length - 1 },
        (_, i) => -(i + 1) * (SLAB_H + GAP) + GAP / 2
      ),
    []
  );

  /* cutaway: each slab is split into left/right segments around the shaft,
     leaving an open channel that faces the viewer */
  const leftW = SHAFT_X - 0.5 - -SLAB_W / 2;
  const leftCx = (-SLAB_W / 2 + (SHAFT_X - 0.5)) / 2;
  const rightW = SLAB_W / 2 - (SHAFT_X + 0.5);
  const rightCx = ((SHAFT_X + 0.5) + SLAB_W / 2) / 2;

  return (
    <group>
      {slabs.map((slab, i) => (
        <group key={`slab-${i}`}>
          <mesh position={[leftCx, slab.y, 0]}>
            <boxGeometry args={[leftW, SLAB_H, SLAB_D]} />
            <meshStandardMaterial color={slab.color} roughness={0.9} metalness={0.05} />
          </mesh>
          <mesh position={[rightCx, slab.y, 0]}>
            <boxGeometry args={[rightW, SLAB_H, SLAB_D]} />
            <meshStandardMaterial color={slab.color} roughness={0.9} metalness={0.05} />
          </mesh>
        </group>
      ))}
      {seams.map((y, i) => (
        <group key={`seam-${i}`}>
          <mesh position={[leftCx, y, 0]}>
            <boxGeometry args={[leftW, 0.01, SLAB_D]} />
            <meshStandardMaterial
              color="#0c1016"
              emissive={TEAL}
              emissiveIntensity={0.9}
              transparent
              opacity={0.35}
              roughness={0.6}
            />
          </mesh>
          <mesh position={[rightCx, y, 0]}>
            <boxGeometry args={[rightW, 0.01, SLAB_D]} />
            <meshStandardMaterial
              color="#0c1016"
              emissive={TEAL}
              emissiveIntensity={0.9}
              transparent
              opacity={0.35}
              roughness={0.6}
            />
          </mesh>
        </group>
      ))}
      {/* ground plate on the surface for a crisp top edge — split around the channel */}
      <group>
        <mesh position={[leftCx, 0.02, 0]}>
          <boxGeometry args={[leftW, 0.04, SLAB_D]} />
          <meshStandardMaterial color="#26344a" roughness={0.55} metalness={0.3} />
        </mesh>
        <mesh position={[rightCx, 0.02, 0]}>
          <boxGeometry args={[rightW, 0.04, SLAB_D]} />
          <meshStandardMaterial color="#26344a" roughness={0.55} metalness={0.3} />
        </mesh>
      </group>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Borehole shaft — open liner, steel collar, cable and pump           */
/* ------------------------------------------------------------------ */

function BoreholeShaft() {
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
      {/* steel casing ring at the top collar */}
      <mesh position={[0, 0.05, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.38, 0.055, 16, 40]} />
        <meshStandardMaterial color="#8b96a3" metalness={0.7} roughness={0.3} />
      </mesh>
      {/* suspension cable */}
      <mesh position={[0, -0.85, 0]}>
        <cylinderGeometry args={[0.01, 0.01, 1.6, 6]} />
        <meshStandardMaterial color="#11161f" roughness={0.9} />
      </mesh>
      {/* submersible pump body + motor box detail */}
      <group position={[0, -2.0, 0]}>
        <mesh>
          <cylinderGeometry args={[0.15, 0.15, 0.46, 20]} />
          <meshStandardMaterial color="#3a4a5f" metalness={0.6} roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.3, 0]}>
          <boxGeometry args={[0.22, 0.13, 0.22]} />
          <meshStandardMaterial color="#46566e" metalness={0.5} roughness={0.45} />
        </mesh>
        {/* status glow — reads at any angle */}
        <mesh position={[0, 0.08, 0.16]}>
          <sphereGeometry args={[0.035, 12, 12]} />
          <meshBasicMaterial color={TEAL} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Water table — glowing teal disc + pulsing light, lerped by depth    */
/* ------------------------------------------------------------------ */

function WaterTable({ depth, reduced }: AnimProps) {
  const groupRef = useRef<THREE.Group>(null);
  const lightRef = useRef<THREE.PointLight>(null);
  const smooth = useRef(depth);

  useFrame(({ clock }, delta) => {
    smooth.current = reduced
      ? depth
      : THREE.MathUtils.damp(smooth.current, depth, 4, delta);
    const y = waterYFor(smooth.current);
    if (groupRef.current) groupRef.current.position.y = y;
    if (lightRef.current) {
      lightRef.current.position.y = 0.4;
      lightRef.current.intensity = reduced
        ? 2.2
        : 2.0 + Math.sin(clock.elapsedTime * 1.7) * 0.45;
    }
  });

  return (
    <group position={[SHAFT_X, waterYFor(depth), 0]}>
      <group ref={groupRef}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.3, 48]} />
          <meshBasicMaterial color={TEAL} transparent opacity={1} toneMapped={false} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]}>
          <ringGeometry args={[0.3, 0.42, 48]} />
          <meshBasicMaterial
            color={TEAL}
            transparent
            opacity={0.45}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      </group>
      <pointLight ref={lightRef} color={TEAL} intensity={3} distance={4.5} decay={1.5} />
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Rising particles — additive teal motes drifting up the shaft        */
/* ------------------------------------------------------------------ */

const PARTICLE_COUNT = 200;

function RisingParticles({ reduced }: { reduced: boolean }) {
  const pointsRef = useRef<THREE.Points>(null);

  const positions = useMemo(() => {
    const arr = new Float32Array(PARTICLE_COUNT * 3);
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const r = Math.sqrt(Math.random()) * (SHAFT_R - 0.09);
      const a = Math.random() * Math.PI * 2;
      arr[i * 3] = SHAFT_X + Math.cos(a) * r;
      arr[i * 3 + 1] = SHAFT_BOTTOM + Math.random() * (PARTICLE_TOP - SHAFT_BOTTOM);
      arr[i * 3 + 2] = Math.sin(a) * r;
    }
    return arr;
  }, []);

  const speeds = useMemo(
    () =>
      Array.from({ length: PARTICLE_COUNT }, () => 0.25 + Math.random() * 0.45),
    []
  );

  useFrame((_, delta) => {
    if (reduced) return;
    const attr = pointsRef.current?.geometry.getAttribute("position");
    if (!attr) return;
    for (let i = 0; i < PARTICLE_COUNT; i++) {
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
        color={TEAL}
        size={0.035}
        sizeAttenuation
        transparent
        opacity={0.75}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
}

/* ------------------------------------------------------------------ */
/* Soft volumetric-feel beam inside the shaft                          */
/* ------------------------------------------------------------------ */

function LightBeam() {
  return (
    <mesh position={[SHAFT_X, SHAFT_CENTER_Y, 0]}>
      <cylinderGeometry args={[SHAFT_R + 0.02, SHAFT_R + 0.02, SHAFT_H, 32, 1, true]} />
      <meshBasicMaterial
        color={TEAL}
        transparent
        opacity={0.09}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
        side={THREE.DoubleSide}
        toneMapped={false}
      />
    </mesh>
  );
}

/* ------------------------------------------------------------------ */
/* Scene root — idle float + composition                               */
/* ------------------------------------------------------------------ */

function Scene({ depth, reduced }: AnimProps) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (reduced || !groupRef.current) return;
    groupRef.current.position.y = Math.sin(clock.elapsedTime * 0.6) * 0.06;
  });

  return (
    <group ref={groupRef} position={[-0.6, 0, 0]} scale={SCENE_SCALE}>
      <Strata />
      <BoreholeShaft />
      <LightBeam />
      <RisingParticles reduced={reduced} />
      <WaterTable depth={depth} reduced={reduced} />
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Controls — auto-rotate, clamped polar range, depth tilt bias        */
/* ------------------------------------------------------------------ */

function Controls({ depth, reduced }: AnimProps) {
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
      target={[1.0, -1.05, 0]}
      autoRotate={!reduced}
      autoRotateSpeed={0.6}
      enableZoom={false}
      enablePan={false}
      enableDamping
      dampingFactor={0.08}
      minPolarAngle={0.9}
      maxPolarAngle={1.5}
    />
  );
}

/* ------------------------------------------------------------------ */
/* Exported component                                                  */
/* ------------------------------------------------------------------ */

export function BoreholeScene({ depth = 0.55 }: { depth?: number }) {
  const reduced =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  return (
    <Canvas
      flat
      dpr={[1, 1.75]}
      gl={{ antialias: true, alpha: true }}
      camera={{ fov: CAM_FOV, position: CAM_POS, near: 0.1, far: 60 }}
    >
      <fog attach="fog" args={["#0e1621", 16, 34]} />
      <ambientLight intensity={0.85} color="#4c5c72" />
      <directionalLight position={[6, 8, 6]} intensity={1.6} color="#cfd8e3" />
      <directionalLight position={[-6, 3, -4]} intensity={0.5} color="#33465e" />
      {/* front fill — lifts the strata faces into view */}
      <directionalLight position={[-2, 1.2, 10]} intensity={0.9} color="#7e93ac" />
      <Scene depth={depth} reduced={reduced} />
      <Controls depth={depth} reduced={reduced} />
    </Canvas>
  );
}

export default BoreholeScene;
