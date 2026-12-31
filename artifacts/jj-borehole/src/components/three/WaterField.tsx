/* WaterField — one fixed WebGL canvas behind the entire page.
 *
 * The whole site floats on this: a slow caustic water field in the brand
 * palette (royal dark base, periwinkle + aqua glows, rare gold flecks),
 * with a sparse layer of rising bubbles for depth. It responds to scroll
 * (the field "deepens" as you descend the page) and to the pointer
 * (glows drift a few pixels). It is intentionally subtle — sections do
 * the talking, this is the room they sit in.
 *
 * Performance budget:
 *   - one fullscreen NDC quad, ~3-octave fbm — no postprocessing chain
 *   - DPR clamped to 1.5, antialias off (the shader does the look)
 *   - zero React re-renders: scroll/pointer write to refs, uniforms damp
 *     inside useFrame
 *   - frameloop pauses when the tab is hidden; prefers-reduced-motion
 *     gets a single static frame (no animation at all)
 *   - identical on every device by design (owner choice)
 */

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useEffect, useMemo, useRef, useState } from "react";

/* ------------------------------------------------------------------ */
/* Palette — matches the Royal theme tokens (royal-contrast.css)       */
/* ------------------------------------------------------------------ */

/* Palette — matches the Royal theme tokens (royal-contrast.css).
   setHSL(h,s,l) with 0–1 values: three's CSS parser wants comma
   syntax, and space-separated "hsl(...)" strings silently resolve to
   white — which once washed the whole page out. */
const COL_DEEP = new THREE.Color().setHSL(240 / 360, 0.34, 0.05); // page background
const COL_LIFT = new THREE.Color().setHSL(240 / 360, 0.3, 0.1); // lifted royal
const COL_PERI = new THREE.Color().setHSL(240 / 360, 0.92, 0.78); // brand periwinkle
const COL_AQUA = new THREE.Color().setHSL(187 / 360, 0.85, 0.62); // data/live aqua
const COL_GOLD = new THREE.Color().setHSL(38 / 360, 0.6, 0.55); // hardware gold

/* ------------------------------------------------------------------ */
/* Shaders                                                             */
/* ------------------------------------------------------------------ */

const fieldVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    /* NDC pass-through: fullscreen quad regardless of camera */
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const fieldFragment = /* glsl */ `
  precision highp float;

  varying vec2 vUv;

  uniform float uTime;
  uniform float uScroll;   /* 0..1 down the whole page  */
  uniform vec2  uPointer;  /* -1..1, damped             */
  uniform float uAspect;
  uniform vec2  uBrand;    /* brand-moment anchor, NDC  */
  uniform float uBrandReveal;
  uniform vec3  uDeep;
  uniform vec3  uLift;
  uniform vec3  uPeri;
  uniform vec3  uAqua;
  uniform vec3  uGold;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 3; i++) {
      v += a * noise(p);
      p *= 2.03;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = vUv;
    vec2 p = (uv - 0.5) * vec2(uAspect, 1.0);
    float t = uTime * 0.05;

    /* --- base: deep vertical gradient --- */
    vec3 col = mix(uDeep, uLift, smoothstep(0.0, 1.0, uv.y));

    /* --- warped domain — the "water" --- */
    vec2 q = p * 1.6 + vec2(t * 0.6, -t * 0.25);
    q += 0.35 * vec2(fbm(q + 0.11 * t), fbm(q.yx - 0.07 * t));
    float w = fbm(q * 2.2);

    /* caustic seams: thin bright bands where the field creases.
       They strengthen as you scroll — deeper water, more light play. */
    float band = 1.0 - abs(2.0 * fract(w * 2.5 + t * 0.5) - 1.0);
    band = pow(band, 7.0);
    col += uAqua * band * (0.05 + 0.09 * uScroll);

    /* volumetric light shafts — sun through the surface, strongest high up,
       warped slowly so they breathe rather than strobe */
    float shaftX = uv.x * 13.0 + fbm(vec2(uv.y * 2.6 + 7.3, t)) * 2.8;
    float shaft = smoothstep(0.55, 1.0, noise(vec2(shaftX, uv.y * 1.1 - t * 0.5)));
    shaft *= smoothstep(1.02, 0.12, uv.y);
    col += (uPeri * 0.55 + uAqua * 0.45) * shaft * 0.045;

    /* pointer light bloom — a soft pool of aqua light follows the cursor */
    vec2 pPtr = vec2(uPointer.x * 0.5 * uAspect, uPointer.y * 0.5);
    col += uAqua * 0.028 * exp(-dot(p - pPtr, p - pPtr) * 5.5);

    /* strata hairlines: gold seams that slide with depth. Kept rare —
       hardware colour stays under ~5% of the frame. */
    float seamY = uv.y * 3.0 - uScroll * 2.2 + fbm(q * 0.7) * 0.35;
    float seam = 1.0 - abs(2.0 * fract(seamY) - 1.0);
    seam = pow(seam, 26.0) * 0.16;
    col += uGold * seam;

    /* --- three slow aurora glows (the room's lighting) --- */
    vec2 c1 = vec2(-0.55 + 0.10 * sin(t * 0.9), 0.34 - uScroll * 0.22) + uPointer * 0.07;
    col += uPeri * 0.055 * exp(-dot(p - c1, p - c1) * 2.1);

    vec2 c2 = vec2(0.62 + 0.08 * cos(t * 0.7), -0.40 + uScroll * 0.20) + uPointer * 0.05;
    col += uAqua * 0.05 * exp(-dot(p - c2, p - c2) * 2.6);

    vec2 c3 = vec2(0.05 + 0.06 * sin(t * 0.4), 0.85);
    col += vec3(0.10, 0.14, 0.34) * 0.05 * exp(-dot(p - c3, p - c3) * 1.7);

    /* --- rare gold flecks — dust catching light --- */
    float sp = hash(floor(uv * vec2(190.0, 110.0)) + floor(uTime * 0.4) * 91.7);
    float fleck = smoothstep(0.9977, 1.0, sp) * (0.5 + 0.5 * sin(uTime * 3.0 + sp * 40.0));
    col += uGold * fleck * 0.22;

    /* --- vignette + grain (grain kills gradient banding) --- */
    col *= 1.0 - 0.30 * pow(length(p * vec2(0.78, 1.0)), 2.5);
    col += (hash(uv * vec2(1280.0, 720.0) + fract(uTime)) - 0.5) * 0.012;

    gl_FragColor = vec4(col, 1.0);
  }
`;

const bubbleVertex = /* glsl */ `
  uniform float uTime;
  uniform float uAspect;
  uniform float uDpr;
  attribute float aSeed;
  varying float vA;

  void main() {
    float s = aSeed * 6.2831853;
    /* rise: wrapped progress, speed varies per bubble */
    float y = fract(aSeed * 7.13 + uTime * (0.010 + fract(aSeed * 13.7) * 0.022));
    float x = fract(aSeed * 3.71) + 0.028 * sin(uTime * 0.7 + s);
    vec2 p = (vec2(x, y) - 0.5) * 2.0 * vec2(uAspect, 1.0);
    vA = 0.05 + 0.13 * fract(aSeed * 29.3);
    gl_Position = vec4(p, 0.0, 1.0);
    gl_PointSize = (2.0 + 22.0 * fract(aSeed * 17.9)) * uDpr;
  }
`;

const bubbleFragment = /* glsl */ `
  precision mediump float;
  varying float vA;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float alpha = smoothstep(0.5, 0.08, d) * vA;
    vec3 tint = vec3(0.72, 0.88, 0.95); /* aqua-leaning white */
    gl_FragColor = vec4(tint, alpha);
  }
`;

/* ------------------------------------------------------------------ */
/* Scene contents                                                      */
/* ------------------------------------------------------------------ */

type FieldRefs = {
  scroll: React.RefObject<number>;
  pointer: React.RefObject<THREE.Vector2>;
  reduced: boolean;
};

function Field({ scroll, pointer, reduced }: FieldRefs) {
  const fieldMat = useRef<THREE.ShaderMaterial>(null);
  const bubbleMat = useRef<THREE.ShaderMaterial>(null);
  const smooth = useRef({ scroll: 0, pointer: new THREE.Vector2() });
  const timeRef = useRef(0);
  const uBrand = useRef(new THREE.Vector2(0, 0));
  const uBrandReveal = useRef(0);
  const { size } = useThree();

  const fieldUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uPointer: { value: new THREE.Vector2() },
      uAspect: { value: 1 },
      uDeep: { value: COL_DEEP },
      uLift: { value: COL_LIFT },
      uPeri: { value: COL_PERI },
      uAqua: { value: COL_AQUA },
      uGold: { value: COL_GOLD },
    }),
    [],
  );

  const bubbleUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uAspect: { value: 1 },
      uDpr: { value: Math.min(window.devicePixelRatio || 1, 1.5) },
    }),
    [],
  );

  const bubbleGeometry = useMemo(() => {
    const count = 130;
    const seeds = new Float32Array(count);
    const pos = new Float32Array(count * 3); /* unused — driven by seeds */
    for (let i = 0; i < count; i++) seeds[i] = Math.random();
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 100);
    return geo;
  }, []);

  useFrame((_, delta) => {
    const d = Math.min(delta, 0.1);
    if (!reduced) timeRef.current += d;
    const t = timeRef.current;

    /* damp scroll + pointer so the field never jumps */
    const s = smooth.current;
    s.scroll += ((scroll.current ?? 0) - s.scroll) * Math.min(1, d * 2.4);
    s.pointer.x += (pointer.current.x - s.pointer.x) * Math.min(1, d * 2.0);
    s.pointer.y += (pointer.current.y - s.pointer.y) * Math.min(1, d * 2.0);

    const aspect = size.width / Math.max(1, size.height);

    fieldUniforms.uTime.value = t;
    fieldUniforms.uAspect.value = aspect;
    fieldUniforms.uScroll.value = s.scroll;
    fieldUniforms.uPointer.value.copy(s.pointer);
    bubbleUniforms.uTime.value = t;
    bubbleUniforms.uAspect.value = aspect;
  });

  return (
    <>
      {/* the water field */}
      <mesh frustumCulled={false}>
        <planeGeometry args={[2, 2]} />
        <shaderMaterial
          ref={fieldMat}
          vertexShader={fieldVertex}
          fragmentShader={fieldFragment}
          uniforms={fieldUniforms}
          depthWrite={false}
          depthTest={false}
        />
      </mesh>
      {/* rising bubbles */}
      <points frustumCulled={false} geometry={bubbleGeometry}>
        <shaderMaterial
          ref={bubbleMat}
          vertexShader={bubbleVertex}
          fragmentShader={bubbleFragment}
          uniforms={bubbleUniforms}
          transparent
          depthWrite={false}
          depthTest={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Public component                                                    */
/* ------------------------------------------------------------------ */

export function WaterField() {
  const scroll = useRef(0);
  const pointer = useRef(new THREE.Vector2());
  const [reduced, setReduced] = useState(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);

    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      scroll.current = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    };
    const onPointer = (e: PointerEvent) => {
      pointer.current.set(
        (e.clientX / window.innerWidth) * 2 - 1,
        -((e.clientY / window.innerHeight) * 2 - 1),
      );
    };
    const onVis = () => setPaused(document.hidden);

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onPointer, { passive: true });
    document.addEventListener("visibilitychange", onVis);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  return (
    <div className="wf-canvas" aria-hidden="true">
      <Canvas
        dpr={[1, 1.5]}
        frameloop={reduced ? "demand" : paused ? "never" : "always"}
        gl={{
          antialias: false,
          alpha: false,
          depth: false,
          stencil: false,
          powerPreference: "high-performance",
        }}
        camera={{ position: [0, 0, 1] }}
      >
        <Field scroll={scroll} pointer={pointer} reduced={reduced} />
      </Canvas>
    </div>
  );
}
