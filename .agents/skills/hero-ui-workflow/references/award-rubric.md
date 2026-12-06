# Award-Level Hero UI Scoring Rubric (60-Point Gate)

Used by **Agent 7 (Award Jury Critic)** and **Agent 8 (Senior Code & Performance Auditor)** in Phase 5 to evaluate every Vergecraft Labs Hero UI prototype before marking it `"ready"`.

**PASS THRESHOLD:**
- **0 Auto-Fail Disqualifiers**
- **Every single pillar ≥ 8.5 / 10** (minimum total **51.0 / 60**)
- **0 runtime/console errors** and **0 horizontal overflow** at Desktop (`1440×900`) and Mobile (`390×844`)

---

## Hard Auto-Fail Disqualifiers (Immediate Rejection)

If ANY single item below is true, the prototype automatically FAILS regardless of visual polish and returns to the Senior Frontend Developer for fixes:

1. **Scope Breach / Hero Clutter (Not a Clean Hero):** Contains lower landing-page sections from the PRD OR crams full multi-column feature lists, 5-day sprint tables, multi-field forms, or dense dashboards inside the Hero instead of keeping it spacious and directly usable as a landing-page Hero.
2. **PRD Brand Violation:**
   - Uses solo-founder language ("I", "my", personal name, founder photo, "About Me").
   - Contains fake social proof (invented testimonials, fake client names, stock avatars, or "Trusted by" company logo bars).
   - Contains a "Book a Call", "Schedule a Demo", or open calendar link.
   - Contains exclamation marks (`!`) or hype buzzwords ("revolutionary", "supercharge", "game-changing", "10x").
3. **Single-File Monolith:** Inline CSS (> 25 lines) or inline application JS dumped directly into `index.html` instead of clean modular files under `css/` and `js/`.
4. **Broken Rendering or Hidden Hero Trap:** Headline, CTA, or hero centerpiece stays invisible (`opacity: 0`), overlaps unreadably, clips off-screen on `1440×900` or `390×844`, or produces horizontal scrollbars.
5. **Generic AI Slop or "Typical Web Wireframe" Aesthetic:** Default purple/indigo-to-cyan glowing SaaS gradient background, floating blurred neon orbs, or cookie-cutter SaaS wireframe layout (generic pill badge + stacked text + two rounded buttons + input box with zero poster-grade art direction or bespoke visual craft).
6. **Console / Asset Errors:** Any uncaught JS exception, broken CDN 404, or invalid JSON in `design ideas/prototypes.json`.

---

## The 6 Scoring Pillars (10 Points Each)

### Pillar 1 — Editorial Craft & Typography (0–10)
- **9–10 (Award Caliber):** Unmistakable typographic hierarchy; intentional font pairing; razor-sharp negative display tracking and tight display line-height (`0.92–1.05`); purposeful optical line breaks (`ch` width control); refined hairline borders, surface layering, and WCAG AA+ contrast.
- **7–8 (Good, Not Award-Winning):** Clean readable fonts, but headline sizing, spacing, or tracking feels safe/standard rather than editorial.
- **< 7 (Reject):** Generic default typography, loose display leading, poor contrast, or messy alignment.

### Pillar 2 — Originality, Poster Art Direction & Anti-Slop (0–10)
- **9–10 (Award Caliber):** Looks like an intentional, museum-grade exhibition poster or Awwwards Site of the Day cover—never a generic SaaS wireframe. Features a genuinely fresh color palette, typography pairing, **unique spatial layout architecture**, bespoke focal artwork/material, and UI design system clearly distinct from `_starter` and every other entry in `design ideas/ideas-ledger.json`.
- **7–8 (Good, Not Award-Winning):** Polished modern web hero, but feels like a standard web-component layout or repeats the same layout structure (e.g., another Left-Copy / Right-Visual split) from an earlier ledger entry.
- **< 7 (Reject):** Generic SaaS wireframe, cliché AI-landing-page tropes, or recycled palette/layout/design system.

### Pillar 3 — Above-the-Fold Composition & Spatial Rhythm (0–10)
- **9–10 (Award Caliber):** Effortless visual balance within `100svh` at `1440×900` and `1280×800`; generous intentional whitespace; clear focal entry point (Slot scarcity → Headline → Subheadline → Async CTA → Hero Centerpiece); graceful, crisp vertical rhythm on `390×844` mobile with zero crowding.
- **7–8 (Good, Not Award-Winning):** Fits above the fold, but feels slightly cramped, unbalanced, or leaves awkward empty voids.
- **< 7 (Reject):** Key CTA or hero centerpiece pushed below the fold on desktop, cramped elements, or broken mobile stacking.

### Pillar 4 — Motion & Tactile Interactivity (0–10)
- **9–10 (Award Caliber):** Entrance choreography feels buttery, confident, and complete within ≤ 1.2s; custom exponential easing; tactile micro-interactions on buttons/links; and a genuinely functional or tactile Hero centerpiece that demonstrates Vergecraft Labs' *"raw idea → shipped product"* craft within 10 seconds. Smooth 60fps GPU-composited motion with clean `prefers-reduced-motion` support.
- **7–8 (Good, Not Award-Winning):** Basic fade-in transitions work, but Hero centerpiece is mostly static or lacks tactile craft.
- **< 7 (Reject):** Janky/sluggish animations (> 1.5s wait), distracting over-animation, non-functional placeholder controls, or ignored `prefers-reduced-motion`.

### Pillar 5 — Vergecraft Labs PRD & Hero-Only Compliance (0–10)
- **9–10 (Award Caliber):** Voice feels 100% like an understated, high-craft product lab. Live monthly free MVP slot indicator feels authentic and editorial. Async-first CTAs (AI Architect / Submit Idea) feel authoritative and selective. Strictly Hero-Section-ONLY.
- **7–8 (Good, Not Award-Winning):** Compliant with rules, but copy is slightly wordy or generic instead of sharp and outcome-led.
- **< 7 (Reject):** Violates tone, positioning, async-first flow, or scope lock.

### Pillar 6 — Code Modularity & Engineering Hygiene (0–10)
- **9–10 (Award Caliber):** Spotless separation across `index.html`, layered `css/*`, focused ES-module `js/*`, and `assets/*`; pinned minimal CDNs within performance budget; resilient progressive fallback if CDNs fail; semantic landmarks & keyboard focus states; clean `AbortController` / RAF lifecycle management; properly registered in `design ideas/prototypes.json`.
- **7–8 (Good, Not Award-Winning):** Modular files exist, but some functions are overly coupled, missing cleanup hooks, or missing ARIA/focus polish.
- **< 7 (Reject):** Bloated unpinned CDNs, monolithic files, global variable leaks, accessibility gaps, or console errors.

---

## Required Jury Output Format

When reporting a review, always include:
1. Numeric scores for all 6 pillars + total out of 60.
2. Explicit list of any Auto-Fail Disqualifiers (`[]` if none).
3. Concrete, file-specific, pixel/code-level actionable fixes (never vague critiques).
4. Final verdict: `PASS` or `REVISE`.
