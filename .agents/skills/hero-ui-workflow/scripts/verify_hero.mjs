#!/usr/bin/env node
/**
 * Automated pre-jury verification gate for Vergecraft Labs Hero UI prototypes.
 * Catches structural, modularity, PRD-voice, reduced-motion, and manifest errors
 * deterministically so the Award Jury Critic can focus purely on visual craft.
 *
 * Usage:
 *   node ".agents/skills/hero-ui-workflow/scripts/verify_hero.mjs" <slug>
 */

import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const slug = process.argv[2];
if (!slug) {
  console.error("Usage: node verify_hero.mjs <prototype-slug>");
  process.exit(1);
}

const root = process.cwd();
const protoDir = path.join(root, "design ideas", "hero-prototypes", slug);
const ledgerPath = path.join(root, "design ideas", "ideas-ledger.json");
const prototypesPath = path.join(root, "design ideas", "prototypes.json");

const errors = [];
const warnings = [];

function mustExist(relPath) {
  const full = path.join(protoDir, relPath);
  if (!fs.existsSync(full)) {
    errors.push(`Missing required file: ${relPath}`);
    return null;
  }
  return full;
}

if (!fs.existsSync(protoDir)) {
  console.error(`Prototype folder does not exist: ${protoDir}`);
  process.exit(1);
}

// 1. Required modular files
const indexHtmlPath = mustExist("index.html");
mustExist("css/reset.css");
mustExist("css/tokens.css");
mustExist("css/layout.css");
mustExist("css/components.css");
const motionCssPath = mustExist("css/motion.css");
mustExist("js/config.js");
mustExist("js/main.js");
mustExist("js/motion.js");
mustExist("js/interactions.js");

// 2. HTML monolith & semantic checks
if (indexHtmlPath) {
  const html = fs.readFileSync(indexHtmlPath, "utf8");
  const styleBlocks = [...html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)];
  for (const m of styleBlocks) {
    if (m[1].split("\n").length > 25) {
      errors.push("index.html contains a large inline <style> block (>25 lines); move styles to css/.");
    }
  }
  const scriptBlocks = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)];
  for (const m of scriptBlocks) {
    const attrs = m[1] || "";
    const body = (m[2] || "").trim();
    const isImportMap = /type=["']importmap["']/i.test(attrs);
    const hasSrc = /\bsrc=/i.test(attrs);
    if (!isImportMap && !hasSrc && body.split("\n").length > 15) {
      errors.push("index.html contains an inline application <script> (>15 lines); move logic to js/.");
    }
  }
  if (!/<header\b/i.test(html) || !/<main\b/i.test(html)) {
    errors.push("index.html must include semantic <header> and <main> landmarks.");
  }
  const h1Count = (html.match(/<h1\b/gi) || []).length;
  if (h1Count !== 1) {
    errors.push(`index.html must contain exactly one <h1> (found ${h1Count}).`);
  }

  // Strip tags/scripts/styles for visible copy PRD audit
  const visibleText = html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ");

  if (visibleText.includes("!")) {
    errors.push("PRD violation: exclamation mark '!' detected in index.html visible copy.");
  }
  const bannedPhrases = [
    /\bbook a call\b/i,
    /\bschedule a (call|demo|meeting)\b/i,
    /\babout me\b/i,
    /\btrusted by\b/i,
    /\brevolutionary\b/i,
    /\bsupercharge\b/i,
    /\bgame[- ]changing\b/i,
    /\b10x\b/i,
  ];
  for (const rx of bannedPhrases) {
    if (rx.test(visibleText)) {
      errors.push(`PRD violation: banned phrase matched ${rx} in index.html.`);
    }
  }

  // Check relative CSS/JS references resolve
  const assetRefs = [...html.matchAll(/(?:href|src)=["'](\.\/[^"'?#]+)/gi)].map((m) => m[1]);
  for (const ref of assetRefs) {
    const target = path.join(protoDir, ref);
    if (!fs.existsSync(target)) {
      errors.push(`Broken relative asset reference in index.html: ${ref}`);
    }
  }
}

// 3. Reduced motion & JS syntax checks
if (motionCssPath) {
  const motionCss = fs.readFileSync(motionCssPath, "utf8");
  if (!motionCss.includes("prefers-reduced-motion")) {
    errors.push("css/motion.css must include @media (prefers-reduced-motion: reduce).");
  }
}

const jsDir = path.join(protoDir, "js");
if (fs.existsSync(jsDir)) {
  for (const file of fs.readdirSync(jsDir)) {
    if (file.endsWith(".js") || file.endsWith(".mjs")) {
      const fullJs = path.join(jsDir, file);
      const lines = fs.readFileSync(fullJs, "utf8").split("\n").length;
      if (lines > 280) {
        warnings.push(`js/${file} is ${lines} lines; consider splitting if it handles multiple concerns.`);
      }
      try {
        execFileSync(process.execPath, ["--check", fullJs], { stdio: "pipe" });
      } catch (err) {
        errors.push(`JS syntax error in js/${file}: ${err.stderr?.toString() || err.message}`);
      }
    }
  }
}

// 4. Manifest & ledger registration checks
try {
  const protos = JSON.parse(fs.readFileSync(prototypesPath, "utf8"));
  if (!protos.prototypes?.some((p) => p.slug === slug)) {
    errors.push(`Slug '${slug}' is missing from design ideas/prototypes.json.`);
  }
} catch (err) {
  errors.push(`Invalid JSON in prototypes.json: ${err.message}`);
}

try {
  const ledger = JSON.parse(fs.readFileSync(ledgerPath, "utf8"));
  if (!ledger.ideas?.some((i) => i.slug === slug)) {
    errors.push(`Slug '${slug}' is missing from design ideas/ideas-ledger.json.`);
  }
} catch (err) {
  errors.push(`Invalid JSON in ideas-ledger.json: ${err.message}`);
}

const report = {
  slug,
  passed: errors.length === 0,
  errors,
  warnings,
};

console.log(JSON.stringify(report, null, 2));
process.exit(errors.length === 0 ? 0 : 1);
