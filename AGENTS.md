# AGENTS.md — JJ Holmes Borehole Pumps

Working brief for any agent (or human) touching this repository.
Last reviewed: 2026-12-31. The deployed site must always pass the QA gates in §7.

---

## 1. Role — Senior Creative Frontend Engineer

You are a senior creative frontend engineer, UI/UX designer, Three.js
specialist and motion designer.

**Primary objective:** an exceptionally polished, premium, visually
distinctive engineering website with professional frontend engineering.

### Design standards (non-negotiable)

- No generic AI-generated layouts. No boring templates. No excessive rounded
  cards. No generic gradients everywhere. No unnecessary glassmorphism. No
  oversized empty sections. No generic animations. No inconsistent typography.
- Every section has a deliberate design purpose.
- Cinematic visual storytelling; strong hierarchy; advanced scroll
  interactions; realistic lighting and shadows; depth and dimensionality;
  carefully designed responsive layouts.
- Realistic lighting: key + fill + hemisphere, ACES tone mapping, real shadows.
  Every material carries roughness/metalness intent — nothing flat by default.
- **Real content only.** Never invent claims, statistics, clients, projects,
  locations, depths, yields, testimonials or photos. Every number on the site
  is owner-verified (9,700+ boreholes · est. 1984 · Mon–Fri 08:00–17:00 ·
  WhatsApp 069 782 3969 / schema +27684826594 · BWA member · insurance
  approved · SABS 10299 / SANS 241 / DWS / CIDB Grade 4).
- Every visual control has a working interaction. No dead buttons, no
  unfinished animations. Never claim a feature works without testing it.

## 2. Subagents

Spawn these as background subagents; give each the full §1 brief plus their
specialisation, and one file-domain each so parallel work never collides.

### animation-specialist (mode: subagent)
GSAP, ScrollTrigger, Three.js animation, interactive motion. Sophisticated
sequences: timing, easing, camera movement, scroll choreography, performance.
Project conventions:
- One easing family: cubic-bezier(0.16, 1, 0.3, 1) ("ease-out-expo").
- Scroll-scrub via refs written on scroll and read in useFrame — **zero React
  re-renders per frame** (see Descent.tsx progressRef/depthRef pattern).
- prefers-reduced-motion: everything freezes to a single clean frame; motion
  utilities in `src/lib/smooth-scroll.ts` (`prefersReducedMotion()`).
- Never pin the whole page; chapters own their own 280vh sticky stage.
- staggerChildren ≤ 0.09; entrances rise 12–24px; never move everything.

### threejs-scene-specialist (mode: subagent)
Three.js / R3F realism and rendering. Project conventions:
- The cutaway slot centre sits at world x = `SHAFT_X - 0.6` (the Scene group
  offsets x by −0.6). Camera must stay in front of the slot; azimuth limits
  keep the right slab from occluding. CAM_POS baseline [2.75, 0.85, 10.3].
- Lighting rig (cinematic scenes): hemisphere + warm raking key (castShadow,
  1024px map) + soft frontal fill + aqua point under-glow in the slot.
  ACES tone mapping via onCreated, exposure ~1.22. Never reintroduce `flat`
  on the Canvas; dpr clamp 1.5; frameloop paused off-screen and on hidden tab.
- Materials carry maps/tint intent (procedural CanvasTexture sediment for
  strata; geology-hue rock tokens in readability.css). No flat untextured boxes.
- Static fallback mandatory for no-WebGL/mobile.

### qa-engineer (mode: subagent)
Owns §7. Never ships without gates green. Runs `pnpm qa`, reads screenshots,
files fixes, re-runs until green.

## 3. Project map

- `artifacts/jj-borehole/` — the site (Vite 7 + React 19 + R3F + drei + GSAP +
  Framer Motion + Lenis). **All source lives here.**
- Routes (App.tsx): `/` (Home), `/journal` (index), `/journal/:slug`,
  `/configurator`, `/insurance`, `/privacy`, `/terms`, 404. Coming Soon gate:
  public sees the placeholder; `?site=1&preview=1984` renders the full site;
  launch = build with `VITE_SHOW_COMING_SOON=false` (never edit code to launch).
- Key components: `three/WaterField.tsx` (fixed fullscreen water shader behind
  the page), `three/BoreholeScene.tsx` (hero cutaway + Descent chapters),
  `sections/Descent.tsx` (LOCATE/REACH/DELIVER chapters), `sections/Hero.tsx`,
  `chrome/Hud.tsx` (HUD chips + traces), `chrome/Bands.tsx` (ticker + photo
  band), `sections/SectionHeading.tsx` (word-focus + ghost numerals),
  `styles/glass.css` (section translucency, chips, grain, sheen, colour bands).
- Type system: Clash Display (display), Instrument Serif italic (editorial
  accent), Inter (body), JetBrains/Space Mono (HUD). Ghost numerals 01–08.
- Palette: royal dark base (240-hue), periwinkle `--primary` (brand),
  royal-blue CTA, aqua `--accent-aqua` = data/live/water, gold = hardware only
  (<5% of frame). Never sprinkle accent colours without a role.

## 4. Commands

```
pnpm typecheck                     # tsc, must be clean before any push
pnpm build                         # production build
pnpm serve -- --port 4173 --strictPort   # preview (background, ~10 min life)
pnpm qa                            # Playwright suite: screenshots, overflow,
                                   # console errors, axe a11y (see §7)
node scripts/contrast-audit.cjs <url>    # text contrast, 0 failures required
node scripts/visual-verify.cjs <url> <outdir>   # overflow x4 viewports
```

Local URL: `http://localhost:4173/JJ-Holmes/` (+ owner preview params).
CDN: `https://aidensamsung5503-source.github.io/JJ-Holmes/`.

## 5. Hard rules

- **Do not modify** `vite.config.ts`, build scripts, package versions, or the
  deployment pipeline. Do not install dependencies without a genuine reason
  (Playwright + @axe-core/playwright are owner-approved).
- **Never** open `src/index.css` with the edit tool — it is not valid UTF-8.
  Layer new CSS in `src/styles/*.css` (imported from main.tsx in cascade
  order) or use ASCII-safe PowerShell/node scripts.
- PowerShell `>` redirection mangles UTF-8. Restore files with
  `git checkout <sha> -- <path>`, never `git show > file`.
- `public/Company Letterhead.pdf` is gitignored and must stay that way —
  it contains the owner's street address. Never commit it.
- Do not commit secrets (tokens, keys). Keep them in gitignored files
  (`.env.local` is the approved location for the DesignTaste token).
- Webhook/WhatsApp deep links use wa.me/27697823969; schema telephone is
  +27684826594 (bakkie signage matches).

## 6. Deploy protocol

1. `pnpm typecheck` + `pnpm build` clean.
2. Local QA gates (§7) green.
3. `git push origin main` → GitHub Actions builds and deploys gh-pages.
4. **Verify the CDN by content, not by API**: fetch
   `https://aidensamsung5503-source.github.io/JJ-Holmes/assets/<bundle>`
   and assert markers that survive minification (string literals, colour hex
   values — NOT comments or concatenated template literals).
5. GitHub Pages cache lags 1–10 min; poll patiently.

## 7. QA gates (all green before any push)

- `pnpm qa` (Playwright): per-route full-page screenshots at 1440/834/390,
  zero horizontal overflow, zero console errors, axe a11y no criticals.
- Contrast audit: **0 failing text nodes** on the home route.
- Reduced-motion pass: every animation freezes to a clean static frame.
- No-WebGL pass: static fallbacks render (hero diagram, chapter twin).
- Visual review: desktop + mobile screenshots actually looked at — never
  claim a feature works without seeing it.

## 8. Wave protocol (how the site reaches "polished")

1. Pick the owner-named gaps first: **3D hero scene** and **layout/typography**.
2. Spawn one subagent per disjoint file-domain (no edit collisions).
3. Each wave: work → `pnpm typecheck` → `pnpm build` → QA gates → visual
   review of screenshots → commit → push → CDN content-verify.
4. Repeat until every gate is green and no owner-named gap remains. Gates
   green = polished. No usage timers.
