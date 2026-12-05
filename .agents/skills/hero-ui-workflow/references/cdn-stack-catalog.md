# Senior Frontend Developer — CDN & Vanilla JS Stack Catalog

Authoritative library, CDN, typography, and modular architecture reference for building **award-caliber Vanilla HTML/CSS/ES-Module JS Hero Prototypes** with zero build step.

---

## 1. Core Principles (Strict Rules)

1. **Zero Build Step, Full Modularity:** Every prototype runs directly in modern browsers over local HTTP (`node "design ideas/serve.mjs"`) using native ES Modules (`<script type="module" src="./js/main.js">`) and native CSS `@layer` stylesheets.
2. **No Single-File Monoliths:** Never dump CSS or JS into `index.html`. Always split into dedicated, single-responsibility files:
   ```text
   <nn-concept-slug>/
   ├── index.html          # Semantic HTML shell + pinned CDN tags + module entrypoint
   ├── css/
   │   ├── reset.css       # @layer reset
   │   ├── tokens.css      # @layer tokens (all CSS variables)
   │   ├── layout.css      # @layer layout (100svh viewport framing, editorial grid)
   │   ├── components.css  # @layer components (nav, slot badge, CTAs, hero centerpiece)
   │   └── motion.css      # @layer motion (keyframes, transitions, reduced-motion)
   ├── js/
   │   ├── config.js       # Data, copy constants, animation timings
   │   ├── motion.js       # Entrance timeline & reduced-motion handling
   │   ├── interactions.js # Hero centerpiece state & micro-interactions
   │   ├── main.js         # Clean module bootstrapper & teardown
   │   └── <optional>.js   # Dedicated canvas/WebGL/blueprint/magnetic module (>150 LOC)
   ├── assets/             # Bespoke local SVGs, noise textures, shaders
   └── spec/               # Agent handoff JSON records (01..06)
   ```
3. **Pin Every CDN Version:** Always pin exact versions (`@3.12.7`, never `@latest`) on reliable CDNs (`cdn.jsdelivr.net`, `unpkg.com`, `esm.sh`, `fonts.googleapis.com`, `api.fontshare.com`).
4. **Performance Budget:**
   - Standard Editorial / Motion Hero: **≤ 120 KB gzipped** total third-party JS.
   - Creative WebGL / Shader Hero: **≤ 220 KB gzipped** total third-party JS (prefer native WebGL2 / Canvas 2D or OGL ~30KB over full Three.js unless 3D geometry is genuinely central).
   - Never add a library unless the creative & motion spec actively uses it.
5. **Never Trap Content Invisible:** Static CSS must NEVER permanently set `opacity: 0` on hero headlines/CTAs. Apply reveal-hide classes only once JS confirms animation readiness (e.g., `html.js-motion-ready`), and always pair with a fallback timer (`~1400ms`) so even if a CDN script fails or is blocked, the hero renders 100% visible and usable.

---

## 2. Curated Pinned CDN Library Playbook

### A. Motion & Choreography

| Library | Best Use Case | Pinned CDN / ESM Import | Approx Gzip |
| :--- | :--- | :--- | :--- |
| **GSAP 3.12.7 (Core)** | Industry-standard timeline choreography, staggers, crisp `power4.out` / `expo.out` reveals, subtle magnetic physics | `<script defer src="https://cdn.jsdelivr.net/npm/gsap@3.12.7/dist/gsap.min.js"></script>` or ESM: `https://esm.sh/gsap@3.12.7` | ~24 KB |
| **GSAP CustomEase** | Custom studio bezier curves (e.g., custom editorial whip/settle) | `https://cdn.jsdelivr.net/npm/gsap@3.12.7/dist/CustomEase.min.js` | ~3 KB |
| **SplitType 0.3.4** | Free, crisp line/word/character splitting for editorial masked headline reveals (works seamlessly with GSAP) | `<script defer src="https://cdn.jsdelivr.net/npm/split-type@0.3.4/umd/index.min.js"></script>` or ESM: `https://esm.sh/split-type@0.3.4` | ~5 KB |
| **Motion 11.15.0** | Ultra-lightweight Web Animations API + spring physics (`animate`, `stagger`, `spring`) as an ESM-native GSAP alternative | `https://esm.sh/motion@11.15.0` | ~18 KB |
| **Anime.js 3.2.2** | Precision SVG path drawing (`strokeDashoffset`), staggered architectural grid lines, technical telemetry morphs | `https://cdn.jsdelivr.net/npm/animejs@3.2.2/lib/anime.es.js` | ~7 KB |

> **Hero-Only Note on Smooth Scroll:** Do **not** load Lenis or ScrollTrigger for a locked `100svh` Hero-only prototype unless the hero specifically features an in-frame scroll/wheel transition. Keep payload razor-lean.

### B. Creative Coding, Shaders & Tactile Depth (Use Selectively)

| Library | Best Use Case | Pinned CDN / ESM Import | Approx Gzip |
| :--- | :--- | :--- | :--- |
| **Native HTML5 Canvas 2D** | Precision dot matrices, blueprint grids, kinetic architectural lines, subtle pointer-reactive light fields | Built-in browser API (Zero CDN!) | 0 KB |
| **Native WebGL2 + GLSL** | Custom atmospheric grain, subtle silk/ink fluid fields, optical refraction lenses | Built-in browser API (Zero CDN!) | 0 KB |
| **OGL 1.0.11** | Award-agency favorite minimal WebGL library (shaders, subtle plane distortion, ambient gradients) at a fraction of Three.js weight | `https://esm.sh/ogl@1.0.11` | ~30 KB |
| **Three.js 0.170.0** | True 3D architectural geometry / sculptural hero objects (use via `<script type="importmap">` pointing to `esm.sh` or `cdn.jsdelivr.net`) | `https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js` | ~165 KB |
| **simplex-noise 4.0.3** | Organic low-frequency noise for architectural topology lines or subtle atmospheric paper/canvas motion | `https://esm.sh/simplex-noise@4.0.3` | ~2 KB |

> **GPU & Frame Rate Hygiene:** Clamp `devicePixelRatio` to `Math.min(window.devicePixelRatio, 2)` on all `<canvas>` / WebGL renderers. Pause the `requestAnimationFrame` loop when `document.hidden === true` OR when `prefers-reduced-motion: reduce` is active (render one crisp static frame instead).

### C. Icons & Micro-Graphics

| Library | Best Use Case | Pinned CDN / ESM Import | Approx Gzip |
| :--- | :--- | :--- | :--- |
| **Hand-Crafted Inline SVG** | **Preferred** when the Hero needs fewer than 8 crisp icons (arrows, studio monogram, status marks, small UI glyphs). Zero network latency, instant stroke control. | Inline `<svg>` or local `./assets/*.svg` | ~0–2 KB |
| **Lucide 0.468.0** | Clean technical 1.5px stroke UI icons inside interactive hero consoles/blueprints | `https://cdn.jsdelivr.net/npm/lucide@0.468.0/dist/umd/lucide.min.js` or `https://esm.sh/lucide@0.468.0` | ~12–20 KB |
| **Phosphor Icons (Web) 2.1.1** | High-craft editorial thin/light/regular icon weights | `https://cdn.jsdelivr.net/npm/@phosphor-icons/web@2.1.1/src/regular/style.css` | varies |

### D. Award-Caliber Typography Pairings (Google Fonts & Fontshare)

Choose ONE intentional pairing aligned with the Creative Brief (always include `preconnect` + `display=swap`):

1. **Editorial Prestige (Warm Light or Deep Ink):**
   - Display: `Instrument Serif` (400 regular + italic)
   - Sans: `Plus Jakarta Sans` or `Inter` (400, 500, 600)
   - Mono: `JetBrains Mono` (400, 500)
   - URL: `https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap`
2. **Swiss Architectural Studio:**
   - Display & Sans: `Satoshi` (Fontshare) or `Space Grotesk` + `Inter`
   - Mono: `IBM Plex Mono` (400, 500)
   - Fontshare URL: `https://api.fontshare.com/v2/css?f[]=satoshi@400,500,700&display=swap`
   - Google Mono URL: `https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&display=swap`
3. **Modern Literary Product Lab:**
   - Display: `Newsreader` (optical size, 300–500 + italic)
   - Sans: `General Sans` (Fontshare) or `DM Sans`
   - Mono: `Geist Mono` or `JetBrains Mono`
   - Google URL: `https://fonts.googleapis.com/css2?family=Newsreader:ital,opsz,wght@0,6..72,300..500;1,6..72,300..500&family=DM+Sans:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap`
4. **Sharp Technical / Precision Observatory:**
   - Display: `Syne` (600, 700) or `Cabinet Grotesk` (Fontshare) or `Bricolage Grotesque`
   - Sans: `Inter` or `Manrope`
   - Mono: `Space Mono` or `IBM Plex Mono`
   - Fontshare URL: `https://api.fontshare.com/v2/css?f[]=cabinet-grotesk@500,700,800&f[]=general-sans@400,500,600&display=swap`
5. **High-Contrast Couture Editorial:**
   - Display: `Cormorant Garamond` (400, 500, 600 + italic) or `Fraunces` (soft optical axis)
   - Sans: `Plus Jakarta Sans` (400, 500, 600)
   - Mono: `IBM Plex Mono` (400, 500)

---

## 3. Recommended `<script type="importmap">` Pattern (Clean ESM)

When using ESM libraries like GSAP, SplitType, OGL, or Three.js cleanly across modular JS files without global namespace clutter, declare an import map in `index.html` right before `<script type="module" src="./js/main.js">`:

```html
<script type="importmap">
  {
    "imports": {
      "gsap": "https://esm.sh/gsap@3.12.7",
      "split-type": "https://esm.sh/split-type@0.3.4"
    }
  }
</script>
<script type="module" src="./js/main.js"></script>
```

Then inside `js/motion.js`, safely guard imports or wrap initialization in `try / catch` so an offline environment falls back gracefully to clean CSS reveals.

---

## 4. Clean CSS Engineering Checklist

- Declare explicit layer order at the top of `css/reset.css`:
  `@layer reset, tokens, layout, components, motion;`
- Use `100svh` (small viewport height) rather than raw `100vh` so mobile browser chrome never clips hero CTAs.
- Use `clamp()` for fluid editorial headlines and gutters so 1440px, 1280px, 1024px, 768px, and 390px feel bespoke without fragile breakpoint jumps.
- Use `font-variant-numeric: tabular-nums` on sprint durations, slot counters, and blueprint telemetry so numbers never jitter.
- Add subtle tactile texture (e.g., an inline SVG `<feTurbulence>` noise overlay at `opacity: 0.025–0.04` with `pointer-events: none`) only when it elevates the chosen material palette.
