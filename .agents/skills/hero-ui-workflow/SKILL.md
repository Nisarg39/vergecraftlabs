---
name: hero-ui-workflow
description: >-
  Orchestrates a token-efficient, two-stage multi-agent creative and engineering
  team to plan an artistic, poster-grade Hero design & visual preview first, get
  user approval, and only then plan engineering (combining bespoke visual assets
  with clean modular vanilla JS UI), build, and award-audit the Vergecraft Labs
  Hero Section inside `design ideas/hero-prototypes/`, tracking all ideas and
  rejections in `design ideas/ideas-ledger.json`.
---

# Vergecraft Labs — Award-Level Hero UI Agentic Workflow

This skill uses a **Poster-First, Token-Saving Two-Stage Gate**:
- **Stage A (Art Direction & Poster Preview ONLY):** Think like an **editorial/art-direction studio designing an iconic exhibition poster**—NOT a SaaS wireframe of pill badges, input boxes, and generic rectangular buttons. Produce a bespoke, artistic Hero preview image (`spec/preview.jpg`) → **STOP for User Approval**. Zero engineering, motion-spec, or CDN planning tokens are spent until you approve the preview.
- **Stage B (Hybrid Asset + Code Engineering & Build — ONLY After Approval):** Analyze the approved poster preview and decide **how to nail that exact visual in real web code**—combining **bespoke visual assets** (generated artwork, textures, 3D/sculptural renders, custom SVGs in `assets/` for anything code alone cannot achieve) with **crisp coded interactive UI** (live typography, nav, async CTAs, subtle pointer/GSAP/WebGL motion).

Supporting blueprints:
- Specialist Agent Prompts & Handoff Contracts: [references/agents.md](./references/agents.md)
- Senior Developer CDN & Library Catalog: [references/cdn-stack-catalog.md](./references/cdn-stack-catalog.md)
- Award Jury Scoring Rubric & Auto-Fail Gates: [references/award-rubric.md](./references/award-rubric.md)
- Optional Automated `run_workflow` Python Script (requires Python 3.8+): [scripts/run_hero_workflow.py](./scripts/run_hero_workflow.py)

---

## Non-Negotiable Guardrails (Apply to Every Agent)

1. **Poster-Grade Art Direction (Never "Typical Web UI Wireframes"):**
   - **Stage A must NOT think in generic web components** (no default pill badges + standard H1/subtitle + two side-by-side rounded buttons + search/input bar templates).
   - Compose the Hero like a **museum-grade digital poster / Awwwards Site of the Day cover**: intentional asymmetrical or monumental typography, bespoke focal artwork/sculpture/light/material, custom framing, and organic integration of the studio nav, live slot note, and async CTAs into the art direction.
   - Keep it **uncluttered and Hero-only** (no lower PRD sections, no multi-column dashboards, no dense forms).
2. **Design & Preview Before Engineering (Token-Saving Gate):**
   - **Stage A** runs ONLY `creative_director`, `design_systems_architect`, `copy_ux_strategist`, and `image-generator`.
   - **Never** run `motion_interaction_designer`, `senior_frontend_architect`, or `senior_frontend_developer` until the user explicitly approves `spec/preview.jpg`.
3. **Hybrid Asset + Code Web Synthesis (Stage B):**
   - Once the poster preview is approved, `senior_frontend_architect` and `senior_frontend_developer` determine **which visual elements should be bespoke image/SVG/shader assets** (generated/extracted into `assets/` when CSS/Canvas alone would look flat or fake) and **which elements should be live, accessible coded HTML/CSS/JS** layered seamlessly over them.
4. **Zero Duplicate Ideas & Full Status Tracking (`design ideas/ideas-ledger.json`):**
   - Always read `design ideas/ideas-ledger.json` before pitching a new concept.
   - Never duplicate any existing idea (including `rejected_at_preview` or `rejected_after_build`), and actively apply lessons from `outcome_notes`.
   - When evolving an existing idea, set `"based_on": "<parent-slug>"` and load its `spec/` + `outcome_notes`.
   - Immediately log rejections in `ideas-ledger.json` (`rejected_at_preview` or `rejected_after_build`, plus `prototypes.json` if built).
5. **Fresh Design System Per Concept:**
   - Never reuse `_starter` tokens or copy an earlier prototype's palette/typography/layout.
6. **Vergecraft Labs PRD Brand Rules (`PRD_Vergecraft_Labs.md`):**
   - Faceless studio voice ("Vergecraft Labs", "we", "our studio"), zero fake testimonials/logos, zero exclamation marks, zero hype buzzwords, async-first CTAs only (no calendar/call booking links).
7. **Clean Multi-File Vanilla JS Architecture (Stage B):**
   - Split cleanly across `index.html`, `css/reset.css`, `css/tokens.css`, `css/layout.css`, `css/components.css`, `css/motion.css`, `js/config.js`, `js/main.js`, `js/motion.js`, `js/interactions.js`, and `assets/`.

---

## Team Roster

### Stage A — Art Direction & Poster Preview (Runs First, Low Token Cost)
| Phase | Agent | Core Deliverable |
| :--- | :--- | :--- |
| 1 | `creative_director` | `spec/01-creative-brief.json` — Poster-grade aesthetic thesis, focal artwork/sculpture concept, composition, anti-wireframe bans |
| 2 (Parallel) | `design_systems_architect` | `spec/02-design-system.json` — Bespoke palette/contrast, expressive typography, poster-level spatial framing, material/lighting tokens |
| 2 (Parallel) | `copy_ux_strategist` | `spec/03-copy-ux.json` — Ultra-lean Hero copy (nav, live slot note, headline, concise subtitle, async CTAs) + PRD voice audit |
| 3 | `image-generator` | `spec/preview.jpg` — Full artistic 16:9 Hero poster design preview → **STOP & ask user for approval** |

### Stage B — Hybrid Engineering, Build & QA (Runs ONLY After User Approves Preview)
| Phase | Agent | Core Deliverable |
| :--- | :--- | :--- |
| 4 (Parallel) | `motion_interaction_designer` | `spec/04-motion-spec.json` — ≤1.2s entrance choreography, atmospheric/parallax motion, subtle interactive CTAs, reduced-motion spec |
| 4 (Parallel) | `senior_frontend_architect` | `spec/05-tech-architecture.json` — **Asset-vs-Code split plan** (which bespoke images/SVGs live in `assets/` vs coded DOM/Canvas/WebGL), pinned CDNs, modular file tree |
| 5 | `senior_frontend_developer` | Generates/places required `assets/*` (via `image-generator` for any isolated focal artwork/textures) + builds modular HTML/CSS/ESM-JS in `design ideas/hero-prototypes/<slug>/` + `prototypes.json` |
| 6 (Parallel) | `verify_hero.mjs` + `browser` + `code_perf_auditor` + `award_jury_critic` | Deterministic checks, live Desktop/Mobile fidelity comparison against `spec/preview.jpg`, 60-point rubric score, and up to 2 polish rounds → `spec/06-qa-report.json` |

---

## Execution Procedure

### Step 0: Ledger Check, Anti-Duplication & Lineage
1. Read `PRD_Vergecraft_Labs.md`, `design ideas/ideas-ledger.json`, and `design ideas/prototypes.json`.
2. Ensure the new concept is genuinely distinct from every entry in `ideas-ledger.json` and addresses any rejection lessons in `outcome_notes`.
3. Assign the next numbered slug: `design ideas/hero-prototypes/<NN>-<concept-slug>/`.

### Stage A: Art Direction & Poster Preview
1. **Phase 1:** Invoke `creative_director` → save `spec/01-creative-brief.json`.
2. **Phase 2 (Parallel):** Invoke `design_systems_architect` (`spec/02-design-system.json`) and `copy_ux_strategist` (`spec/03-copy-ux.json`).
3. **Phase 3 (Preview Gate):** Invoke `image-generator` using the Poster Art Direction prompt formula from `spec/01..03`, save to `spec/preview.jpg`, and upsert `ideas-ledger.json` with `status: "image_pending_approval"`.
4. **STOP and present `spec/preview.jpg` + concise art direction summary to the user.**
   - **If Rejected:** Update `ideas-ledger.json` (`status: "rejected_at_preview"`, `outcome_notes: "<user feedback>"`). Do NOT run Stage B.
   - **If Approved:** Update `ideas-ledger.json` (`status: "approved_for_build"`) and run Stage B.

### Stage B: Hybrid Asset + Code Engineering & Audit (Only on Approval)
1. **Phase 4 (Parallel Engineering Planning):** Invoke `motion_interaction_designer` (`spec/04-motion-spec.json`) and `senior_frontend_architect` (`spec/05-tech-architecture.json`, explicitly defining the **Asset-vs-Code Split** to reproduce `spec/preview.jpg` faithfully on the web).
2. **Phase 5 (Asset Generation + Modular Build):**
   - Update `ideas-ledger.json` (`status: "building"`).
   - If `05-tech-architecture.json` calls for bespoke visual assets (e.g., an isolated 3D object, architectural sculpture, or atmospheric backdrop that code alone cannot replicate), generate them via `image-generator` into `assets/` first.
   - Invoke `senior_frontend_developer` (`EnableWriteTools: true`) to build all modular files combining `assets/*` + live coded UI and register in `prototypes.json`. Keep its `conversationId` alive for polish rounds.
3. **Phase 6 (Verify, Audit & Polish):**
   - Run `node ".agents/skills/hero-ui-workflow/scripts/verify_hero.mjs" <slug>`.
   - Start `node "design ideas/serve.mjs"` if not running, then run `browser` (`1440×900` & `390×844`), `code_perf_auditor`, and `award_jury_critic` (`references/award-rubric.md`, checking fidelity against `spec/preview.jpg`).
   - Loop fixes to `senior_frontend_developer` via `send_message` (up to 2 rounds) until every rubric pillar ≥ `8.5/10` with 0 auto-fail flags.
   - Save `spec/06-qa-report.json`, update `prototypes.json` and `ideas-ledger.json` to `"ready"`, and share `http://localhost:4173/?proto=<slug>`.
   - **If Rejected Post-Build:** Update both `ideas-ledger.json` and `prototypes.json` to `status: "rejected_after_build"` with `outcome_notes`.
