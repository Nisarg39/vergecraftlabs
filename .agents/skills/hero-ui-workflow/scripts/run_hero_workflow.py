"""
Antigravity `run_workflow` orchestration script for Vergecraft Labs
Award-Level Hero Section UI Prototyping (Two-Stage Token-Saving Flow).

Stage A (`phase_mode="plan_only"`):
  Creative Director -> Save 01-creative-brief.json -> Try image-generator for preview.jpg (else download closest web style-reference image) -> Stop for User Approval.
  (Zero Design System, Copy, Motion, CDN, or Code tokens spent until approved.)

Stage B (`phase_mode="build_approved"`):
  Design System + Copy + Motion -> Senior Frontend Architect (Asset-vs-Code Split) -> Senior Developer Build -> QA & Polish Loop.

Expected `Args` dict:
{
  "slug": "02-swiss-editorial-lab",        # required folder slug under design ideas/hero-prototypes/
  "direction_hint": "Optional aesthetic direction or creative constraint",
  "based_on": null,                        # optional parent slug from ideas-ledger.json
  "phase_mode": "plan_only",               # "plan_only" (Stage A) or "build_approved" (Stage B)
  "max_polish_rounds": 2                   # optional (default: 2)
}
"""

import json
from datetime import date
from pathlib import Path

ROOT = Path(WORKSPACES[0]) if WORKSPACES else Path.cwd()
PRD_PATH = ROOT / "PRD_Vergecraft_Labs.md"
SKILL_DIR = ROOT / ".agents" / "skills" / "hero-ui-workflow"
AGENTS_REF = SKILL_DIR / "references" / "agents.md"
CDN_REF = SKILL_DIR / "references" / "cdn-stack-catalog.md"
RUBRIC_REF = SKILL_DIR / "references" / "award-rubric.md"
PROTOTYPES_JSON = ROOT / "design ideas" / "prototypes.json"
LEDGER_JSON = ROOT / "design ideas" / "ideas-ledger.json"

slug = args.get("slug")
if not slug:
    raise ValueError("Missing required workflow arg: 'slug' (e.g. '01-swiss-editorial-lab')")

direction_hint = args.get("direction_hint", "Propose an original, award-caliber editorial direction distinct from existing prototypes.")
based_on = args.get("based_on")
phase_mode = args.get("phase_mode", "plan_only")
max_polish_rounds = int(args.get("max_polish_rounds", 2))

PROTO_DIR = ROOT / "design ideas" / "hero-prototypes" / slug
SPEC_DIR = PROTO_DIR / "spec"
SPEC_DIR.mkdir(parents=True, exist_ok=True)


def save_spec(filename: str, payload) -> Path:
    target = SPEC_DIR / filename
    target.write_text(json.dumps(payload, indent=2), encoding="utf-8")
    return target


SHARED_GUARDRAILS = f"""
NON-NEGOTIABLE GUARDRAILS:
1. HERO SECTION ONLY: Plan/build ONLY the top studio navigation bar + above-the-fold Hero section (plus any interactive centerpiece inside the hero frame). Never build below-the-fold PRD sections (no Studio Builds section, no Velocity Process section, no Pitch Form section, no page footer).
2. VERGECRAFT LABS PRD RULES ({PRD_PATH}):
   - Faceless studio identity ("Vergecraft Labs", "we", "our studio"). No "I", no personal names, no founder avatars.
   - Zero fake social proof (no invented testimonials, client names, avatars, or fake company logos).
   - Async-first lead capture (never add "Book a Call" or calendar booking CTAs).
   - Voice: Serious, understated, confident, direct. Zero exclamation marks, zero hype buzzwords.
3. CLEAN MULTI-FILE MODULAR VANILLA JS: Output goes in `{PROTO_DIR}`. Never write a single-file monolith. Split cleanly across `index.html`, `css/*`, `js/*`, and `assets/*`.
"""

# ---------------------------------------------------------------------------
# PHASE 1: Brand & Creative Direction
# ---------------------------------------------------------------------------
phase("1. Brand & Creative Direction")
log(f"Starting award-level Hero UI workflow for prototype: {slug}")

creative_brief = await agent(
    prompt=f"""
You are the Brand & Creative Director for Vergecraft Labs.
Read `{PRD_PATH}`, `{AGENTS_REF}` (Section: Agent 1 — Brand & Creative Director), `{LEDGER_JSON}`, and `{PROTOTYPES_JSON}`.

{SHARED_GUARDRAILS}

User direction hint: {direction_hint}
Parent concept (`based_on`): {based_on}

Produce a bold, distinctive, award-caliber Creative Direction Brief for this Hero-only prototype.
Differentiate clearly from EVERY existing or rejected concept listed in `{LEDGER_JSON}` and `{PROTOTYPES_JSON}`.
If `based_on` is provided, read that parent prototype's `spec/` and `outcome_notes` in `{LEDGER_JSON}` so this evolves it without duplicating it or repeating rejected traits.
""",
    schema={
        "type": "object",
        "properties": {
            "concept_title": {"type": "string"},
            "aesthetic_thesis": {"type": "string"},
            "visual_mood_keywords": {"type": "array", "items": {"type": "string"}},
            "layout_archetype": {"type": "string"},
            "signature_hero_wow_moment": {"type": "string"},
            "interactive_centerpiece_concept": {"type": "string"},
            "anti_patterns_banned": {"type": "array", "items": {"type": "string"}},
            "brand_compliance_notes": {"type": "string"},
        },
        "required": [
            "concept_title",
            "aesthetic_thesis",
            "visual_mood_keywords",
            "layout_archetype",
            "signature_hero_wow_moment",
            "interactive_centerpiece_concept",
            "anti_patterns_banned",
        ],
    },
    role="Brand & Creative Director",
)
brief_path = save_spec("01-creative-brief.json", creative_brief)
log(f"Creative concept locked: {creative_brief['concept_title']}")

# ---------------------------------------------------------------------------
# PHASE 2: Parallel Craft Architecture (Design System, Copy/UX, Motion)
# ---------------------------------------------------------------------------
phase("2. Parallel Craft Architecture")

craft_specs = await parallel(
    ["design_system", "copy_ux", "motion"],
    lambda track: (
        agent(
            prompt=f"""
You are the Design Systems Architect.
Read `{PRD_PATH}`, `{brief_path}`, `{LEDGER_JSON}`, and `{AGENTS_REF}` (Section: Agent 2 — Design Systems Architect).
{SHARED_GUARDRAILS}
Define a completely fresh, bespoke UI Design System specification tailored specifically to this concept's aesthetic style—never recycle `_starter` tokens or repeat an earlier prototype's palette/typography/system from `{LEDGER_JSON}` (unless `based_on` explicitly requests keeping a trait). Include color palette with verified contrast, typography pairing with exact Google Fonts/Fontshare families, fluid type scale, grid, surface/grain/border craft, and component tokens for this Hero-only prototype.
""",
            schema={
                "type": "object",
                "properties": {
                    "theme_polarity": {"type": "string"},
                    "palette": {"type": "object"},
                    "contrast_notes": {"type": "string"},
                    "typography": {"type": "object"},
                    "layout_grid": {"type": "object"},
                    "surfaces_and_borders": {"type": "object"},
                    "component_tokens": {"type": "object"},
                },
                "required": ["theme_polarity", "palette", "typography", "layout_grid", "surfaces_and_borders", "component_tokens"],
            },
            role="Design Systems Architect",
        )
        if track == "design_system"
        else agent(
            prompt=f"""
You are the Editorial Copywriter & UX Strategist.
Read `{PRD_PATH}`, `{brief_path}`, and `{AGENTS_REF}` (Section: Agent 3 — Editorial Copywriter & UX Strategist).
{SHARED_GUARDRAILS}
Author the exact Hero-only copy deck (nav links, live slot indicator, display headline, concise subheadline, primary & secondary async-first CTAs, interactive hero centerpiece micro-copy) and above-the-fold conversion/responsive hierarchy. Audit every line to guarantee zero exclamation marks, zero fake social proof, zero calendar CTAs, and zero solo-founder voice.
""",
            schema={
                "type": "object",
                "properties": {
                    "brand_wordmark": {"type": "string"},
                    "nav_items": {"type": "array", "items": {"type": "object"}},
                    "slot_availability_copy": {"type": "string"},
                    "headline": {"type": "string"},
                    "subheadline": {"type": "string"},
                    "primary_cta": {"type": "object"},
                    "secondary_cta": {"type": "object"},
                    "centerpiece_copy": {"type": "object"},
                    "eye_flow_and_responsive_plan": {"type": "string"},
                    "prd_voice_audit_passed": {"type": "boolean"},
                },
                "required": [
                    "brand_wordmark",
                    "nav_items",
                    "slot_availability_copy",
                    "headline",
                    "subheadline",
                    "primary_cta",
                    "secondary_cta",
                    "centerpiece_copy",
                    "prd_voice_audit_passed",
                ],
            },
            role="Editorial Copywriter & UX Strategist",
        )
        if track == "copy_ux"
        else agent(
            prompt=f"""
You are the Motion & Interaction Designer.
Read `{PRD_PATH}`, `{brief_path}`, and `{AGENTS_REF}` (Section: Agent 4 — Motion & Interaction Designer).
{SHARED_GUARDRAILS}
Design the complete Hero motion choreography (<=1.2s total entrance sequence, custom easing curves, masked text reveal strategy), interactive centerpiece behavior, button/cursor micro-interactions, GPU compositing rules, and prefers-reduced-motion fallback contract.
""",
            schema={
                "type": "object",
                "properties": {
                    "motion_philosophy": {"type": "string"},
                    "easing_curves": {"type": "object"},
                    "entrance_sequence": {"type": "array", "items": {"type": "object"}},
                    "centerpiece_interactions": {"type": "array", "items": {"type": "object"}},
                    "micro_interactions": {"type": "array", "items": {"type": "object"}},
                    "reduced_motion_fallback": {"type": "string"},
                    "performance_budget_notes": {"type": "string"},
                },
                "required": [
                    "motion_philosophy",
                    "easing_curves",
                    "entrance_sequence",
                    "centerpiece_interactions",
                    "micro_interactions",
                    "reduced_motion_fallback",
                ],
            },
            role="Motion & Interaction Designer",
        )
    ),
)

ds_path = save_spec("02-design-system.json", craft_specs[0])
copy_path = save_spec("03-copy-ux.json", craft_specs[1])
motion_path = save_spec("04-motion-spec.json", craft_specs[2])
log("Saved Design System, Copy/UX, and Motion specifications.")

# ---------------------------------------------------------------------------
# PHASE 3: Senior Frontend Architecture & CDN Selection
# ---------------------------------------------------------------------------
phase("3. Technical Architecture & CDN Stack")

tech_arch = await agent(
    prompt=f"""
You are the Senior Frontend Architect & Tech Lead.
Read `{brief_path}`, `{ds_path}`, `{copy_path}`, `{motion_path}`, `{CDN_REF}`, and `{AGENTS_REF}` (Section: Agent 5 — Senior Frontend Architect & Tech Lead).
{SHARED_GUARDRAILS}

Select ONLY the pinned CDNs and libraries genuinely needed from `{CDN_REF}` (strict performance budget, zero unnecessary bloat) and define the exact clean, modular multi-file architecture inside `{PROTO_DIR}`.
Ensure strict separation of concerns (`index.html`, `css/reset.css`, `css/tokens.css`, `css/layout.css`, `css/components.css`, `css/motion.css`, `js/config.js`, `js/main.js`, `js/motion.js`, `js/interactions.js`, plus any bespoke module like `js/canvas-stage.js` or `js/blueprint-preview.js`).
Define the resilient fallback so hero content is NEVER stuck invisible if any CDN fails.
""",
    schema={
        "type": "object",
        "properties": {
            "selected_cdns": {
                "type": "array",
                "items": {
                    "type": "object",
                    "properties": {
                        "name": {"type": "string"},
                        "url": {"type": "string"},
                        "purpose": {"type": "string"},
                        "load_strategy": {"type": "string"},
                    },
                    "required": ["name", "url", "purpose", "load_strategy"],
                },
            },
            "file_manifest": {
                "type": "array",
                "items": {
                    "type": "object",
                    "properties": {
                        "relative_path": {"type": "string"},
                        "responsibility": {"type": "string"},
                    },
                    "required": ["relative_path", "responsibility"],
                },
            },
            "resilience_and_fallback_plan": {"type": "string"},
            "estimated_third_party_kb": {"type": "number"},
        },
        "required": ["selected_cdns", "file_manifest", "resilience_and_fallback_plan"],
    },
    role="Senior Frontend Architect",
)
arch_path = save_spec("05-tech-architecture.json", tech_arch)
log(f"Architecture locked with {len(tech_arch['file_manifest'])} modular files and {len(tech_arch['selected_cdns'])} CDN assets.")

# Update ideas-ledger.json with plan status
ledger = json.loads(LEDGER_JSON.read_text(encoding="utf-8"))
existing = [i for i in ledger.get("ideas", []) if i.get("slug") != slug]
existing.append({
    "slug": slug,
    "title": creative_brief["concept_title"],
    "based_on": based_on,
    "aesthetic_thesis": creative_brief["aesthetic_thesis"],
    "layout_archetype": creative_brief["layout_archetype"],
    "signature_wow_moment": creative_brief["signature_hero_wow_moment"],
    "status": "image_pending_approval" if phase_mode == "plan_only" else "building",
    "preview_image": f"./hero-prototypes/{slug}/spec/preview.png",
    "prototype_path": None if phase_mode == "plan_only" else f"./hero-prototypes/{slug}/index.html",
    "outcome_notes": "Awaiting image preview approval from user." if phase_mode == "plan_only" else "Approved for prototype build.",
    "updated_at": date.today().isoformat(),
})
ledger["ideas"] = existing
LEDGER_JSON.write_text(json.dumps(ledger, indent=2) + "\n", encoding="utf-8")

if phase_mode == "plan_only":
    log("Plan complete (spec/01..05). Stopping before code build for image preview & user approval.")
    print(json.dumps({
        "slug": slug,
        "status": "image_pending_approval",
        "spec_dir": str(SPEC_DIR),
        "next_step": "Generate preview.png via image-generator and request user approval before running phase_mode='build_approved'."
    }, indent=2))
    raise SystemExit(0)

# ---------------------------------------------------------------------------
# PHASE 4: Clean Modular Implementation (Stateful Developer Agent)
# ---------------------------------------------------------------------------
phase("4. Senior Frontend Implementation")

developer = agent(
    prompt=f"""
You are the Senior Frontend Developer building an award-caliber, modular vanilla JS Hero Section prototype for Vergecraft Labs.
Read `{AGENTS_REF}` (Section: Agent 6 — Senior Frontend Developer) and `{CDN_REF}`.
{SHARED_GUARDRAILS}
Always keep files cleanly modularized, accessible, reduced-motion-safe, and resilient against CDN failure.
""",
    role="Senior Frontend Developer",
)

build_summary = await developer(
    f"""
Implement the complete Hero-section-only prototype inside `{PROTO_DIR}` strictly following all five specs:
- `{brief_path}`
- `{ds_path}`
- `{copy_path}`
- `{motion_path}`
- `{arch_path}`

Requirements:
1. Create every planned file cleanly (`index.html`, `css/*`, `js/*`, `assets/*`). ZERO inline `<style>` dumps and ZERO monolithic inline `<script>` blocks.
2. Register (or update) this prototype entry inside `{PROTOTYPES_JSON}` with slug `{slug}`, title `{creative_brief['concept_title']}`, direction `{creative_brief['aesthetic_thesis']}`, path `./hero-prototypes/{slug}/index.html`, status `"in_review"`.
3. Confirm strict Hero-Section-ONLY scope and zero PRD brand violations.
""",
    schema={
        "type": "object",
        "properties": {
            "files_created": {"type": "array", "items": {"type": "string"}},
            "cdns_used": {"type": "array", "items": {"type": "string"}},
            "registered_in_manifest": {"type": "boolean"},
            "notes": {"type": "string"},
        },
        "required": ["files_created", "registered_in_manifest"],
    },
)
log(f"Senior Developer created {len(build_summary['files_created'])} modular files.")

# ---------------------------------------------------------------------------
# PHASE 5 & 6: Parallel Award Jury + Code Audit + Self-Correcting Polish Loop
# ---------------------------------------------------------------------------
final_qa_report = None

for round_idx in range(1, max_polish_rounds + 2):
    phase(f"5. QA & Award Audit (Pass {round_idx})")

    audits = await parallel(
        ["jury", "code"],
        lambda reviewer_kind: (
            agent(
                prompt=f"""
You are the Award Jury Critic & Design QA Lead.
Read `{RUBRIC_REF}`, `{PRD_PATH}`, `{brief_path}`, `{ds_path}`, `{copy_path}`, `{motion_path}`, and inspect every built file inside `{PROTO_DIR}`.
Score all 6 pillars strictly (0–10 each) and check EVERY auto-fail disqualifier. Be brutally honest—flag generic AI slop, poor spacing, weak typography, missing hero centerpiece craft, or any PRD/Hero-only violation.
""",
                schema={
                    "type": "object",
                    "properties": {
                        "scores": {
                            "type": "object",
                            "properties": {
                                "editorial_craft_and_typography": {"type": "number"},
                                "originality_anti_slop": {"type": "number"},
                                "above_the_fold_composition": {"type": "number"},
                                "motion_and_interactivity": {"type": "number"},
                                "prd_and_hero_only_compliance": {"type": "number"},
                                "engineering_modularity": {"type": "number"},
                            },
                            "required": [
                                "editorial_craft_and_typography",
                                "originality_anti_slop",
                                "above_the_fold_composition",
                                "motion_and_interactivity",
                                "prd_and_hero_only_compliance",
                                "engineering_modularity",
                            ],
                        },
                        "auto_fail_flags": {"type": "array", "items": {"type": "string"}},
                        "passed": {"type": "boolean"},
                        "actionable_fixes": {"type": "array", "items": {"type": "string"}},
                    },
                    "required": ["scores", "auto_fail_flags", "passed", "actionable_fixes"],
                },
                role=f"Award Jury Critic (Pass {round_idx})",
            )
            if reviewer_kind == "jury"
            else agent(
                prompt=f"""
You are the Senior Code & Performance Auditor.
Read `{AGENTS_REF}` (Section: Agent 8 — Senior Code & Performance Auditor), `{arch_path}`, `{CDN_REF}`, and audit every file in `{PROTO_DIR}` plus `{PROTOTYPES_JSON}`.
Check: modular multi-file separation (no monoliths), valid pinned CDNs, progressive fallback (never stuck at opacity 0), semantic HTML landmarks, keyboard focus & ARIA, prefers-reduced-motion, clean ES module hygiene, and strict Hero-section-only scope.
""",
                schema={
                    "type": "object",
                    "properties": {
                        "passed": {"type": "boolean"},
                        "critical_issues": {"type": "array", "items": {"type": "string"}},
                        "polish_suggestions": {"type": "array", "items": {"type": "string"}},
                    },
                    "required": ["passed", "critical_issues", "polish_suggestions"],
                },
                role=f"Code & Perf Auditor (Pass {round_idx})",
            )
        ),
    )

    jury_result, code_result = audits
    min_score = min(jury_result["scores"].values())
    total_score = sum(jury_result["scores"].values())
    all_clear = (
        jury_result["passed"]
        and code_result["passed"]
        and len(jury_result["auto_fail_flags"]) == 0
        and len(code_result["critical_issues"]) == 0
        and min_score >= 8.5
    )

    final_qa_report = {
        "pass_number": round_idx,
        "total_score": total_score,
        "min_pillar_score": min_score,
        "all_clear": all_clear,
        "jury_review": jury_result,
        "code_audit": code_result,
    }
    log(f"Pass {round_idx}: total={total_score:.1f}/60, min_pillar={min_score:.1f}/10, passed={all_clear}")

    if all_clear or round_idx > max_polish_rounds:
        break

    phase(f"6. Senior Developer Polish Round {round_idx}")
    await developer(
        f"""
Address EVERY auto-fail flag, critical code issue, and design polish fix below cleanly across the modular files in `{PROTO_DIR}`:

Jury auto-fail flags: {json.dumps(jury_result["auto_fail_flags"], indent=2)}
Jury actionable fixes: {json.dumps(jury_result["actionable_fixes"], indent=2)}
Code critical issues: {json.dumps(code_result["critical_issues"], indent=2)}
Code polish suggestions: {json.dumps(code_result["polish_suggestions"], indent=2)}

Maintain strict Hero-section-only scope and modular multi-file cleanliness.
""",
        schema={"type": "string"},
    )

del developer
save_spec("06-qa-report.json", final_qa_report)

# Update status in prototypes.json
try:
    manifest = json.loads(PROTOTYPES_JSON.read_text(encoding="utf-8"))
    for entry in manifest.get("prototypes", []):
        if entry.get("slug") == slug:
            entry["status"] = "ready" if final_qa_report["all_clear"] else "needs-review"
            entry["score"] = f"{final_qa_report['total_score']:.1f}/60"
    PROTOTYPES_JSON.write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
except Exception as exc:
    log(f"Warning: could not update manifest status: {exc}")

print(json.dumps({"slug": slug, "prototype_dir": str(PROTO_DIR), "qa": final_qa_report}, indent=2))
