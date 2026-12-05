"use client";

import { useEffect, useRef } from "react";
import { ArrowRight, Check, Phone } from "lucide-react";
import { SectionHeading } from "./SectionHeading";

const surveyItems = [
  "Yield, static and dynamic water levels",
  "Power supply, pressure and daily demand",
  "Access, pipe runs and storage",
];

const systemParts = [
  {
    number: "01",
    title: "Solar array",
    detail: "Sized to daily demand, not a nameplate rating.",
  },
  {
    number: "02",
    title: "Wellhead & pressure",
    detail: "Non-return valve, isolation and pressure control.",
  },
  {
    number: "03",
    title: "Casing & screen",
    detail: "SABS-approved steel or Class 9 PVC, set to the strata.",
  },
  {
    number: "04",
    title: "Submersible pump",
    detail: "Matched to tested yield and head — never oversized.",
  },
  {
    number: "05",
    title: "Aquifer",
    detail: "Water strike, yield and recharge confirmed first.",
  },
];

function SiteDiorama() {
  const tiltRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    let lastScrollY = window.scrollY;
    const update = () => {
      frame = 0;
      const rect = scene.getBoundingClientRect();
      const viewportHeight =
        window.innerHeight || document.documentElement.clientHeight;
      const start = viewportHeight * 0.85;
      const end = viewportHeight * 0.2;
      const progress = Math.min(1, Math.max(0, (start - rect.top) / (start - end)));
      const t = Math.min(1, Math.max(0, progress));
      const scrollY = window.scrollY;
      const velocity = Math.max(-0.12, Math.min(0.12, (scrollY - lastScrollY) / 80));
      lastScrollY = scrollY;
      scene.style.transform = `perspective(1100px) rotateX${(
        11 - 24 * t
      ).toFixed(2)}deg rotateY${((-8 + 20 * t) + velocity * 26).toFixed(2)}deg`;
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const onScroll = () => schedule();
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  const resetTilt = () => {
    if (tiltRef.current) {
      tiltRef.current.style.transform =
        "perspective(1000px) rotateX(0deg) rotateY(0deg)";
    }
    const scene = sceneRef.current;
    if (scene) {
      scene.style.setProperty("--sd-pl-x", "0");
      scene.style.setProperty("--sd-pl-y", "0");
    }
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const element = tiltRef.current;
    if (!element) return;
    const bounds = element.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    const scene = sceneRef.current;
    if (scene) {
      scene.style.setProperty("--sd-pl-x", x.toFixed(3));
      scene.style.setProperty("--sd-pl-y", y.toFixed(3));
    }
    element.style.transform = `perspective(1000px) rotateX(${(-y * 5).toFixed(
      2,
    )}deg) rotateY(${(x * 7).toFixed(2)}deg)`;
  };

  return (
    <div
      ref={sceneRef}
      className="diorama-scene relative mx-auto w-full max-w-[640px]"
      onPointerMove={handlePointerMove}
      onPointerLeave={resetTilt}
      onPointerCancel={resetTilt}
    >
      <div
        className="pointer-events-none absolute inset-[8%] rounded-full bg-primary/[0.14] blur-3xl diorama-glow"
        aria-hidden="true"
      />

      <div
        ref={tiltRef}
        className="diorama-tilt relative transition-transform duration-200 ease-out"
      >
        <div className="diorama-float">
          <svg
            viewBox="0 0 720 720"
            className="w-full"
            role="img"
            aria-label="Isometric cutaway of a solar-powered borehole system: solar array and storage tank on the surface, casing through the overburden, and a submersible pump at the aquifer"
          >
            <defs>
              <linearGradient id="sd-grass" x1="0" y1="0" x2="0.7" y2="1">
                <stop offset="0%" stopColor="hsl(152 22% 44%)" />
                <stop offset="100%" stopColor="hsl(160 26% 29%)" />
              </linearGradient>
              <linearGradient id="sd-top-soil" x1="0" y1="0" x2="0.8" y2="1">
                <stop offset="0%" stopColor="hsl(32 27% 64%)" />
                <stop offset="100%" stopColor="hsl(30 24% 50%)" />
              </linearGradient>
              <linearGradient id="sd-aquifer" x1="0" y1="0" x2="0.7" y2="1">
                <stop offset="0%" stopColor="hsl(190 52% 34%)" />
                <stop offset="100%" stopColor="hsl(194 62% 21%)" />
              </linearGradient>
              <linearGradient id="sd-left-surface" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="hsl(28 24% 30%)" />
                <stop offset="100%" stopColor="hsl(28 22% 38%)" />
              </linearGradient>
              <linearGradient id="sd-right-surface" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="hsl(28 25% 39%)" />
                <stop offset="100%" stopColor="hsl(30 26% 48%)" />
              </linearGradient>
              <linearGradient id="sd-left-soil" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="hsl(28 23% 34%)" />
                <stop offset="100%" stopColor="hsl(28 24% 43%)" />
              </linearGradient>
              <linearGradient id="sd-right-soil" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="hsl(30 24% 44%)" />
                <stop offset="100%" stopColor="hsl(32 26% 54%)" />
              </linearGradient>
              <linearGradient id="sd-left-rock" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="hsl(190 48% 15%)" />
                <stop offset="100%" stopColor="hsl(190 45% 21%)" />
              </linearGradient>
              <linearGradient id="sd-right-rock" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="hsl(190 44% 22%)" />
                <stop offset="100%" stopColor="hsl(190 42% 29%)" />
              </linearGradient>
              <linearGradient id="sd-steel" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="hsl(190 16% 70%)" />
                <stop offset="38%" stopColor="hsl(190 14% 96%)" />
                <stop offset="100%" stopColor="hsl(190 16% 58%)" />
              </linearGradient>
              <linearGradient id="sd-tank" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="hsl(200 12% 78%)" />
                <stop offset="35%" stopColor="hsl(200 14% 95%)" />
                <stop offset="100%" stopColor="hsl(200 10% 65%)" />
              </linearGradient>
              <linearGradient id="sd-glass" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="hsl(196 58% 33%)" />
                <stop offset="100%" stopColor="hsl(192 68% 17%)" />
              </linearGradient>
              <linearGradient id="sd-pump" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="hsl(28 42% 38%)" />
                <stop offset="35%" stopColor="hsl(28 52% 55%)" />
                <stop offset="100%" stopColor="hsl(28 45% 40%)" />
              </linearGradient>
              <pattern
                id="sd-aquifer-dots"
                width="18"
                height="12"
                patternUnits="userSpaceOnUse"
              >
                <circle cx="4" cy="4" r="1.2" fill="hsl(190 70% 72% / 0.32)" />
                <circle cx="13" cy="9" r="0.9" fill="hsl(190 70% 78% / 0.22)" />
              </pattern>
              <filter id="sd-blur" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="9" />
              </filter>
              <clipPath id="sd-top-face">
                <polygon points="360,25 550,120 360,215 170,120" />
              </clipPath>
              <clipPath id="sd-soil-face">
                <polygon points="360,255 550,350 360,445 170,350" />
              </clipPath>
              <clipPath id="sd-aquifer-face">
                <polygon points="360,485 550,580 360,675 170,580" />
              </clipPath>
              <clipPath id="sd-tank-body">
                <path d="M446 72 V130 A26 9.5 0 0 0 498 130 V72 Z" />
              </clipPath>
            </defs>

            {/* ground shadow */}
            <ellipse
              cx="360"
              cy="707"
              rx="184"
              ry="17"
              fill="hsl(190 60% 20% / 0.18)"
              filter="url(#sd-blur)"
            />

            {/* ---------------------------------------------------------- */}
            {/* surface slab                                               */}
            {/* ---------------------------------------------------------- */}
            <g
              className="diorama-layer"
              style={{ "--sd-depth": "0.35" } as React.CSSProperties}
            >
              <polygon
                points="170,120 360,215 360,229 170,134"
                fill="url(#sd-left-surface)"
              />
              <polygon
                points="360,215 550,120 550,134 360,229"
                fill="url(#sd-right-surface)"
              />
              <polygon
                points="360,25 550,120 360,215 170,120"
                fill="url(#sd-grass)"
              />
              {/* turf edge */}
              <polygon
                points="170,120 360,215 360,220 170,125"
                fill="hsl(152 26% 32%)"
              />
              <polygon
                points="360,215 550,120 550,125 360,220"
                fill="hsl(152 24% 36%)"
              />

              {/* contour lines on the surface */}
              <g
                clipPath="url(#sd-top-face)"
                fill="none"
                stroke="hsl(150 30% 82% / 0.16)"
                strokeWidth="1.1"
              >
                <path d="M170 145 Q300 120 400 168 T560 150" />
                <path d="M190 170 Q310 148 410 192 T560 178" />
              </g>

              {/* grass tufts */}
              <g
                stroke="hsl(140 28% 70% / 0.45)"
                strokeWidth="1.2"
                strokeLinecap="round"
              >
                <path d="M238 148 l-3 -8 M238 148 l0 -9 M238 148 l4 -7" />
                <path d="M430 168 l-3 -7 M430 168 l0 -8 M430 168 l4 -6" />
                <path d="M330 190 l-2 -6 M330 190 l1 -7 M330 190 l3 -5" />
              </g>

              {/* solar array */}
              <g>
                <ellipse
                  cx="260"
                  cy="112"
                  rx="62"
                  ry="14"
                  fill="hsl(190 50% 16% / 0.18)"
                />
                {/* legs */}
                <path
                  d="M233 100 L233 120 M315 82 L325 116"
                  stroke="hsl(190 14% 32%)"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
                {/* panel thickness */}
                <polygon
                  points="205,77 287,59 315,87 233,105"
                  fill="hsl(190 40% 16%)"
                />
                {/* panel face */}
                <polygon
                  points="205,72 287,54 315,82 233,100"
                  fill="url(#sd-glass)"
                  stroke="hsl(190 45% 72% / 0.55)"
                  strokeWidth="1"
                />
                <g
                  stroke="hsl(190 55% 78% / 0.28)"
                  strokeWidth="0.9"
                  fill="none"
                >
                  <path d="M217 72 L245 100" />
                  <path d="M244 66 L272 94" />
                  <path d="M199 87 L281 69" />
                  <path d="M208 96 L290 78" />
                </g>
              </g>

              {/* storage tank */}
              <g>
                <ellipse
                  cx="472"
                  cy="134"
                  rx="32"
                  ry="12"
                  fill="hsl(190 50% 16% / 0.2)"
                />
                <path
                  d="M446 72 V130 A26 9.5 0 0 0 498 130 V72 Z"
                  fill="url(#sd-tank)"
                  stroke="hsl(200 15% 55% / 0.55)"
                  strokeWidth="1"
                />
                <g clipPath="url(#sd-tank-body)">
                  <rect
                    x="446"
                    y="104"
                    width="52"
                    height="12"
                    fill="hsl(190 60% 22% / 0.85)"
                  />
                  <rect
                    x="446"
                    y="80"
                    width="52"
                    height="4"
                    fill="hsl(190 30% 96% / 0.5)"
                  />
                </g>
                <ellipse
                  cx="472"
                  cy="72"
                  rx="26"
                  ry="9.5"
                  fill="hsl(200 16% 94%)"
                  stroke="hsl(200 15% 60% / 0.6)"
                  strokeWidth="0.9"
                />
                <ellipse
                  cx="472"
                  cy="72"
                  rx="9"
                  ry="3.2"
                  fill="hsl(200 12% 78%)"
                  stroke="hsl(200 15% 55% / 0.5)"
                  strokeWidth="0.7"
                />
                <path
                  d="M454 80 V128 M472 76 V134 M490 80 V128"
                  stroke="hsl(200 12% 55% / 0.3)"
                  strokeWidth="0.8"
                  fill="none"
                />
              </g>

              {/* control cabinet */}
              <g>
                <ellipse
                  cx="408"
                  cy="158"
                  rx="20"
                  ry="6"
                  fill="hsl(190 50% 16% / 0.2)"
                />
                <polygon
                  points="396,130 406,124 432,124 422,130"
                  fill="hsl(190 45% 31%)"
                />
                <rect
                  x="396"
                  y="130"
                  width="26"
                  height="28"
                  rx="1.5"
                  fill="hsl(190 58% 20%)"
                  stroke="hsl(190 30% 60% / 0.45)"
                  strokeWidth="0.9"
                />
                <circle cx="402" cy="138" r="1.8" fill="hsl(140 70% 55%)" />
                <path
                  d="M408 138 H416 M402 146 H416 M402 152 H412"
                  stroke="hsl(190 30% 85% / 0.35)"
                  strokeWidth="1.1"
                />
              </g>

              {/* wellhead */}
              <g>
                <ellipse
                  cx="360"
                  cy="123"
                  rx="27"
                  ry="10"
                  fill="hsl(190 50% 14% / 0.28)"
                />
                <rect
                  x="344"
                  y="92"
                  width="32"
                  height="31"
                  rx="1.5"
                  fill="url(#sd-steel)"
                  stroke="hsl(190 20% 45% / 0.55)"
                  strokeWidth="0.9"
                />
                <ellipse
                  cx="360"
                  cy="92"
                  rx="16"
                  ry="6"
                  fill="hsl(190 15% 86%)"
                  stroke="hsl(190 20% 50% / 0.55)"
                  strokeWidth="0.8"
                />
                <rect
                  x="353"
                  y="74"
                  width="14"
                  height="18"
                  rx="1"
                  fill="url(#sd-steel)"
                  stroke="hsl(190 20% 45% / 0.55)"
                  strokeWidth="0.8"
                />
                <ellipse
                  cx="360"
                  cy="74"
                  rx="7"
                  ry="2.8"
                  fill="hsl(190 18% 88%)"
                  stroke="hsl(190 20% 50% / 0.5)"
                  strokeWidth="0.7"
                />
                {/* valve */}
                <path
                  d="M372 110 H392"
                  stroke="hsl(28 46% 52%)"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                />
                <circle
                  cx="395"
                  cy="110"
                  r="7"
                  fill="none"
                  stroke="hsl(28 52% 46%)"
                  strokeWidth="2.2"
                />
                <path
                  d="M388 110 H402 M395 103 V117"
                  stroke="hsl(28 52% 46%)"
                  strokeWidth="1.3"
                />
              </g>

              {/* pipes */}
              <g
                fill="none"
                stroke="hsl(28 48% 48%)"
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M380 121 L396 128" />
                <path d="M422 140 L440 136 L446 136" />
                <path d="M498 132 L516 142 L534 150" />
              </g>
              <circle
                cx="527"
                cy="146"
                r="4.5"
                fill="hsl(45 15% 97%)"
                stroke="hsl(28 48% 48%)"
                strokeWidth="1.6"
              />

              <text
                x="236"
                y="152"
                fill="hsl(150 30% 88% / 0.5)"
                fontSize="8.5"
                fontFamily="JetBrains Mono, monospace"
                letterSpacing="2.2"
              >
                SURFACE
              </text>
            </g>

            {/* ---------------------------------------------------------- */}
            {/* overburden slab                                            */}
            {/* ---------------------------------------------------------- */}
            <g
              className="diorama-layer"
              style={{ "--sd-depth": "0.6" } as React.CSSProperties}
            >
              <polygon
                points="170,350 360,445 360,461 170,366"
                fill="url(#sd-left-soil)"
              />
              <polygon
                points="360,445 550,350 550,366 360,461"
                fill="url(#sd-right-soil)"
              />
              <polygon
                points="360,255 550,350 360,445 170,350"
                fill="url(#sd-top-soil)"
              />

              {/* strata within the side faces */}
              <g
                stroke="hsl(30 30% 24% / 0.22)"
                strokeWidth="1.4"
                fill="none"
              >
                <path d="M170 358 L360 453" />
                <path d="M170 362 L360 457" />
                <path d="M360 453 L550 358" />
                <path d="M360 457 L550 362" />
              </g>
              <g
                fill="hsl(30 25% 28% / 0.25)"
                stroke="hsl(30 25% 22% / 0.2)"
                strokeWidth="0.6"
              >
                <ellipse cx="238" cy="405" rx="4.2" ry="2.4" transform="rotate(26 238 405)" />
                <ellipse cx="468" cy="402" rx="3.6" ry="2" transform="rotate(-26 468 402)" />
                <ellipse cx="306" cy="432" rx="3" ry="1.7" transform="rotate(26 306 432)" />
              </g>

              <g
                clipPath="url(#sd-soil-face)"
                fill="none"
                stroke="hsl(30 30% 32% / 0.18)"
                strokeWidth="1"
              >
                <path d="M200 385 Q300 362 400 405 T560 380" />
                <path d="M220 410 Q320 390 420 428 T570 405" />
                <path d="M190 350 Q290 330 390 370 T550 348" />
              </g>

              <g fill="hsl(30 30% 38% / 0.28)">
                <ellipse cx="300" cy="338" rx="5" ry="2.6" />
                <ellipse cx="308" cy="342" rx="3" ry="1.6" />
                <ellipse cx="432" cy="360" rx="4.4" ry="2.2" />
                <ellipse cx="252" cy="370" rx="3.4" ry="1.8" />
              </g>

              <text
                x="222"
                y="392"
                fill="hsl(30 32% 26% / 0.58)"
                fontSize="9"
                fontFamily="JetBrains Mono, monospace"
                letterSpacing="2.2"
              >
                OVERBURDEN
              </text>
            </g>

            {/* ---------------------------------------------------------- */}
            {/* aquifer slab                                               */}
            {/* ---------------------------------------------------------- */}
            <g
              className="diorama-layer"
              style={{ "--sd-depth": "0.85" } as React.CSSProperties}
            >
              {/* rising water bubbles */}
              <g className="diorama-bubble" fill="hsl(190 70% 78% / 0.35)">
                <circle cx="300" cy="540" r="3" />
                <circle cx="430" cy="600" r="2.2" />
                <circle cx="355" cy="500" r="2.6" />
              </g>

              <polygon
                points="170,580 360,675 360,693 170,598"
                fill="url(#sd-left-rock)"
              />
              <polygon
                points="360,675 550,580 550,598 360,693"
                fill="url(#sd-right-rock)"
              />
              <polygon
                points="360,485 550,580 360,675 170,580"
                fill="url(#sd-aquifer)"
              />
              <polygon
                points="360,485 550,580 360,675 170,580"
                fill="url(#sd-aquifer-dots)"
              />

              {/* water ripples */}
              <g
                clipPath="url(#sd-aquifer-face)"
                fill="none"
                stroke="hsl(190 70% 78% / 0.26)"
              >
                <ellipse cx="360" cy="580" rx="44" ry="22" strokeWidth="1.1" />
                <ellipse
                  cx="360"
                  cy="580"
                  rx="82"
                  ry="41"
                  strokeWidth="1"
                  strokeDasharray="4 5"
                />
                <ellipse
                  cx="360"
                  cy="580"
                  rx="122"
                  ry="61"
                  strokeWidth="0.9"
                  strokeDasharray="2 7"
                />
              </g>

              <text
                x="226"
                y="614"
                fill="hsl(190 70% 88% / 0.45)"
                fontSize="8.5"
                fontFamily="JetBrains Mono, monospace"
                letterSpacing="2.2"
              >
                AQUIFER
              </text>
            </g>

            {/* ---------------------------------------------------------- */}
            {/* borehole casing and pump                                   */}
            {/* ---------------------------------------------------------- */}
            <g
              className="diorama-layer"
              style={{ "--sd-depth": "0.5" } as React.CSSProperties}
            >
              {/* upper casing */}
              <rect
                x="350"
                y="128"
                width="20"
                height="222"
                fill="url(#sd-steel)"
                stroke="hsl(190 20% 42% / 0.45)"
                strokeWidth="0.8"
              />
              <path
                d="M354 128 V350"
                stroke="hsl(190 25% 98% / 0.55)"
                strokeWidth="1.6"
              />
              <g stroke="hsl(190 25% 32% / 0.4)" strokeWidth="0.9">
                <path d="M350 164 H370 M350 200 H370 M350 236 H370 M350 272 H370 M350 308 H370" />
              </g>

              {/* collar at the overburden */}
              <ellipse
                cx="360"
                cy="350"
                rx="15"
                ry="5"
                fill="hsl(190 16% 72%)"
                stroke="hsl(190 20% 40% / 0.5)"
                strokeWidth="0.8"
              />

              {/* lower casing */}
              <rect
                x="350"
                y="366"
                width="20"
                height="166"
                fill="url(#sd-steel)"
                stroke="hsl(190 20% 42% / 0.45)"
                strokeWidth="0.8"
              />
              <path
                d="M354 366 V532"
                stroke="hsl(190 25% 98% / 0.55)"
                strokeWidth="1.6"
              />
              <g stroke="hsl(190 25% 32% / 0.4)" strokeWidth="0.9">
                <path d="M350 402 H370 M350 438 H370 M350 474 H370 M350 510 H370" />
              </g>

              {/* collar at the aquifer */}
              <ellipse
                cx="360"
                cy="580"
                rx="15"
                ry="5"
                fill="hsl(190 16% 72%)"
                stroke="hsl(190 20% 40% / 0.5)"
                strokeWidth="0.8"
              />

              {/* pump cable */}
              <path
                d="M374 518 C382 480 380 400 377 360 C375 320 376 200 376 130"
                fill="none"
                stroke="hsl(190 25% 20% / 0.45)"
                strokeWidth="1.2"
                strokeDasharray="3 3"
              />

              {/* submersible pump */}
              <g>
                <rect
                  x="342"
                  y="516"
                  width="36"
                  height="46"
                  rx="7"
                  fill="url(#sd-pump)"
                  stroke="hsl(28 40% 30% / 0.6)"
                  strokeWidth="1"
                />
                <rect
                  x="342"
                  y="526"
                  width="36"
                  height="4"
                  fill="hsl(28 45% 28% / 0.5)"
                />
                <rect
                  x="342"
                  y="548"
                  width="36"
                  height="4"
                  fill="hsl(28 45% 28% / 0.5)"
                />
                <g stroke="hsl(28 40% 24% / 0.55)" strokeWidth="1.2">
                  <path d="M348 534 H372 M348 538 H372 M348 542 H372" />
                </g>
                <rect
                  x="354"
                  y="508"
                  width="12"
                  height="10"
                  rx="2"
                  fill="hsl(190 16% 72%)"
                  stroke="hsl(190 20% 42% / 0.5)"
                  strokeWidth="0.8"
                />
                <rect
                  x="352"
                  y="561"
                  width="16"
                  height="10"
                  rx="2"
                  fill="hsl(190 16% 62%)"
                  stroke="hsl(190 20% 42% / 0.5)"
                  strokeWidth="0.8"
                />
                <path
                  d="M355 564 H365 M355 567 H365 M355 570 H365"
                  stroke="hsl(190 25% 28% / 0.5)"
                  strokeWidth="1"
                />
              </g>
            </g>

            {/* ---------------------------------------------------------- */}
            {/* numbered callouts                                          */}
            {/* ---------------------------------------------------------- */}
            <g fontFamily="JetBrains Mono, monospace" fontSize="10.5" fontWeight="600">
              <g className="diorama-marker diorama-annotation">
                <path
                  d="M194 53 L203 69"
                  stroke="hsl(190 60% 22% / 0.35)"
                  strokeWidth="1"
                />
                <circle
                  cx="185"
                  cy="44"
                  r="10.5"
                  fill="hsl(45 15% 97%)"
                  stroke="hsl(190 60% 22% / 0.35)"
                  strokeWidth="1"
                />
                <text
                  x="185"
                  y="47.5"
                  textAnchor="middle"
                  fill="hsl(190 60% 22%)"
                >
                  1
                </text>
              </g>

              <g className="diorama-marker diorama-annotation">
                <path
                  d="M336 70 L350 86"
                  stroke="hsl(190 60% 22% / 0.35)"
                  strokeWidth="1"
                />
                <circle
                  cx="327"
                  cy="61"
                  r="10.5"
                  fill="hsl(45 15% 97%)"
                  stroke="hsl(190 60% 22% / 0.35)"
                  strokeWidth="1"
                />
                <text
                  x="327"
                  y="64.5"
                  textAnchor="middle"
                  fill="hsl(190 60% 22%)"
                >
                  2
                </text>
              </g>

              <g className="diorama-marker diorama-annotation">
                <path
                  d="M333 262 H350"
                  stroke="hsl(190 60% 22% / 0.35)"
                  strokeWidth="1"
                />
                <circle
                  cx="322"
                  cy="262"
                  r="10.5"
                  fill="hsl(45 15% 97%)"
                  stroke="hsl(190 60% 22% / 0.35)"
                  strokeWidth="1"
                />
                <text
                  x="322"
                  y="265.5"
                  textAnchor="middle"
                  fill="hsl(190 60% 22%)"
                >
                  3
                </text>
              </g>

              <g className="diorama-marker diorama-annotation">
                <path
                  d="M324 538 H342"
                  stroke="hsl(190 60% 22% / 0.35)"
                  strokeWidth="1"
                />
                <circle
                  cx="313"
                  cy="538"
                  r="10.5"
                  fill="hsl(45 15% 97%)"
                  stroke="hsl(190 60% 22% / 0.35)"
                  strokeWidth="1"
                />
                <text
                  x="313"
                  y="541.5"
                  textAnchor="middle"
                  fill="hsl(190 60% 22%)"
                >
                  4
                </text>
              </g>

              <g className="diorama-marker diorama-annotation">
                <path
                  d="M484 596 L462 606"
                  stroke="hsl(190 60% 22% / 0.35)"
                  strokeWidth="1"
                />
                <circle
                  cx="495"
                  cy="591"
                  r="10.5"
                  fill="hsl(45 15% 97%)"
                  stroke="hsl(190 60% 22% / 0.35)"
                  strokeWidth="1"
                />
                <text
                  x="495"
                  y="594.5"
                  textAnchor="middle"
                  fill="hsl(190 60% 22%)"
                >
                  5
                </text>
              </g>
            </g>
          </svg>
        </div>
      </div>
    </div>
  );
}

export function SystemDesign() {
  const go = (id: string) =>
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

  return (
    <section
      id="system"
      className="relative overflow-hidden bg-card tech-grid py-20 lg:py-28"
      aria-labelledby="system-heading"
    >
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden="true"
        style={{
          backgroundImage:
            "radial-gradient(55% 50% at 78% 42%, hsl(190 60% 22% / 0.06) 0%, transparent 70%), radial-gradient(40% 35% at 12% 8%, hsl(28 35% 42% / 0.04) 0%, transparent 70%)",
        }}
      />

      <div className="section-container relative">
        <div className="grid items-center gap-12 lg:grid-cols-[0.92fr_1.08fr] lg:gap-16">
          <div>
            <SectionHeading
              eyebrow="System design"
              title={
                <span id="system-heading">
                  Every quote starts with the ground.
                </span>
              }
              description="No shelf packages and no guessed numbers. We test the yield, log the strata and size every component to your water — then put the scope in writing."
            />

            <div className="mt-5 flex flex-wrap gap-2">
              <span className="badge badge-primary font-mono text-[0.6rem] uppercase tracking-[0.14em]">
                SITE: JHB-001
              </span>
              <span className="badge badge-primary font-mono text-[0.6rem] uppercase tracking-[0.14em]">
                CASING: 165mm PVC
              </span>
            </div>

            <div className="mt-8 border-t border-border pt-6">
              <p className="font-mono text-[0.62rem] uppercase tracking-[0.2em] text-muted-foreground">
                The survey establishes
              </p>
              <ul className="mt-4 space-y-3">
                {surveyItems.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-foreground/80">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
              <button
                type="button"
                onClick={() => go("quote")}
                className="btn-primary h-12 gap-2 whitespace-nowrap px-6 text-[0.95rem]"
              >
                Request a site assessment
                <ArrowRight className="h-4 w-4" />
              </button>
              <a
                href="tel:+27697823969"
                className="btn-outline h-12 gap-2 whitespace-nowrap px-6 text-[0.95rem]"
              >
                <Phone className="h-4 w-4" />
                069 782 3969
              </a>
            </div>
          </div>

          <SiteDiorama />
        </div>

        <ul className="mt-14 grid gap-x-8 gap-y-6 border-t border-border pt-8 sm:grid-cols-2 lg:grid-cols-5">
          {systemParts.map((part) => (
            <li key={part.number} className="flex gap-3">
              <span className="mt-0.5 font-mono text-[0.62rem] tracking-[0.08em] text-secondary">
                {part.number}
              </span>
              <div>
                <div className="text-sm font-medium text-foreground">{part.title}</div>
                <div className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  {part.detail}
                </div>
              </div>
            </li>
          ))}
        </ul>

        <p className="mt-8 font-mono text-[0.6rem] uppercase tracking-[0.14em] text-muted-foreground">
          Illustrative system · final specification follows the survey
        </p>
      </div>
    </section>
  );
}
