---
name: hero-ui-workflow
description: >-
  Orchestrates a token-efficient, two-stage multi-agent creative and engineering
  team: Stage A selects a fresh graphic/poster design style and downloads the best
  matching web reference image for immediate user approval; only after approval
  does Stage B run full non-generic UI planning, Asset-vs-Code split, modular
  vanilla JS build, and award-rubric QA inside `design ideas/hero-prototypes/`,
  tracking all ideas and rejections in `design ideas/ideas-ledger.json`.
---

# Vergecraft Labs — Award-Level Hero UI Agentic Workflow

This skill uses a **Web UI Reference-First, Maximum-Token-Saving Two-Stage Gate**:
- **Stage A (Unique Web UI Reference Discovery ONLY — Zero Planning Tokens):**
  1. Check `design ideas/ideas-ledger.json` to ensure the visual direction is not a duplicate of any built, pending, or rejected idea.
  2. Search the internet (design galleries, Awwwards/Godly/Behance/Dribbble/editorial hero showcases via `search_web` or `browser`) for a **unique, real UI / editorial hero graphic** that clearly shows **typography, layout composition, and visual UI elements** (never abstract object/building photos without layout or text).
  3. Download the image to `design ideas/hero-prototypes/<NN>-<concept-slug>/spec/reference-preview.<ext>`, visually verify it with `read_file` to confirm it clearly communicates a UI layout + typography + graphic style, and log it in `ideas-ledger.json` (`status: "image_pending_approval"`).
  4. **STOPS for User Approval.** Zero `creative_director`, Design System, Copy, Motion, Tech Architecture, or Code tokens are spent until you approve the reference image.
- **Stage B (Full Award-Grade UI Planning, Asset-vs-Code Split, Build & QA — ONLY After Approval):**
  1. `creative_director` analyzes the approved `spec/reference-preview.<ext>` and translates its aesthetic, layout tension, and 3-plane Z-depth into a Vergecraft Labs Hero brief (`spec/01-creative-brief.json`).
  2. Runs `design_systems_architect`, `copy_ux_strategist`, and `motion_interaction_designer` under strict **anti-generic-web / poster-grade 3-plane Z-depth** rules.
  3. `senior_frontend_architect` decides the **Asset-vs-Code Split** (which visual elements are coded in HTML/CSS/Canvas/WebGL vs. which require image cutouts, textures, or bespoke graphic assets in `assets/`), pinned CDNs, and modular file tree.
  4. `senior_frontend_developer` builds the modular vanilla JS Hero prototype + `assets/*` and registers it in `prototypes.json`.
  5. `verify_hero.mjs` + `browser` + `code_perf_auditor` + `award_jury_critic` run the 60-point award audit and up to 2 polish rounds.

Supporting blueprints:
- Specialist Agent Prompts & Handoff Contracts: [references/agents.md](./references/agents.md)
- Senior Developer CDN & Library Catalog: [references/cdn-stack-catalog.md](./references/cdn-stack-catalog.md)
- Award Jury Scoring Rubric & Auto-Fail Gates: [references/award-rubric.md](./references/award-rubric.md)
- Automated Pre-Jury Verification Script: [scripts/verify_hero.mjs](./scripts/verify_hero.mjs)
- Optional Automated `run_workflow` Python Script (requires Python 3.8+): [scripts/run_hero_workflow.py](./scripts/run_hero_workflow.py)

---

## Non-Negotiable Guardrails (Apply to Every Agent)

1. **Web UI Reference Image First (Stage A):**
   - **Never** run `creative_director`, `design_systems_architect`, `copy_ux_strategist`, `motion_interaction_designer`, `senior_frontend_architect`, or `senior_frontend_developer` before the user approves the downloaded UI reference image (`spec/reference-preview.<ext>`).
   - The downloaded reference image **must** show an actual UI/hero/editorial graphic with visible **typography, layout composition, and visual elements**—never abstract photos of buildings, spheres, or unrelated objects.
2. **Poster-Grade, Non-Generic UI Rules (Stage B Planning & Build):**
   - **No generic web layouts or SaaS wireframes:** Avoid default top horizontal navbars + pill badges + stacked H1/subtitle + rectangular CTA buttons + input boxes.
   - **3-Plane Z-Depth & Unique Layout:** Every approved concept gets a unique spatial composition (`layout_archetype`) with real foreground/midground/background depth, lighting, and materiality.
   - **Asset-vs-Code Split:** Explicitly decide what is best achieved with code (live typography, motion, WebGL/Canvas, hairline geometry, minimal perimeter async triggers) vs. bespoke image cutouts, 3D/sculptural renders, or textures in `assets/`.
   - **Hero Section ONLY:** No lower PRD sections, no multi-column dashboards, no dense forms.
3. **Zero Duplicate Ideas & Full Status Tracking (`design ideas/ideas-ledger.json`):**
   - Always read `design ideas/ideas-ledger.json` before pitching a new concept.
   - Never duplicate any existing style, palette, focal object, or spatial layout (including `rejected_at_preview` or `rejected_after_build` entries).
   - When evolving an existing idea, set `"based_on": "<parent-slug>"` and load its `spec/` + `outcome_notes`.
   - Immediately log rejections in `ideas-ledger.json` (`rejected_at_preview` or `rejected_after_build`, plus `prototypes.json` if built).
4. **Vergecraft Labs PRD Brand Rules (`PRD_Vergecraft_Labs.md`):**
   - Faceless studio voice ("Vergecraft Labs", "we", "our studio"), zero fake testimonials/logos, zero exclamation marks, zero hype buzzwords, async-first CTAs only (no calendar/call booking links).
5. **Clean Multi-File Vanilla JS Architecture (Stage B):**
   - Split cleanly across `index.html`, `css/reset.css`, `css/tokens.css`, `css/layout.css`, `css/components.css`, `css/motion.css`, `js/config.js`, `js/main.js`, `js/motion.js`, `js/interactions.js`, and `assets/`.

---

## Team Roster

### Stage A — Unique Web UI Reference Discovery (Runs First, Zero Planning Tokens)
| Phase | Agent / Tool | Core Deliverable |
| :--- | :--- | :--- |
| 1 | Web Search / `browser` + `ideas-ledger.json` | Finds a unique UI/hero graphic with visible typography & UI elements (not in ledger) → downloads `spec/reference-preview.<ext>` → **STOP & ask user for approval** |

### Stage B — Award-Grade UI Planning, Asset+Code Build & QA (Runs ONLY After User Approves Reference)
| Phase | Agent | Core Deliverable |
| :--- | :--- | :--- |
| 2 | `creative_director` | `spec/01-creative-brief.json` — Adapts approved `reference-preview` into a Vergecraft Labs 3-plane Z-depth Hero brief |
| 3 (Parallel) | `design_systems_architect`, `copy_ux_strategist`, `motion_interaction_designer` | `spec/02-design-system.json`, `spec/03-copy-ux.json`, `spec/04-motion-spec.json` — Bespoke non-generic poster/hero system, lean PRD copy, ≤1.2s choreography |
| 4 | `senior_frontend_architect` | `spec/05-tech-architecture.json` — **Asset-vs-Code Split** (coded UI vs. image cutouts/graphic assets in `assets/`), pinned CDNs, modular file tree |
| 5 | `senior_frontend_developer` | Creates/generates required `assets/*` (image cutouts, textures, focal art) + modular HTML/CSS/ESM-JS in `design ideas/hero-prototypes/<slug>/` + `prototypes.json` |
| 6 (Parallel) | `verify_hero.mjs` + `browser` + `code_perf_auditor` + `award_jury_critic` | Deterministic checks, Desktop/Mobile inspection, 60-point rubric score, and up to 2 polish rounds → `spec/06-qa-report.json` |

---

## Execution Procedure

### Step 0: Ledger Check & Anti-Duplication
1. Read `PRD_Vergecraft_Labs.md`, `design ideas/ideas-ledger.json`, and `design ideas/prototypes.json`.
2. Assign the next numbered slug: `design ideas/hero-prototypes/<NN>-<concept-slug>/`.

### Stage A: Web UI Reference Discovery Gate
1. **Search & Select:** Search the web (`search_web` or `browser` on design showcases like Awwwards, Godly, Land-book, Dribbble, Behance, or editorial poster galleries) for a **unique hero/UI graphic** that is distinct from all entries in `ideas-ledger.json` and clearly shows **typography, layout structure, and visual UI elements**.
2. **Download & Verify:** Save it to `spec/reference-preview.<ext>` and inspect it with `read_file` to verify it is a genuine UI/graphic layout (not an abstract photo without text/UI context).
3. Upsert `ideas-ledger.json` with `status: "image_pending_approval"` and `preview_image` pointing to `spec/reference-preview.<ext>`.
4. **STOP and present the reference image + concise visual summary to the user.**
   - **If Rejected:** Update `ideas-ledger.json` (`status: "rejected_at_preview"`, `outcome_notes: "<user feedback>"`). Do NOT run Stage B.
   - **If Approved:** Update `ideas-ledger.json` (`status: "approved_for_build"`) and run Stage B.

### Stage B: Full UI Planning, Asset+Code Build & Award Audit (Only on Approval)
1. **Phase 2 (Creative Brief):** Invoke `creative_director` with the approved `spec/reference-preview.<ext>` → save `spec/01-creative-brief.json`.
2. **Phase 3 (Parallel Planning):** Invoke `design_systems_architect` (`spec/02-design-system.json`), `copy_ux_strategist` (`spec/03-copy-ux.json`), and `motion_interaction_designer` (`spec/04-motion-spec.json`).
2. **Phase 4 (Asset-vs-Code Architecture):** Invoke `senior_frontend_architect` (`spec/05-tech-architecture.json`) to decide which elements are coded vs. image cutouts/graphic assets in `assets/*`, plus pinned CDNs and modular file tree.
3. **Phase 5 (Asset Prep + Modular Build):** Update `ideas-ledger.json` (`status: "building"`). Prepare/generate any required `assets/*` (via `image-generator` when available, SVG, or cropped/processed assets), then invoke `senior_frontend_developer` (`EnableWriteTools: true`) to build the prototype and register in `prototypes.json`.
4. **Phase 6 (Verify, Audit & Polish):**
   - Run `node ".agents/skills/hero-ui-workflow/scripts/verify_hero.mjs" <slug>`.
   - Start `node "design ideas/serve.mjs"` if not running, then run `browser` (`1440×900` & `390×844`), `code_perf_auditor`, and `award_jury_critic` (`references/award-rubric.md`).
   - Loop fixes to `senior_frontend_developer` via `send_message` (up to 2 rounds) until every rubric pillar ≥ `8.5/10` with 0 auto-fail flags.
   - Save `spec/06-qa-report.json`, update `prototypes.json` and `ideas-ledger.json` to `"ready"`, and share `http://localhost:4173/?proto=<slug>`.
   - **If Rejected Post-Build:** Update both `ideas-ledger.json` and `prototypes.json` to `status: "rejected_after_build"` with `outcome_notes`.
