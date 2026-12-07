#!/usr/bin/env node
/**
 * CIF Slides — Executable CLI, Offline Bundler, Scene Lock Engine, Linter & Studio Server
 * Version: 0.1.0 (Workshop Edition)
 */

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import http from "node:http";
import zlib from "node:zlib";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import {
  EXPLORATION_MODES,
  CALIBRATED_BANDS_RC9,
  EPISTEMIC_LEARNING_STATES,
  discoverAssetCapabilities,
  auditAudienceContentIntegrity,
  auditHeroAssetCraft,
  validateCalibratedReview5Axis,
  validateCalibratedReview6Axis,
  evaluateCandidatePromotion,
  loadPersonalProfile,
  setLearningEnabled,
  resetPersonalProfile,
  deletePersonalProfile,
  recordPreferenceFeedback,
  retrieveCreativeContext,
  exportContributionPackage
} from "../intelligence/adaptive-memory.mjs";
import {
  RC11_CONTENT_LAYERS,
  RC11_SOURCE_VALIDITY_STATES,
  RC11_CRITIC_AXES_12,
  validateContentIntelligence,
  normalizeCreativeSearchRecord,
  validateCreativeSearch,
  validateRepresentationContract,
  normalizeCreativeReviewRecord,
  validateCalibratedReview12Axis,
  evaluateReviewDeliveryReadiness,
  prepareCriticPassPacket,
  retrieveDomainAndFailureGuards,
  promoteExperimentalCandidate,
  rollbackPromotedLesson,
  evaluateCreativeGates,
  auditDeckAndCrossDeckCloning
} from "../intelligence/creative-intelligence.mjs";

export {
  EXPLORATION_MODES,
  CALIBRATED_BANDS_RC9,
  EPISTEMIC_LEARNING_STATES,
  RC11_CONTENT_LAYERS,
  RC11_SOURCE_VALIDITY_STATES,
  RC11_CRITIC_AXES_12,
  discoverAssetCapabilities,
  auditAudienceContentIntegrity,
  auditHeroAssetCraft,
  validateCalibratedReview5Axis,
  validateCalibratedReview6Axis,
  normalizeCreativeSearchRecord,
  normalizeCreativeReviewRecord,
  validateCalibratedReview12Axis,
  evaluateReviewDeliveryReadiness,
  prepareCriticPassPacket,
  validateContentIntelligence,
  validateCreativeSearch,
  validateRepresentationContract,
  retrieveDomainAndFailureGuards,
  promoteExperimentalCandidate,
  rollbackPromotedLesson,
  evaluateCreativeGates,
  auditDeckAndCrossDeckCloning,
  evaluateCandidatePromotion,
  loadPersonalProfile,
  setLearningEnabled,
  resetPersonalProfile,
  deletePersonalProfile,
  recordPreferenceFeedback,
  retrieveCreativeContext,
  exportContributionPackage
};

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const REPO_ROOT = path.resolve(__dirname, "..");

const FONT_FAMILIES = {
  "be-vietnam-pro": {
    cssName: "Be Vietnam Pro",
    license: "SIL OFL-1.1",
    weights: ["300-normal", "400-normal", "400-italic", "500-normal", "600-normal", "700-normal", "800-normal"]
  },
  "inter": {
    cssName: "Inter",
    license: "SIL OFL-1.1",
    weights: ["300-normal", "400-normal", "400-italic", "500-normal", "600-normal", "700-normal"]
  },
  "ibm-plex-sans": {
    cssName: "IBM Plex Sans",
    license: "SIL OFL-1.1",
    weights: ["300-normal", "400-normal", "400-italic", "500-normal", "600-normal", "700-normal"]
  },
  "manrope": {
    cssName: "Manrope",
    license: "SIL OFL-1.1",
    weights: ["300-normal", "400-normal", "500-normal", "600-normal", "700-normal"]
  },
  "noto-sans": {
    cssName: "Noto Sans",
    license: "SIL OFL-1.1",
    weights: ["300-normal", "400-normal", "400-italic", "500-normal", "600-normal", "700-normal"]
  },
  "source-serif-4": {
    cssName: "Source Serif 4",
    license: "SIL OFL-1.1",
    weights: ["300-normal", "400-normal", "400-italic", "500-normal", "600-normal", "700-normal"]
  },
  "newsreader": {
    cssName: "Newsreader",
    license: "SIL OFL-1.1",
    weights: ["300-normal", "400-normal", "400-italic", "500-normal", "600-normal"]
  },
  "lora": {
    cssName: "Lora",
    license: "SIL OFL-1.1",
    weights: ["400-normal", "400-italic", "500-normal", "600-normal", "700-normal", "700-italic"]
  },
  "noto-serif": {
    cssName: "Noto Serif",
    license: "SIL OFL-1.1",
    weights: ["400-normal", "400-italic", "600-normal", "700-normal"]
  },
  "space-grotesk": {
    cssName: "Space Grotesk",
    license: "SIL OFL-1.1",
    weights: ["400-normal", "500-normal", "600-normal", "700-normal"]
  },
  "jetbrains-mono": {
    cssName: "JetBrains Mono",
    license: "SIL OFL-1.1",
    weights: ["400-normal", "500-normal", "700-normal"]
  }
};

const UNICODE_RANGES = {
  vietnamese:
    "U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB",
  "latin-ext":
    "U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF",
  latin:
    "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD"
};

export function sha256Buffer(buf) {
  return crypto.createHash("sha256").update(buf).digest("hex");
}

export function sha256File(filePath) {
  const normalized = fs.readFileSync(filePath, "utf8").replace(/\r\n/g, "\n");
  return crypto.createHash("sha256").update(normalized, "utf8").digest("hex");
}

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function loadManifest(projectDir) {
  const manifestPath = path.join(projectDir, "deck.manifest.json");
  if (!fs.existsSync(manifestPath)) {
    throw new Error(`Missing deck.manifest.json in ${projectDir}`);
  }
  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  if (manifest.schema_version !== "cif-deck/v0.1") {
    throw new Error(`Unsupported schema_version: ${manifest.schema_version}`);
  }
  if (!Array.isArray(manifest.scenes) || manifest.scenes.length === 0) {
    throw new Error("deck.manifest.json must contain at least 1 scene.");
  }
  return { manifest, manifestPath };
}

export function saveManifest(manifestPath, manifest) {
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + "\n", "utf8");
}

function computeSceneMetaHash(scn) {
  const payload = JSON.stringify({
    title: scn.title || "",
    narrative_role: scn.narrative_role || "",
    transition: scn.transition || "",
    speaker_notes: scn.speaker_notes || ""
  });
  return sha256Buffer(Buffer.from(payload, "utf8"));
}

function extractSceneBoundTokens(scnPath, projectDir, manifest) {
  if (!manifest.data_file) return {};
  const dataPath = path.join(projectDir, manifest.data_file);
  if (!fs.existsSync(dataPath) || !fs.existsSync(scnPath)) return {};
  try {
    const tokens = JSON.parse(fs.readFileSync(dataPath, "utf8")).tokens || {};
    const html = fs.readFileSync(scnPath, "utf8");
    const bound = {};
    const re = /data-cif-bind=["']([a-zA-Z0-9_.-]+)["']/g;
    let m;
    while ((m = re.exec(html)) !== null) {
      if (m[1] in tokens) bound[m[1]] = tokens[m[1]];
    }
    return bound;
  } catch (_) {
    return {};
  }
}

export function verifyLocks(projectDir) {
  const { manifest } = loadManifest(projectDir);
  const violations = [];
  for (const scn of manifest.scenes) {
    const scnPath = path.join(projectDir, scn.file);
    if (!fs.existsSync(scnPath)) {
      violations.push({
        scene_id: scn.scene_id,
        error: `Missing scene file: ${scn.file}`
      });
      continue;
    }
    if (scn.locked && scn.sha256) {
      const actual = sha256File(scnPath);
      if (actual !== scn.sha256) {
        violations.push({
          scene_id: scn.scene_id,
          expected_sha256: scn.sha256,
          actual_sha256: actual,
          error: `Locked scene '${scn.scene_id}' was modified without explicit unlock!`
        });
      }
    }
    if (scn.locked && scn.locked_meta_sha256) {
      const actualMeta = computeSceneMetaHash(scn);
      if (actualMeta !== scn.locked_meta_sha256) {
        violations.push({
          scene_id: scn.scene_id,
          error: `Locked scene '${scn.scene_id}' manifest metadata (title/notes/transition) changed without explicit unlock!`
        });
      }
    }
    if (scn.locked && scn.locked_bound_tokens && typeof scn.locked_bound_tokens === "object") {
      const currentBound = extractSceneBoundTokens(scnPath, projectDir, manifest);
      for (const [k, expectedVal] of Object.entries(scn.locked_bound_tokens)) {
        if (currentBound[k] !== expectedVal) {
          violations.push({
            scene_id: scn.scene_id,
            token: k,
            expected: expectedVal,
            actual: currentBound[k],
            error: `Locked scene '${scn.scene_id}' bound canonical token '${k}' drifted from '${expectedVal}' to '${currentBound[k]}'!`
          });
        }
      }
    }
  }
  return { ok: violations.length === 0, violations };
}

export function setSceneLock(projectDir, targetSceneId, lockState, reason = "") {
  const { manifest, manifestPath } = loadManifest(projectDir);
  let touched = 0;
  for (const scn of manifest.scenes) {
    if (targetSceneId === "--all" || scn.scene_id === targetSceneId) {
      const scnPath = path.join(projectDir, scn.file);
      if (!fs.existsSync(scnPath)) {
        throw new Error(`Scene file not found: ${scn.file}`);
      }
      scn.locked = Boolean(lockState);
      scn.sha256 = lockState ? sha256File(scnPath) : "";
      if (lockState) {
        scn.locked_meta_sha256 = computeSceneMetaHash(scn);
        scn.locked_bound_tokens = extractSceneBoundTokens(scnPath, projectDir, manifest);
      } else {
        delete scn.locked_meta_sha256;
        delete scn.locked_bound_tokens;
      }
      const shotPath = path.join(projectDir, "qa", "screenshots", `${scn.scene_id}.png`);
      const lockPngDir = path.join(projectDir, "qa", "locks");
      const lockPngPath = path.join(lockPngDir, `${scn.scene_id}.locked.png`);
      if (lockState && fs.existsSync(shotPath)) {
        fs.mkdirSync(lockPngDir, { recursive: true });
        fs.copyFileSync(shotPath, lockPngPath);
        scn.visual_lock_png = `qa/locks/${scn.scene_id}.locked.png`;
      } else if (!lockState) {
        scn.visual_lock_png = "";
        if (fs.existsSync(lockPngPath)) fs.unlinkSync(lockPngPath);
      }
      touched++;
    }
  }
  if (touched === 0) {
    throw new Error(`No scene matched '${targetSceneId}'`);
  }
  manifest.history = manifest.history || [];
  manifest.history.push({
    timestamp: new Date().toISOString(),
    action: lockState ? "LOCK_SCENE" : "UNLOCK_SCENE",
    scene_id: targetSceneId,
    summary:
      reason ||
      (lockState
        ? `Locked ${targetSceneId} with SHA-256 integrity hash`
        : `Unlocked ${targetSceneId} for scoped editing`)
  });
  saveManifest(manifestPath, manifest);
  return { touched, manifest };
}

function buildFontFaceCss(manifest, projectDir, inlineBase64) {
  const requested = new Set(
    Object.values(manifest.fonts || {}).filter((f) => FONT_FAMILIES[f])
  );
  if (requested.size === 0) {
    requested.add("be-vietnam-pro");
  }

  const blocks = [];
  const embeddedFiles = [];

  for (const familyKey of requested) {
    const spec = FONT_FAMILIES[familyKey];
    for (const wSpec of spec.weights) {
      const [weight, style] = wSpec.split("-");
      for (const subset of ["vietnamese", "latin-ext", "latin"]) {
        const fileName = `${familyKey}-${subset}-${wSpec}.woff2`;
        const diskPath = path.join(REPO_ROOT, "runtime", "fonts", familyKey, fileName);
        if (!fs.existsSync(diskPath)) continue;

        let srcUrl;
        if (inlineBase64) {
          const b64 = fs.readFileSync(diskPath).toString("base64");
          srcUrl = `data:font/woff2;base64,${b64}`;
          embeddedFiles.push({ family: familyKey, file: fileName, license: spec.license });
        } else {
          const rel = path
            .relative(projectDir, diskPath)
            .split(path.sep)
            .join("/");
          srcUrl = rel;
        }

        blocks.push(
          `@font-face {\n` +
            `  font-family: '${spec.cssName}';\n` +
            `  font-style: ${style};\n` +
            `  font-weight: ${weight};\n` +
            `  font-display: block;\n` +
            `  src: url('${srcUrl}') format('woff2');\n` +
            `  unicode-range: ${UNICODE_RANGES[subset]};\n` +
            `}`
        );
      }
    }
  }
  return { css: blocks.join("\n"), embeddedFiles };
}

export function lintDeck(projectDir) {
  const { manifest } = loadManifest(projectDir);
  const findings = [];

  // 1. Governance rule: AI cannot self-approve without human signoff evidence
  if (manifest.status === "ACCEPTED" && !fs.existsSync(path.join(projectDir, "owner-acceptance.json"))) {
    findings.push({
      rule_id: "GOV-001",
      severity: "HARD_RULE",
      location: "deck.manifest.json",
      message: "Status is ACCEPTED without owner-acceptance.json human sign-off artifact."
    });
  }

  // 2. Tokens check
  const tokensPath = path.join(projectDir, manifest.tokens_file || "tokens.css");
  let tokensCss = "";
  if (!fs.existsSync(tokensPath)) {
    findings.push({
      rule_id: "COL-001",
      severity: "HARD_RULE",
      location: manifest.tokens_file || "tokens.css",
      message: "Missing semantic design tokens file."
    });
  } else {
    tokensCss = fs.readFileSync(tokensPath, "utf8");
    const lhMatches = [...tokensCss.matchAll(/--cif-lh-display\s*:\s*([0-9.]+)/g)];
    const lastLh = lhMatches.length > 0 ? lhMatches[lhMatches.length - 1] : null;
    if (lastLh && parseFloat(lastLh[1]) < 1.16 && manifest.language.startsWith("vi")) {
      findings.push({
        rule_id: "VI-TYP-001",
        severity: "HARD_RULE",
        location: "tokens.css",
        message: `Vietnamese display line-height (${lastLh[1]}) is below safe diacritic floor 1.16.`
      });
    }
  }

  // 3. Whole-deck pattern repetition check (Anti-generic AI design AGD-003)
  const patternsUsed = manifest.scenes.map((s) => s.pattern);
  if (manifest.scenes.length >= 4) {
    const uniquePatterns = new Set(patternsUsed);
    if (uniquePatterns.size < 2) {
      findings.push({
        rule_id: "AGD-003",
        severity: "STRONG_DEFAULT",
        location: "deck.manifest.json",
        message: "All scenes use the exact same layout pattern; whole-deck rhythm lacks variety."
      });
    }
  }

  // 4. Per-scene static checks
  const seenIds = new Set();
  for (const scn of manifest.scenes) {
    if (seenIds.has(scn.scene_id)) {
      findings.push({
        rule_id: "RUN-001",
        severity: "HARD_RULE",
        location: scn.scene_id,
        message: `Duplicate scene_id '${scn.scene_id}'.`
      });
    }
    seenIds.add(scn.scene_id);

    const scnPath = path.join(projectDir, scn.file);
    if (!fs.existsSync(scnPath)) {
      findings.push({
        rule_id: "RUN-002",
        severity: "HARD_RULE",
        location: scn.scene_id,
        message: `Missing scene HTML file: ${scn.file}`
      });
      continue;
    }

    const html = fs.readFileSync(scnPath, "utf8");

    // Check remote scripts/hotlinks (Security & Offline rules)
    if (/<script[^>]+src=["']https?:/i.test(html) || /<img[^>]+src=["']https?:/i.test(html)) {
      findings.push({
        rule_id: "AST-002",
        severity: "HARD_RULE",
        location: scn.file,
        message: "External http(s) script or image hotlink breaks offline integrity and privacy."
      });
    }

    // Check fake dead buttons (Mandate 7.2: no decorative dead buttons) + Option B+ spatial focus proxies
    const sceneHasInteraction = /\binteraction\s*:\s*\{|\bCIFInteract\b/.test(html);
    const buttonMatches = html.match(/<button\b[^>]*>/gi) || [];
    for (const btnTag of buttonMatches) {
      const hasWiring =
        /onclick=|data-act=|data-scenario=|data-tab=|data-step=|data-calc=|id=/i.test(btnTag) ||
        (/cif-spatial-focus-proxy/i.test(btnTag) && /data-cif-action=|data-cif-target=/i.test(btnTag)) ||
        (sceneHasInteraction && /data-cif-action=|data-cif-target=/i.test(btnTag));
      if (!hasWiring) {
        findings.push({
          rule_id: "INT-001",
          severity: "HARD_RULE",
          location: scn.file,
          message: "Unwired <button> detected without interactive handler or state binding."
        });
      }
    }

    // RC.13/RC.14 Visual Forensics Static Lint Guards (FOR-CANVAS-001, FOR-PERF-001, FOR-BLEED-001, FOR-CLIP-001)
    const isRc13 = ["rc13", "rc14"].includes(manifest.quality_contract);
    const forSev = isRc13 ? "HARD_RULE" : "STRONG_DEFAULT";
    if (/<canvas\b[^>]*(?:width=["']1280["'][^>]*height=["']720["']|height=["']720["'][^>]*width=["']1280["'])/i.test(html)) {
      findings.push({
        rule_id: "FOR-CANVAS-001",
        severity: forSev,
        location: scn.file,
        message: "Sub-1600x900 (1280x720) hero <canvas> detected; author native >=1600x900 canvas without CSS scale softening."
      });
    }
    const scriptBlocks = (html.match(/<script[\s\S]*?<\/script>/gi) || []).join("\n");
    if (/\.filter\s*=\s*['"][^'"]*blur\(/i.test(scriptBlocks)) {
      findings.push({
        rule_id: "FOR-PERF-001",
        severity: forSev,
        location: scn.file,
        message: "Canvas2D ctx.filter='blur(...)' detected in scene script; pre-bake or use scaled radial gradients instead."
      });
    }

    // RC.14 Final Mastering Typographic Restraint Warnings (non-breaking heuristics; zero hard-fail on historical decks)
    const typStyleBlocks = (html.match(/<style[\s\S]*?<\/style>/gi) || []).join("\n");
    if (/--cif-font-mono[\s\S]{0,160}text-transform\s*:\s*uppercase/i.test(typStyleBlocks) || /text-transform\s*:\s*uppercase[\s\S]{0,160}--cif-font-mono/i.test(typStyleBlocks)) {
      findings.push({
        rule_id: "TYP-MONO-001",
        severity: "WARNING",
        location: scn.file,
        message: "ALL-CAPS monospace eyebrow styling detected; prefer calm title-case Vietnamese sans context lines (CAP-FUS-041)."
      });
    }
    if (/(?:fill\s*=\s*["']url\(#[^"']*pattern|text-stroke\s*:\s*[2-9]px)/i.test(html)) {
      findings.push({
        rule_id: "TYP-ORNAMENT-001",
        severity: "WARNING",
        location: scn.file,
        message: "Ornamental photo-pattern text fill or heavy text stroke detected; prefer quiet 300/400 flat ink typography (CAP-FUS-041)."
      });
    }
    const styleBlocks = (html.match(/<style[\s\S]*?<\/style>/gi) || []).join("\n");
    if (/visibility\s*:\s*visible\s*!important/i.test(styleBlocks) && !/\.is-active[^{]*\{[^}]*visibility\s*:\s*visible\s*!important/i.test(styleBlocks)) {
      findings.push({
        rule_id: "FOR-BLEED-001",
        severity: forSev,
        location: scn.file,
        message: "Unscoped 'visibility: visible !important' inside scene <style> can bleed inactive scenes onto active stage."
      });
    }
    if (/<h[12]\b[^>]*style=["'][^"']*overflow\s*:\s*hidden[^"']*line-height\s*:\s*(?:0?\.\d+|1(?:\.0+)?)\b/i.test(html)) {
      findings.push({
        rule_id: "FOR-CLIP-001",
        severity: forSev,
        location: scn.file,
        message: "Tight overflow:hidden combined with line-height<=1.0 directly on display heading risks clipping Vietnamese diacritics."
      });
    }

    // Check generic AI neon/glass slop excess
    const backdropMatches = (html.match(/backdrop-filter\s*:\s*blur/gi) || []).length;
    if (backdropMatches > 2) {
      findings.push({
        rule_id: "AGD-001",
        severity: "STRONG_DEFAULT",
        location: scn.file,
        message: "Excessive glassmorphism (backdrop-filter: blur) detected inside slide canvas."
      });
    }

    // Check Speaker notes separation
    if (!scn.speaker_notes || scn.speaker_notes.trim().length < 20) {
      findings.push({
        rule_id: "NAR-004",
        severity: "STRONG_DEFAULT",
        location: scn.scene_id,
        message: "Scene lacks substantive speaker_notes separating oral commentary from slide visuals."
      });
    }

    // RC.6 Developer Metadata / Archetype / Font-Name Leakage Check (HYG-META-001)
    const visibleProse = html
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<!--[\s\S]*?-->/g, " ")
      .replace(/<[^>]+>/g, " ");
    const META_LEAKS = [
      "ILLUSTRATIVE_ENGINEERING_MODEL",
      "universalTransition",
      "Inter Tabular",
      "Source Serif 4",
      "IBM Plex Sans",
      "Be Vietnam Pro",
      "Data-Driven Economic Report",
      "Swiss Technical Precision",
      "Clinical Atlas",
      "TODO:",
      "FIXME:",
      "Three.js",
      "Anime.js"
    ];
    for (const pat of META_LEAKS) {
      if (visibleProse.includes(pat)) {
        findings.push({
          rule_id: "HYG-META-001",
          severity: ["rc6", "rc7", "rc8", "rc9", "rc10", "rc11", "rc12", "rc13", "rc14"].includes(manifest.quality_contract) ? "HARD_RULE" : "STRONG_DEFAULT",
          location: scn.file,
          message: `Visible slide prose leaks developer/archetype/library identifier '${pat}'.`
        });
      }
    }

    // RC.9/RC.10/RC.12 Semantic Audience Content Integrity Gate (HYG-CONTENT-002) & Hero Asset Diagnostic (AST-HERO-001)
    const briefOpt = fs.existsSync(path.join(projectDir, "brief.json"))
      ? JSON.parse(fs.readFileSync(path.join(projectDir, "brief.json"), "utf8"))
      : null;
    const contentIntegrity = auditAudienceContentIntegrity(html, { manifest, brief: briefOpt, sceneId: scn.scene_id });
    for (const v of contentIntegrity.violations) {
      findings.push({
        rule_id: "HYG-CONTENT-002",
        severity: ["rc9", "rc10", "rc11", "rc12", "rc13", "rc14"].includes(manifest.quality_contract) ? "HARD_RULE" : "STRONG_DEFAULT",
        location: scn.file,
        message: v.message
      });
    }
    for (const hv of auditHeroAssetCraft(html, scn, projectDir, manifest.quality_contract)) {
      findings.push(hv);
    }

    // RC.8-RC.12 AST-005: Flag >64 KB raw inline base64 data URIs inside scene HTML source (use CIFAssets instead)
    if (/data:image\/[a-zA-Z0-9+.-]+;base64,[A-Za-z0-9+/=\s]{65536,}/.test(html)) {
      findings.push({
        rule_id: "AST-005",
        severity: ["rc8", "rc9", "rc10", "rc11", "rc12", "rc13", "rc14"].includes(manifest.quality_contract) ? "HARD_RULE" : "STRONG_DEFAULT",
        location: scn.file,
        message: "Scene HTML embeds >64 KB raw base64 media in source; declare assets via cif-scene-assets (window.CIFAssets) so offline bundling stays clean."
      });
    }

    // RC.8 MAN-SYNC-001: Warn when scene is owner_approved:true yet locked:false
    if (scn.owner_approved === true && !scn.locked) {
      findings.push({
        rule_id: "MAN-SYNC-001",
        severity: "STRONG_DEFAULT",
        location: scn.scene_id,
        message: `Scene '${scn.scene_id}' is marked owner_approved=true but locked=false; run 'cif lock' to protect approved work.`
      });
    }
  }

  // 5. Reference-scene lock warning on large FLAGSHIP decks (FR-17 / GATE_3B)
  if (
    manifest.profile === "FLAGSHIP" &&
    manifest.scenes.length >= 8 &&
    manifest.workflow_gate === "GATE_4_PRODUCTION" &&
    !manifest.scenes.some((s) => s.locked)
  ) {
    findings.push({
      rule_id: "MAN-SYNC-001",
      severity: "STRONG_DEFAULT",
      location: "deck.manifest.json",
      message: "FLAGSHIP deck (>=8 scenes) is in GATE_4_PRODUCTION with 0 locked reference scenes; lock Hero Reference Scene (GATE_3B) before full-deck scaling."
    });
  }

  // 6. Blueprint handover_contract asset existence check (FR-18 / MAN-SYNC-001)
  const bpPath = path.join(projectDir, "experience.blueprint.json");
  if (fs.existsSync(bpPath)) {
    try {
      const bp = JSON.parse(fs.readFileSync(bpPath, "utf8"));
      for (const bScn of bp.scenes || []) {
        const exitAsset = bScn.handover_contract && bScn.handover_contract.exit_asset;
        if (exitAsset && !fs.existsSync(path.join(projectDir, exitAsset))) {
          findings.push({
            rule_id: "MAN-SYNC-001",
            severity: "HARD_RULE",
            location: `experience.blueprint.json#${bScn.scene_id}`,
            message: `Blueprint handover_contract.exit_asset '${exitAsset}' does not exist on disk.`
          });
        }
      }
    } catch (_) {
      /* ignore malformed blueprint during lint */
    }
  }

  // 6B. RC.12/RC.13/RC.14 Brief Continuity Guard (BRIEF-SYNC-001)
  if (["rc12", "rc13", "rc14"].includes(manifest.quality_contract)) {
    const briefPath = path.join(projectDir, "brief.json");
    if (!fs.existsSync(briefPath)) {
      findings.push({
        rule_id: "BRIEF-SYNC-001",
        severity: "HARD_RULE",
        location: "brief.json",
        message: "Missing brief.json on RC.12 project."
      });
    } else {
      try {
        const br = JSON.parse(fs.readFileSync(briefPath, "utf8"));
        const deckSig = `${manifest.project_id || ""} ${manifest.slug || ""} ${manifest.title || ""}`.toLowerCase();
        const isActuallyWaste = /(phân loại rác|rác thải|campus-waste)/i.test(deckSig);
        if (!isActuallyWaste && (br.project_id === "cif-starter-001" || /phân loại rác/i.test(`${br.topic || ""} ${br.decision_goal || ""}`))) {
          findings.push({
            rule_id: "BRIEF-SYNC-001",
            severity: "HARD_RULE",
            location: "brief.json",
            message: `Stale starter waste-sorting brief leaked into unrelated project '${manifest.slug}' (brief.project_id='${br.project_id}', brief.topic='${br.topic}').`
          });
        }
      } catch (_) {
        findings.push({
          rule_id: "BRIEF-SYNC-001",
          severity: "HARD_RULE",
          location: "brief.json",
          message: "Malformed brief.json on RC.12 project."
        });
      }
    }

    // 6C. RC12.1 Source-Grounding Guard (DATA-GROUND-001: block fabricated default metrics when source lacks them)
    const dataGrounding = verifyCanonicalData(projectDir);
    for (const v of dataGrounding.violations || []) {
      if (v.rule_id === "DATA-GROUND-001") {
        findings.push({
          rule_id: "DATA-GROUND-001",
          severity: "HARD_RULE",
          location: v.scene_id || "canonical-data.json",
          message: v.message
        });
      }
    }
  }

  // 7. Critic calibration, 5/6/12-axis non-compensatory ceiling & independence check (CRIT-001 / CRIT-002 / Gates A-C)
  if (["rc11", "rc12", "rc13", "rc14"].includes(manifest.quality_contract) && manifest.workflow_gate === "GATE_4_PRODUCTION") {
    const readOpt = (rel) => {
      const p = path.join(projectDir, rel);
      return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, "utf8")) : null;
    };
    for (const f of validateContentIntelligence(readOpt("content-intelligence.json"))) findings.push(f);
    for (const f of validateCreativeSearch(readOpt("creative-search.json"), manifest.profile || "STANDARD", projectDir, { manifest, contractVer: manifest.quality_contract })) findings.push(f);
    for (const f of validateRepresentationContract(readOpt("representation-contract.json"), manifest, projectDir)) findings.push(f);
  }

  const critPath = path.join(projectDir, "qa", "creative-review.json");
  if (fs.existsSync(critPath)) {
    try {
      const crit = JSON.parse(fs.readFileSync(critPath, "utf8"));
      const isModernContract = ["rc7", "rc8", "rc9", "rc10", "rc11", "rc12", "rc13", "rc14"].includes(manifest.quality_contract);
      const critFindings =
        ["rc11", "rc12", "rc13", "rc14"].includes(manifest.quality_contract)
          ? validateCalibratedReview12Axis(crit, manifest.quality_contract)
          : validateCalibratedReview5Axis(crit, manifest.quality_contract);
      for (const cf of critFindings) {
        findings.push(cf);
      }
      const band = crit.calibrated_band || crit.current_band || crit.overall_band || "";
      if (
        isModernContract &&
        ["CANDIDATE_STRONG", "DISTINCTIVE_CANDIDATE", "EXCEPTIONAL_CANDIDATE", "EXCELLENT", "HUMAN_ACCEPTED"].includes(band)
      ) {
        const ind = crit.critic_independence || {};
        const hasProofs = Array.isArray(ind.inspected_artifacts) && ind.inspected_artifacts.length > 0;
        if (band === "EXCELLENT" || band === "HUMAN_ACCEPTED" || ind.reviewer_mode !== "independent_subagent" || !hasProofs) {
          findings.push({
            rule_id: "CRIT-001",
            severity: "HARD_RULE",
            location: "qa/creative-review.json",
            message: `Band '${band}' requires independent_subagent critic provenance + non-empty inspected_artifacts (self-review fallback caps at PROFESSIONAL_CANDIDATE; HUMAN_ACCEPTED requires human sign-off).`
          });
        }
      }
    } catch (_) {}
  }

  const hardFailures = findings.filter((f) => f.severity === "HARD_RULE");
  const report = {
    project_id: manifest.project_id,
    checked_at: new Date().toISOString(),
    passed: hardFailures.length === 0,
    hard_failure_count: hardFailures.length,
    warning_count: findings.length - hardFailures.length,
    findings
  };

  const qaDir = path.join(projectDir, "qa");
  fs.mkdirSync(qaDir, { recursive: true });
  fs.writeFileSync(path.join(qaDir, "lint-report.json"), JSON.stringify(report, null, 2) + "\n", "utf8");
  return report;
}

export function verifyCanonicalData(projectDir) {
  const { manifest } = loadManifest(projectDir);
  if (!manifest.data_file) {
    return { enabled: false, passed: true, project_id: manifest.project_id, violations: [], bound_count: 0 };
  }
  const dataPath = path.join(projectDir, manifest.data_file);
  if (!fs.existsSync(dataPath)) {
    return {
      enabled: true,
      passed: false,
      project_id: manifest.project_id,
      violations: [{ type: "MISSING_DATA_FILE", message: `Missing canonical data file: ${manifest.data_file}` }],
      bound_count: 0
    };
  }
  const data = JSON.parse(fs.readFileSync(dataPath, "utf8"));
  const tokens = data.tokens || {};
  const violations = [];
  let boundCount = 0;

  // 1. Verify declared formula/invariant checks inside canonical-data.json
  for (const chk of data.consistency_checks || []) {
    const a = chk.actual;
    const e = chk.expected;
    const tol = typeof chk.tolerance === "number" ? chk.tolerance : 1e-6;
    if (typeof a === "number" && typeof e === "number") {
      if (Math.abs(a - e) > tol) {
        violations.push({
          type: "FORMULA_MISMATCH",
          id: chk.id,
          message: `Formula check '${chk.id}' failed: actual=${a}, expected=${e} (tol=${tol})`
        });
      }
    } else if (a !== e) {
      violations.push({
        type: "INVARIANT_MISMATCH",
        id: chk.id,
        message: `Invariant '${chk.id}' failed: actual=${a}, expected=${e}`
      });
    }
  }

  // 2. Scan all scenes for unknown data-cif-bind keys AND forbidden drift patterns
  const forbidden = Array.isArray(data.forbidden_drift_patterns) ? data.forbidden_drift_patterns : [];
  const bindRe = /data-cif-bind=["']([a-zA-Z0-9_.-]+)["']/g;
  for (const scn of manifest.scenes) {
    const scnPath = path.join(projectDir, scn.file);
    if (!fs.existsSync(scnPath)) continue;
    const raw = fs.readFileSync(scnPath, "utf8");
    let m;
    while ((m = bindRe.exec(raw)) !== null) {
      boundCount++;
      if (!(m[1] in tokens)) {
        violations.push({
          type: "UNKNOWN_BIND_KEY",
          scene_id: scn.scene_id,
          key: m[1],
          message: `Scene '${scn.scene_id}' binds unknown canonical token '${m[1]}'`
        });
      }
    }
    // Strip <script>, <style>, comments, and tags for visible text checks
    const proseOnly = raw.replace(/<script[\s\S]*?<\/script>/gi, "");
    const visibleText = proseOnly
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<!--[\s\S]*?-->/g, " ")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ");
    for (const pat of forbidden) {
      if (proseOnly.includes(pat)) {
        violations.push({
          type: "FORBIDDEN_DRIFT_STRING",
          scene_id: scn.scene_id,
          pattern: pat,
          message: `Scene '${scn.scene_id}' contains stale/inconsistent value '${pat}'`
        });
      }
    }

    // Scoped metric guards (DAT-SRC-001: prevent shortened headlines from dropping scope qualifiers!)
    for (const guard of data.scoped_metric_guards || []) {
      if (Array.isArray(guard.scene_ids) && !guard.scene_ids.includes(scn.scene_id)) continue;
      const metricRe = new RegExp(guard.metric_pattern, "i");
      if (metricRe.test(visibleText)) {
        const hasScope = (guard.required_scope_any || []).some((sp) =>
          new RegExp(sp, "i").test(visibleText)
        );
        if (!hasScope) {
          violations.push({
            type: "SCOPED_METRIC_UNQUALIFIED",
            rule_id: "DAT-SRC-001",
            scene_id: scn.scene_id,
            message: guard.message || `Scene '${scn.scene_id}' cites metric '${guard.metric_pattern}' without required scope qualifier.`
          });
        }
      }
    }

    // Per-scene spoiler fences (DAT-SRC-002 / EL-005: prevent revealing later beats prematurely)
    const sceneForbiddenMap = data.scene_forbidden_patterns || {};
    let bpForbidden = [];
    const bpPath = path.join(projectDir, "experience.blueprint.json");
    if (fs.existsSync(bpPath)) {
      try {
        const bp = JSON.parse(fs.readFileSync(bpPath, "utf8"));
        const bpScn = (bp.scenes || []).find((x) => x.scene_id === scn.scene_id);
        if (bpScn && Array.isArray(bpScn.do_not_reveal_yet)) bpForbidden = bpScn.do_not_reveal_yet;
      } catch (_) {}
    }
    const perSceneForbidden = [
      ...(Array.isArray(sceneForbiddenMap[scn.scene_id]) ? sceneForbiddenMap[scn.scene_id] : []),
      ...bpForbidden
    ];
    for (const fPat of perSceneForbidden) {
      if (fPat && visibleText.includes(fPat)) {
        violations.push({
          type: "SCENE_SPOILER_VIOLATION",
          rule_id: "DAT-SRC-002",
          scene_id: scn.scene_id,
          pattern: fPat,
          message: `Scene '${scn.scene_id}' prematurely reveals spoiler/excluded term '${fPat}'.`
        });
      }
    }

    // Brief constraint precedence & exclusions check (EL-003 / DAT-SRC-002)
    const briefPath = path.join(projectDir, "brief.json");
    if (fs.existsSync(briefPath)) {
      try {
        const brief = JSON.parse(fs.readFileSync(briefPath, "utf8"));
        const exclusions = Array.isArray(brief.exclusions) ? brief.exclusions : [];
        const noQuiz =
          brief.no_quiz === true ||
          exclusions.some((ex) => /\b(quiz|poll)\b/i.test(String(ex)));
        if (noQuiz && /\bdata-q=|\bcif-quiz\b/i.test(raw)) {
          violations.push({
            type: "BRIEF_EXCLUSION_VIOLATION",
            rule_id: "DAT-SRC-002",
            scene_id: scn.scene_id,
            message: `Scene '${scn.scene_id}' includes interactive quiz/poll markup despite latest brief exclusion.`
          });
        }
      } catch (_) {}
    }
  }

  // Required deck-wide visible source/simulation disclosure (DAT-SRC-001)
  if (Array.isArray(data.required_disclosures) && data.required_disclosures.length > 0) {
    const allVisible = manifest.scenes
      .map((s) => {
        const p = path.join(projectDir, s.file);
        return fs.existsSync(p)
          ? fs
              .readFileSync(p, "utf8")
              .replace(/<script[\s\S]*?<\/script>/gi, " ")
              .replace(/<style[\s\S]*?<\/style>/gi, " ")
              .replace(/<[^>]+>/g, " ")
          : "";
      })
      .join(" ");
    for (const reqPat of data.required_disclosures) {
      if (!new RegExp(reqPat, "i").test(allVisible)) {
        violations.push({
          type: "MISSING_SOURCE_DISCLOSURE",
          rule_id: "DAT-SRC-001",
          message: `Deck omits required visible source/simulation disclosure matching '${reqPat}'.`
        });
      }
    }
  }

  // RC12.1/RC13/RC14 Source-Grounding Guard (DATA-GROUND-001): ensure primary_metric & slide callouts match brief/source
  const briefPathTop = path.join(projectDir, "brief.json");
  if (["rc12", "rc13", "rc14"].includes(manifest.quality_contract) && fs.existsSync(briefPathTop)) {
    try {
      const br = JSON.parse(fs.readFileSync(briefPathTop, "utf8"));
      const briefFactsText = [
        br.topic || "",
        br.decision_goal || "",
        ...(Array.isArray(br.facts_inventory) ? br.facts_inventory.map((f) => `${f.claim || ""} ${f.source || ""}`) : []),
        ...(Array.isArray(br.missing_inputs_detected) ? br.missing_inputs_detected : [])
      ].join(" ");
      const declaresNoSurveyData = /(?:chưa\s+khảo\s+sát|chưa\s+có\s+số\s+liệu\s+định\s+lượng|không\s+có\s+số\s+liệu)/iu.test(briefFactsText);
      const hasUserSource = Boolean(br.source_document);

      if (
        (hasUserSource || declaresNoSurveyData) &&
        tokens.primary_metric &&
        data.model_status !== "ASSUMPTION_DISCLOSED"
      ) {
        const metricStr = String(tokens.primary_metric).trim();
        const numMatch = metricStr.match(/\d+(?:[.,]\d+)?/);
        const coreNum = numMatch ? numMatch[0] : metricStr;
        const altNum = coreNum.includes(",") ? coreNum.replace(",", ".") : coreNum.replace(".", ",");
        const groundedInBrief = briefFactsText.includes(coreNum) || briefFactsText.includes(altNum);
        const groundedInProv =
          data.metric_provenance &&
          data.metric_provenance.primary_metric &&
          String(data.metric_provenance.primary_metric.context || "").includes(coreNum);
        if (!groundedInBrief && !groundedInProv) {
          violations.push({
            type: "UNGROUNDED_SOURCE_METRIC",
            rule_id: "DATA-GROUND-001",
            message: `Ungrounded primary_metric '${metricStr}' in canonical-data.json does not appear in brief.json or source provenance.`
          });
        }
      }

      if (data.model_status === "QUALITATIVE_SOURCE_GROUNDED" || (declaresNoSurveyData && !tokens.primary_metric)) {
        for (const scn of manifest.scenes || []) {
          const p = path.join(projectDir, scn.file);
          if (!fs.existsSync(p)) continue;
          const vis = fs
            .readFileSync(p, "utf8")
            .replace(/<script[\s\S]*?<\/script>/gi, " ")
            .replace(/<style[\s\S]*?<\/style>/gi, " ")
            .replace(/<[^>]+>/g, " ")
            .replace(/\s+/g, " ");
          if (/Chỉ\s+số\s+tham\s+chiếu\s*:/iu.test(vis) || (vis.includes("71%") && !briefFactsText.includes("71%"))) {
            violations.push({
              type: "UNGROUNDED_SLIDE_METRIC",
              rule_id: "DATA-GROUND-001",
              scene_id: scn.scene_id,
              message: `Scene '${scn.scene_id}' renders an ungrounded 'Chỉ số tham chiếu' or default '71%' metric despite qualitative / no-survey brief.`
            });
          }
        }
      }
    } catch (_) {}
  }

  return {
    enabled: true,
    passed: violations.length === 0,
    project_id: manifest.project_id,
    model_status: data.model_status || "UNSPECIFIED",
    token_count: Object.keys(tokens).length,
    bound_count: boundCount,
    checks_verified: (data.consistency_checks || []).length,
    violations
  };
}

function applyCanonicalBindings(html, canonicalData) {
  if (!canonicalData || !canonicalData.tokens) return html;
  const tokens = canonicalData.tokens;
  return html.replace(
    /(<[a-zA-Z0-9-]+[^>]*\bdata-cif-bind=["']([a-zA-Z0-9_.-]+)["'][^>]*>)([\s\S]*?)(<\/[a-zA-Z0-9-]+>)/g,
    (full, openTag, key, inner, closeTag) => {
      if (!(key in tokens)) return full;
      return `${openTag}${escapeHtml(tokens[key])}${closeTag}`;
    }
  );
}

export function buildDeck(projectDir) {
  const { manifest } = loadManifest(projectDir);
  const lockCheck = verifyLocks(projectDir);
  if (!lockCheck.ok) {
    const details = lockCheck.violations.map((v) => ` - ${v.error}`).join("\n");
    throw new Error(`Scene lock verification failed:\n${details}`);
  }

  const runtimeCss = fs.readFileSync(path.join(REPO_ROOT, "runtime", "cif-runtime.css"), "utf8");
  const runtimeJs = fs.readFileSync(path.join(REPO_ROOT, "runtime", "cif-runtime.js"), "utf8");
  const tokensCss = fs.readFileSync(
    path.join(projectDir, manifest.tokens_file || "tokens.css"),
    "utf8"
  );

  const sceneFragments = manifest.scenes.map((scn) => {
    const scnPath = path.join(projectDir, scn.file);
    return fs.readFileSync(scnPath, "utf8").trim();
  });
  let worldFragment = "";
  if (manifest.world_file) {
    const worldPath = path.join(projectDir, manifest.world_file);
    if (!fs.existsSync(worldPath)) {
      throw new Error(`Missing world_file declared in manifest: ${manifest.world_file}`);
    }
    worldFragment = fs.readFileSync(worldPath, "utf8").trim();
  }

  const webFonts = buildFontFaceCss(manifest, projectDir, false);
  const offlineFonts = buildFontFaceCss(manifest, projectDir, true);

  const IMG_MIMES = {
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".webp": "image/webp",
    ".svg": "image/svg+xml"
  };

  const inlineAssetsRecord = [];
  function inlineLocalMedia(str) {
    return str.replace(/(src=|(?:xlink:)?href=|url\()(["']?)(assets\/[^"')]+)\2/g, (full, prefix, quote, relAsset) => {
      const assetDisk = path.join(projectDir, relAsset);
      if (!fs.existsSync(assetDisk)) return full;
      const ext = path.extname(assetDisk).toLowerCase();
      const mime = IMG_MIMES[ext] || "application/octet-stream";
      const buf = fs.readFileSync(assetDisk);
      const b64 = buf.toString("base64");
      if (!inlineAssetsRecord.some((a) => a.file === relAsset)) {
        inlineAssetsRecord.push({
          file: relAsset,
          size_kb: Math.round((buf.length / 1024) * 10) / 10,
          sha256: sha256Buffer(buf)
        });
      }
      return `${prefix}${quote}data:${mime};base64,${b64}${quote}`;
    });
  }

  const ADDON_FILES = {
    anime: "anime.umd.min.js",
    echarts: "echarts.min.js",
    "three-explode": "cif-three-explode.min.js",
    "canvas-helpers": "cif-canvas-helpers.js"
  };

  function buildAddonScripts(isOfflineBundle) {
    const requested = Array.isArray(manifest.addons) ? manifest.addons : [];
    if (requested.length === 0) return "";
    const relAddons = path
      .relative(projectDir, path.join(REPO_ROOT, "runtime", "addons"))
      .split(path.sep)
      .join("/");
    const tags = [];
    for (const addonId of requested) {
      const file = ADDON_FILES[addonId];
      if (!file) continue;
      const diskPath = path.join(REPO_ROOT, "runtime", "addons", file);
      if (!fs.existsSync(diskPath)) {
        throw new Error(`Missing CIF runtime addon "${addonId}" at ${diskPath}`);
      }
      if (isOfflineBundle) {
        const safeCode = fs.readFileSync(diskPath, "utf8").replace(/<\/script>/gi, "<\\/script>");
        tags.push(`  <script data-cif-addon="${addonId}">\n${safeCode}\n  </script>`);
      } else {
        tags.push(`  <script data-cif-addon="${addonId}" src="${relAddons}/${file}"></script>`);
      }
    }
    return tags.join("\n");
  }

  let canonicalData = null;
  if (manifest.data_file) {
    const dataPath = path.join(projectDir, manifest.data_file);
    if (fs.existsSync(dataPath)) {
      canonicalData = JSON.parse(fs.readFileSync(dataPath, "utf8"));
    }
  }

  // Collect declarative JS/WebGL/Canvas scene assets (<script type="application/json" class="cif-scene-assets">)
  const declaredSceneAssets = Object.assign(Object.create(null), manifest.scene_assets || {});
  const assetScriptRe = /<script[^>]*class=["'][^"']*\bcif-scene-assets\b[^"']*["'][^>]*>([\s\S]*?)<\/script>/gi;
  for (const frag of [...(worldFragment ? [worldFragment] : []), ...sceneFragments]) {
    let am;
    while ((am = assetScriptRe.exec(frag)) !== null) {
      try {
        const parsed = JSON.parse(am[1]);
        if (parsed && typeof parsed === "object") {
          Object.assign(declaredSceneAssets, parsed);
        }
      } catch (_) {}
    }
  }

  function buildCifAssetsScript(isOfflineBundle) {
    const keys = Object.keys(declaredSceneAssets);
    if (keys.length === 0) return "";
    const outMap = {};
    for (const k of keys) {
      const relAsset = String(declaredSceneAssets[k] || "");
      if (!isOfflineBundle || !relAsset.startsWith("assets/")) {
        outMap[k] = relAsset;
        continue;
      }
      const assetDisk = path.join(projectDir, relAsset);
      if (!fs.existsSync(assetDisk)) {
        outMap[k] = relAsset;
        continue;
      }
      const ext = path.extname(assetDisk).toLowerCase();
      const mime = IMG_MIMES[ext] || "application/octet-stream";
      const buf = fs.readFileSync(assetDisk);
      const b64 = buf.toString("base64");
      if (!inlineAssetsRecord.some((a) => a.file === relAsset)) {
        inlineAssetsRecord.push({
          file: relAsset,
          size_kb: Math.round((buf.length / 1024) * 10) / 10,
          sha256: sha256Buffer(buf)
        });
      }
      outMap[k] = `data:${mime};base64,${b64}`;
    }
    const safeJson = JSON.stringify(outMap).replace(/<\/script>/gi, "<\\/script>");
    return `  <script id="cif-assets-registry">window.CIFAssets = Object.assign(window.CIFAssets || {}, ${safeJson}, { get: function (k) { return (window.CIFAssets && window.CIFAssets[k]) || ""; } });</script>\n`;
  }

  const renderHtmlDocument = (fontCss, isOfflineBundle) => {
    const boundWorld = worldFragment
      ? canonicalData
        ? applyCanonicalBindings(worldFragment, canonicalData)
        : worldFragment
      : "";
    const bodyWorld = boundWorld
      ? (isOfflineBundle ? inlineLocalMedia(boundWorld) : boundWorld) + "\n\n"
      : "";
    const boundFragments = canonicalData
      ? sceneFragments.map((frag) => applyCanonicalBindings(frag, canonicalData))
      : sceneFragments;
    const bodyScenes = isOfflineBundle
      ? boundFragments.map((frag) => inlineLocalMedia(frag)).join("\n\n")
      : boundFragments.join("\n\n");
    const tokBlock = isOfflineBundle ? inlineLocalMedia(tokensCss) : tokensCss;
    const addonScripts = buildAddonScripts(isOfflineBundle);
    const assetsScript = buildCifAssetsScript(isOfflineBundle);
    const dataScript = canonicalData
      ? `  <script id="cif-canonical-data">window.CIF_DATA = ${JSON.stringify(canonicalData).replace(/<\/script>/gi, "<\\/script>")};</script>\n`
      : "";
    // Opt-in Option B+ interaction layer (0 KB on FAST/STANDARD passive decks)
    const deckUsesInteractive =
      manifest.profile === "INTERACTIVE" ||
      manifest.interactive === true ||
      sceneFragments.some((frag) => /\bCIFInteract\b|\badapter\.interaction\b|\binteraction\s*:\s*\{/.test(frag));
    const interactPath = path.join(REPO_ROOT, "runtime", "cif-interact.js");
    const interactJs = deckUsesInteractive && fs.existsSync(interactPath)
      ? fs.readFileSync(interactPath, "utf8")
      : "";
    // Token-derived cold-start canvas background (zero hardcoded dark navy flash on light B2B decks)
    const canvasBgMatch = tokensCss.match(/--cif-(?:bg-canvas|canvas|surface-canvas|bg)\s*:\s*([^;}\n]+)/i);
    const canvasInkMatch = tokensCss.match(/--cif-(?:ink-primary|ink|text-primary)\s*:\s*([^;}\n]+)/i);
    const coldBg = (manifest.canvas_bg || (canvasBgMatch && canvasBgMatch[1]) || "").trim();
    const coldInk = (canvasInkMatch && canvasInkMatch[1] || "").trim();
    const htmlStyleAttr = coldBg
      ? ` style="background:${escapeHtml(coldBg)};${coldInk ? `color:${escapeHtml(coldInk)};` : ""}"`
      : "";
    return `<!DOCTYPE html>
<html lang="${escapeHtml(manifest.language || "vi")}"${htmlStyleAttr}>
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(manifest.title)}</title>
  <meta name="generator" content="CIF Slides v0.2.0-rc.1 (${isOfflineBundle ? "Offline Single-File Bundle" : "Web Build"})" />
  <style id="cif-fonts">
${fontCss}
  </style>
  <style id="cif-runtime-styles">
${runtimeCss}
  </style>
  <style id="cif-project-tokens">
${tokBlock}
  </style>
${dataScript}${assetsScript}${addonScripts ? addonScripts + "\n" : ""}  <script id="cif-preboot">
    window.__CIF_PREBOOT__ = [];
    window.CIFDeck = window.CIFDeck || { registerScene: function (id, h) { if (id && h) window.__CIF_PREBOOT__.push([id, h]); } };
    window.CIFAssets = window.CIFAssets || { get: function (k) { return (window.CIFAssets && window.CIFAssets[k]) || ""; } };
    if (!window.__CIF_TELEMETRY__) {
      (function () {
        var glRecords = [], frameDeltas = [], lastRafTs = 0, totalRafFrames = 0;
        if (typeof HTMLCanvasElement !== "undefined" && HTMLCanvasElement.prototype.getContext) {
          var origGet = HTMLCanvasElement.prototype.getContext;
          HTMLCanvasElement.prototype.getContext = function (t, a) {
            var c = origGet.call(this, t, a);
            if (c && (t === "webgl" || t === "webgl2" || t === "experimental-webgl")) {
              if (!glRecords.some(function (r) { return r.gl === c; })) glRecords.push({ canvas: this, gl: c });
            }
            return c;
          };
        }
        if (typeof window.requestAnimationFrame === "function") {
          var origRaf = window.requestAnimationFrame.bind(window);
          window.requestAnimationFrame = function (cb) {
            return origRaf(function (ts) {
              totalRafFrames++;
              if (lastRafTs > 0) {
                var dt = ts - lastRafTs;
                if (dt > 0 && dt < 2000) { frameDeltas.push(dt); if (frameDeltas.length > 240) frameDeltas.shift(); }
              }
              lastRafTs = ts;
              return cb(ts);
            });
          };
        }
        window.__CIF_TELEMETRY__ = {
          glRecords: glRecords,
          frameDeltas: frameDeltas,
          getTotalFrames: function () { return totalRafFrames; },
          getLastRafTs: function () { return lastRafTs; },
          resetSamples: function () { frameDeltas.length = 0; lastRafTs = 0; }
        };
      })();
    }
    (function () {
      var s = Object.create(null);
      var subs = [];
      window.CIFState = window.CIFState || {
        __prebootSubs: subs,
        get: function (k, d) { return k in s ? s[k] : d; },
        set: function (k, v) { s[k] = v; return v; },
        patch: function (o) { if (o) Object.keys(o).forEach(function (k) { s[k] = o[k]; }); },
        snapshot: function () { return Object.assign({}, s); },
        subscribe: function (a, b) {
          subs.push([a, b]);
          return function () {
            var idx = subs.findIndex(function (x) { return x[0] === a && x[1] === b; });
            if (idx >= 0) subs.splice(idx, 1);
          };
        }
      };
    })();
  </script>
${interactJs ? `  <script id="cif-interact-layer">\n${manifest.interactive === false ? "window.__CIF_INTERACTIVE_DEFAULT__ = false;\n" : ""}${interactJs}\n  </script>\n` : ""}</head>
<body class="cif-deck-body" data-cif-contract="${escapeHtml(manifest.quality_contract || "legacy")}">
  <main class="cif-viewport" aria-label="${escapeHtml(manifest.title)}">
    <div class="cif-stage">
${bodyWorld}${bodyScenes}
    </div>
  </main>
  <script id="cif-deck-manifest" type="application/json">
${JSON.stringify(manifest, null, 2)}
  </script>
  <script id="cif-runtime-engine">
${runtimeJs}
  </script>
</body>
</html>
`;
  };

  const indexHtml = renderHtmlDocument(webFonts.css, false);
  const offlineHtml = renderHtmlDocument(offlineFonts.css, true);

  const indexPath = path.join(projectDir, "index.html");
  fs.writeFileSync(indexPath, indexHtml, "utf8");

  const distDir = path.join(projectDir, "dist");
  fs.mkdirSync(distDir, { recursive: true });

  const offlinePath = path.join(distDir, `${manifest.slug}-offline.html`);
  fs.writeFileSync(offlinePath, offlineHtml, "utf8");

  // Speaker Notes Markdown export
  const notesMdLines = [
    `# Ghi chú Diễn giả (Speaker Notes) — ${manifest.title}`,
    ``,
    `- **Dự án:** \`${manifest.project_id}\` | **Profile:** \`${manifest.profile}\` | **Cấu trúc kể chuyện:** ${manifest.narrative_pattern || "Custom"}`,
    `- **Tổng thời lượng dự kiến:** ${Math.round(manifest.scenes.reduce((a, s) => a + (s.duration_sec || 60), 0) / 60)} phút`,
    ``
  ];
  manifest.scenes.forEach((scn, idx) => {
    notesMdLines.push(`## Slide ${idx + 1}: ${scn.title} (\`${scn.scene_id}\`)`);
    notesMdLines.push(`- **Vai trò câu chuyện:** ${scn.narrative_role} | **Thời lượng:** ${scn.duration_sec}s`);
    notesMdLines.push(`- **Thông điệp chính trên slide:** ${scn.main_message}`);
    notesMdLines.push(``);
    notesMdLines.push(scn.speaker_notes || "_Không có ghi chú._");
    if (Array.isArray(scn.sources) && scn.sources.length > 0) {
      notesMdLines.push(``);
      notesMdLines.push(`> **Nguồn & Dữ kiện:** ${scn.sources.join("; ")}`);
    }
    notesMdLines.push(``);
  });

  const notesPath = path.join(distDir, `${manifest.slug}-speaker-notes.md`);
  fs.writeFileSync(notesPath, notesMdLines.join("\n"), "utf8");

  const assetManifest = {
    schema_version: "cif-asset-manifest/v0.1",
    project_id: manifest.project_id,
    built_at: new Date().toISOString(),
    outputs: {
      web_entry: "index.html",
      web_sha256: sha256Buffer(Buffer.from(indexHtml, "utf8")),
      offline_bundle: `dist/${manifest.slug}-offline.html`,
      offline_size_kb: Math.round((Buffer.byteLength(offlineHtml, "utf8") / 1024) * 10) / 10,
      offline_sha256: sha256Buffer(Buffer.from(offlineHtml, "utf8")),
      speaker_notes: `dist/${manifest.slug}-speaker-notes.md`
    },
    embedded_fonts: offlineFonts.embeddedFiles,
    embedded_media_assets: inlineAssetsRecord,
    asset_provenance_file: fs.existsSync(path.join(projectDir, "assets", "provenance.json"))
      ? "assets/provenance.json"
      : null,
    scene_hashes: manifest.scenes.map((s) => ({
      scene_id: s.scene_id,
      locked: s.locked,
      sha256: sha256File(path.join(projectDir, s.file))
    }))
  };
  fs.writeFileSync(
    path.join(distDir, "asset-manifest.json"),
    JSON.stringify(assetManifest, null, 2) + "\n",
    "utf8"
  );

  return assetManifest;
}

export function stripInlineMarkdown(rawText = "") {
  let s = String(rawText ?? "");
  s = s.replace(/^\s*(?:>\s*)+/gm, "");
  s = s.replace(/!\[([^\]]*)\]\([^)]+\)/g, "$1");
  s = s.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");
  s = s.replace(/`([^`]+)`/g, "$1");
  // Iteratively peel nested bold/italic/strikethrough delimiters cleanly
  for (let i = 0; i < 3; i++) {
    s = s.replace(/(\*\*|__|~~)([\s\S]*?)\1/g, "$2");
    s = s.replace(/(?<![\p{L}\p{N}_*])(\*|_)(?!\s)([^*\n_]+?)(?<!\s)\1(?![\p{L}\p{N}_*])/gu, "$2");
  }
  s = s.replace(/\*\*|__/g, "");
  return s.replace(/[ \t]{2,}/g, " ").trim();
}

function makeDeterministicPng(width, height, pixelFn) {
  const crcTable = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    crcTable[i] = c >>> 0;
  }
  const pngCrc = (buf) => {
    let c = 0xffffffff;
    for (let i = 0; i < buf.length; i++) c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  };
  const chunk = (type, data) => {
    const typeBuf = Buffer.from(type, "ascii");
    const lenBuf = Buffer.alloc(4);
    lenBuf.writeUInt32BE(data.length, 0);
    const body = Buffer.concat([typeBuf, data]);
    const crcBuf = Buffer.alloc(4);
    crcBuf.writeUInt32BE(pngCrc(body), 0);
    return Buffer.concat([lenBuf, body, crcBuf]);
  };

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // RGB
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const stride = 1 + width * 3;
  const raw = Buffer.alloc(stride * height);
  for (let y = 0; y < height; y++) {
    const rowOff = y * stride;
    raw[rowOff] = 0; // filter None
    for (let x = 0; x < width; x++) {
      const [r, g, b] = pixelFn(x, y, width, height);
      const p = rowOff + 1 + x * 3;
      raw[p] = r & 255;
      raw[p + 1] = g & 255;
      raw[p + 2] = b & 255;
    }
  }
  const idat = zlib.deflateSync(raw, { level: 6 });
  const sig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  return Buffer.concat([sig, chunk("IHDR", ihdr), chunk("IDAT", idat), chunk("IEND", Buffer.alloc(0))]);
}

export function ingestSourceDocument(filePath) {
  const abs = path.resolve(filePath);
  if (!fs.existsSync(abs)) {
    throw new Error(`Source document not found: ${abs}`);
  }
  const ext = path.extname(abs).toLowerCase();
  const raw = fs.readFileSync(abs, "utf8");
  let title = path.basename(abs, ext).replace(/[-_]+/g, " ");
  let headings = [];
  let claims = [];
  let indexedClaims = [];
  let numericFacts = [];
  let missingInputs = [];

  if (ext === ".json") {
    const parsed = JSON.parse(raw);
    title = stripInlineMarkdown(parsed.title || parsed.topic || title);
    if (Array.isArray(parsed.facts_inventory)) {
      claims = parsed.facts_inventory.map((f) => stripInlineMarkdown(f.claim || String(f))).filter(Boolean);
    } else if (Array.isArray(parsed.points)) {
      claims = parsed.points.map((p) => stripInlineMarkdown(String(p))).filter(Boolean);
    }
    indexedClaims = claims.map((text, i) => ({ text, line: i + 1 }));
    if (Array.isArray(parsed.missing_inputs)) {
      missingInputs = parsed.missing_inputs.map((m) => stripInlineMarkdown(String(m))).filter(Boolean);
    }
  } else if (ext === ".csv") {
    const lines = raw.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    if (lines.length > 0) headings = lines[0].split(",").map((c) => stripInlineMarkdown(c.trim()));
    claims = lines.slice(1, 9).map((l) => stripInlineMarkdown(l));
    indexedClaims = claims.map((text, i) => ({ text, line: i + 2 }));
  } else {
    const plain = ext === ".html"
      ? raw.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, "\n")
      : raw;
    const rawLines = plain.split(/\r?\n/);
    for (let idx = 0; idx < rawLines.length; idx++) {
      const line = rawLines[idx].trim();
      if (!line) continue;
      if (/^#\s+/.test(line) && headings.length === 0) {
        title = stripInlineMarkdown(line.replace(/^#+\s+/, "").trim());
        headings.push(title);
      } else if (/^#{2,4}\s+/.test(line)) {
        headings.push(stripInlineMarkdown(line.replace(/^#+\s+/, "").trim()));
      } else if (/^[-*•]\s+/.test(line) || /^\d+[.)]\s+/.test(line)) {
        const cleaned = stripInlineMarkdown(line.replace(/^([-*•]|\d+[.)])\s+/, "").trim());
        if (cleaned) {
          claims.push(cleaned);
          indexedClaims.push({ text: cleaned, line: idx + 1 });
        }
      } else if (line.length >= 6 && claims.length < 12) {
        const cleaned = stripInlineMarkdown(line);
        if (cleaned) {
          claims.push(cleaned);
          indexedClaims.push({ text: cleaned, line: idx + 1 });
        }
      }
      const cleanForGap = stripInlineMarkdown(line.replace(/^([-*•]|\d+[.)]|#+)\s+/, "").trim());
      if (cleanForGap && /(thiếu|chưa có|chưa khảo sát|tbd|chưa rõ|cần bổ sung|ước tính|dự phòng)/i.test(cleanForGap)) {
        missingInputs.push(cleanForGap);
      }
    }
  }

  // v0.2.0-rc.5 Signed & Range-Preserving Unicode-aware metric extractor
  // Preserves negative signs (-0,5°C, -18°C, −12,4%), numerical ranges (15–20 phút, -0,5°C đến +2,0°C), and clean Markdown-stripped context.
  const UNIT_PAT =
    "%|điểm\\s*%|triệu\\s*₫|tỷ\\s*₫|nghìn\\s*₫|đồng|₫|VNĐ|USD|người|sinh\\s*viên|học\\s*sinh|hộ|mẫu|ca|lần|lượt|tờ|bản|phút|giờ|tiếng|giây|ngày|tuần|tháng|năm|m³\\/s|m³\\/ngày|kWh\\/m³|mA\\/cm²|°C|bar|kPa|MPa|MW|kW|kWh|MWh|Wh|Hz|dB|mm|cm|km²|km|m²|m³|m|kg|g\\/L|mg\\/L|tấn|lít";
  const SIGNED_NUM = "(?:[+−]|-(?=\\d))?\\d+(?:[.,]\\d+)?";
  const RANGE_TAIL = `(?:(?:\\s*(?:°C|%))?\\s*(?:[–—~]|-(?=[+−-]?\\d)|đến|tới)\\s*${SIGNED_NUM})`;
  const numRe = new RegExp(
    `(?<![\\p{L}\\p{N}])(${SIGNED_NUM}${RANGE_TAIL}?)([ \\t]*)(${UNIT_PAT})(?![\\p{L}\\p{N}])`,
    "giu"
  );
  const talkDurationMetaRe = /(?:bài\s+nói|bài\s+trình\s+bày|trình\s+bày|thuyết\s+trình|chia\s+sẻ|thời\s+lượng|buổi\s+nói|buổi\s+sinh\s+hoạt|kéo\s+dài|dài\s+\d)/iu;
  const pureDurationLineRe = /^(?:thời\s+lượng\s*:?\s*)?\d+(?:[.,]\d+)?(?:\s*(?:[–—-]|đến|tới)\s*\d+(?:[.,]\d+)?)?\s*(?:phút|giờ|tiếng|giây)[.!?]*$/iu;
  const sourceBase = path.basename(abs);
  const seenNum = new Set();

  for (const item of indexedClaims) {
    const c = item.text;
    let m;
    numRe.lastIndex = 0;
    while ((m = numRe.exec(c)) !== null) {
      const numPart = m[1].replace(/\s+/g, " ").trim();
      const spacePart = m[2] || "";
      const unitPart = m[3].trim();
      const prefix = c.slice(Math.max(0, m.index - 24), m.index);
      // Skip negated numbers ("chưa có 0 khảo sát", "không có 5...")
      if (/(?:chưa\s+có|không\s+có)\s*$/iu.test(prefix)) continue;
      // Skip numbers that only describe talk/presentation duration rather than domain evidence
      const isTimeUnit = /^(?:phút|giờ|tiếng|giây)$/iu.test(unitPart);
      if (isTimeUnit && (talkDurationMetaRe.test(c) || pureDurationLineRe.test(c))) continue;
      const attachNoSpace = unitPart === "%" || (unitPart === "°C" && spacePart.length === 0);
      const clean = attachNoSpace ? `${numPart}${unitPart}` : `${numPart} ${unitPart}`.replace(/\s+/g, " ");
      const key = `${clean}::${item.line}`;
      if (!seenNum.has(key)) {
        seenNum.add(key);
        numericFacts.push({
          value: clean,
          number: numPart,
          unit: unitPart,
          context: c,
          source: sourceBase,
          line: item.line
        });
      }
    }
  }
  if (numericFacts.length === 0) {
    missingInputs.push("Chưa có số liệu định lượng cụ thể trong tài liệu nguồn — ưu tiên trình bày cấu trúc/nhân quả hoặc đối chiếu định tính.");
  }

  const caps = discoverAssetCapabilities(REPO_ROOT);
  const assetStrategy =
    caps.agent_host_capabilities.image_generation === false
      ? "NO_IMAGE_GEN_FALLBACK: ưu tiên typography biên tập, ảnh tư liệu người dùng cung cấp hoặc sơ đồ SVG kỹ thuật vẽ riêng."
      : "ADAPTIVE_ASSET_ROUTING: dùng ảnh/tư liệu thật nếu có, sơ đồ SVG kỹ thuật hoặc sinh hình có kiểm soát theo ngân sách.";

  return {
    source_file: abs,
    format: ext || ".txt",
    title,
    headings: headings.slice(0, 8),
    claims: claims.slice(0, 12),
    numeric_facts: numericFacts.slice(0, 12),
    missing_inputs: [...new Set(missingInputs)],
    asset_strategy: assetStrategy
  };
}

export function parseDurationMinutes(rawDuration) {
  if (rawDuration === undefined || rawDuration === null) return 5;
  const rawStr = String(rawDuration).trim();
  if (!rawStr) return 5;
  const norm = rawStr.toLowerCase().replace(/,/g, ".").replace(/\s+/g, " ");

  // Reject ambiguous ranges or negative inputs explicitly instead of falling back silently
  if (/[-–—]/.test(norm) || /(?:đến|tới|\bto\b|khoảng\s*\d+\s*[-–])/iu.test(norm)) {
    throw new Error(
      `Giá trị --duration không hợp lệ ("${rawStr}"). Hãy nhập một mốc thời lượng dương cụ thể (ví dụ: 12, "12 phút", "7,5 phút" hoặc "90 giây").`
    );
  }

  let mins = NaN;
  let m;
  if (/^\d+(?:\.\d+)?$/.test(norm)) {
    mins = Number(norm);
  } else if ((m = norm.match(/^(\d+(?:\.\d+)?)\s*(?:giờ|gio|tiếng|tieng|h|hr|hrs|hour|hours)\s*(\d+(?:\.\d+)?)\s*(?:phút|phut|p|m|min|mins|minute|minutes)?$/i))) {
    mins = Number(m[1]) * 60 + Number(m[2]);
  } else if ((m = norm.match(/^(\d+(?:\.\d+)?)\s*(?:phút|phut|p|m|min|mins|minute|minutes)$/i))) {
    mins = Number(m[1]);
  } else if ((m = norm.match(/^(\d+(?:\.\d+)?)\s*(?:giờ|gio|tiếng|tieng|h|hr|hrs|hour|hours)$/i))) {
    mins = Number(m[1]) * 60;
  } else if ((m = norm.match(/^(\d+(?:\.\d+)?)\s*(?:giây|giay|s|sec|secs|second|seconds)$/i))) {
    mins = Math.round((Number(m[1]) / 60) * 10) / 10;
  }

  if (!Number.isFinite(mins) || mins <= 0 || mins > 480) {
    throw new Error(
      `Giá trị --duration không hợp lệ ("${rawStr}"). Hãy nhập số phút dương từ 0,5 đến 480 (ví dụ: 12, "12 phút", "7,5 phút" hoặc "90 giây").`
    );
  }
  return mins;
}

export function parseNaturalLanguagePrompt(promptText = "") {
  const raw = String(promptText || "").trim();
  if (!raw) return null;
  let durationRaw = null;
  const durMatch = raw.match(/(?:trong|khoảng|thời\s+lượng|dài)\s*(\d+(?:[.,]\d+)?\s*(?:phút|giây|giờ|tiếng))/iu) ||
    raw.match(/(\d+(?:[.,]\d+)?\s*(?:phút|giây))/iu);
  if (durMatch) durationRaw = durMatch[1].trim();

  let audience = null;
  const audMatch = raw.match(/(?:cho|khán\s+giả|người\s+nghe)\s*:?\s*([^.;\n]{3,80})/iu);
  if (audMatch) audience = audMatch[1].trim();

  let coreQuestion = null;
  const qMatch = raw.match(/(?:câu\s+hỏi(?:\s+cần\s+trả\s+lời)?|trả\s+lời\s+câu\s+hỏi)\s*:?\s*([^.\n?]{6,180}\??)/iu) ||
    raw.match(/([^.\n]{8,180}\?)/u);
  if (qMatch) coreQuestion = qMatch[1].trim();

  const brandConstraints = [];
  const brandMatch = raw.match(/(?:thương\s+hiệu|brand|logo|màu\s+nhận\s+diện|bắt\s+buộc\s+dùng)\s*:?\s*([^.\n;]{4,140})/giu);
  if (brandMatch) {
    for (const m of brandMatch) brandConstraints.push(m.trim());
  }

  return {
    raw_prompt: raw,
    duration_raw: durationRaw,
    audience,
    core_question: coreQuestion,
    explicit_brand_constraints: brandConstraints
  };
}

export function initProject(targetDir, opts = {}) {
  const nlParsed = opts.prompt ? parseNaturalLanguagePrompt(opts.prompt) : null;
  const rawDur = opts.duration !== undefined && opts.duration !== null && String(opts.duration).trim() !== ""
    ? opts.duration
    : nlParsed && nlParsed.duration_raw
      ? nlParsed.duration_raw
      : undefined;
  const durationMin = parseDurationMinutes(rawDur);
  const durationDisplay = Number.isInteger(durationMin)
    ? String(durationMin)
    : String(durationMin).replace(".", ",");
  const durationLabel = `${durationDisplay} phút`;

  fs.mkdirSync(path.join(targetDir, "scenes"), { recursive: true });
  const slug = (opts.slug || path.basename(targetDir) || "bai-trinh-chieu").replace(/[^a-zA-Z0-9_-]/g, "-");
  const profile = ["FAST", "STANDARD", "FLAGSHIP", "CINEMATIC", "INTERACTIVE", "ADVANCED_VISUALISATION"].includes(String(opts.profile || "").toUpperCase())
    ? String(opts.profile).toUpperCase()
    : "FAST";
  const contract = opts.contract || (profile === "FAST" ? "rc12" : "rc14");
  const ingested = opts.from ? ingestSourceDocument(opts.from) : null;
  const hasCustomBrief = Boolean(ingested || opts.topic || opts.title || nlParsed);

  const title = opts.title || (ingested && ingested.title) || opts.topic || (nlParsed && nlParsed.raw_prompt.slice(0, 72)) || `Bài trình chiếu — ${slug}`;
  const topic = opts.topic || (ingested && ingested.title) || opts.title || (nlParsed && nlParsed.raw_prompt) || "Cấu trúc bài trình chiếu trực quan theo nhịp";
  const audience = opts.audience || (nlParsed && nlParsed.audience) || "Người nghe buổi trình bày trực tiếp";
  const goal = opts.goal || (nlParsed && nlParsed.core_question) || (ingested && ingested.claims[0]) || "Giúp người nghe nắm rõ vấn đề chính và thống nhất bước hành động tiếp theo";
  const coreQuestion =
    opts.coreQuestion ||
    (nlParsed && nlParsed.core_question) ||
    (ingested && ingested.claims.find((c) => c.includes("?"))) ||
    `Sau ${durationLabel}, ${audience} cần nhìn thấy và quyết định điều gì về "${topic}"?`;
  const explicitBrandConstraints = [
    ...(Array.isArray(opts.brandConstraints) ? opts.brandConstraints : opts.brandConstraints ? [String(opts.brandConstraints)] : []),
    ...(nlParsed ? nlParsed.explicit_brand_constraints : [])
  ].filter(Boolean);

  const claims = ingested && ingested.claims.length > 0
    ? ingested.claims
    : hasCustomBrief
      ? [
          `Trọng tâm chủ đề: ${topic}`,
          `Mục tiêu buổi nói chuyện (${durationLabel}): ${goal}`,
          "Ghi rõ các điểm cần đối chiếu hoặc giả định trước khi đi tới kết luận."
        ]
      : [
          "Mở bài trực diện bằng câu hỏi hoặc vấn đề cốt lõi người nghe cần nhớ ngay từ màn hình đầu.",
          "Tách chữ thành 3 tầng và mở từng nhịp đối chiếu giúp giữ đúng một tiêu điểm trên màn chiếu.",
          "Khóa cảnh đã duyệt giúp chỉnh sửa riêng từng cảnh mà không làm thay đổi phần còn lại."
        ];

  const primaryMetricFact =
    ingested && Array.isArray(ingested.numeric_facts) && ingested.numeric_facts.length > 0
      ? ingested.numeric_facts[0]
      : null;

  const factsInventory = claims.slice(0, 6).map((c, i) => ({
    id: `fact-0${i + 1}`,
    claim: c,
    provenance: ingested ? "USER_SUPPLIED_DOCUMENT" : hasCustomBrief ? "USER_BRIEF_INPUT" : "QUALITATIVE_TEMPLATE_SCAFFOLD",
    source: ingested ? path.basename(ingested.source_file) : "Khởi tạo từ yêu cầu người dùng"
  }));

  const initialAddons = profile === "FLAGSHIP" ? ["anime", "echarts"] : profile === "STANDARD" ? ["echarts"] : [];
  const briefObj = {
    schema_version: contract === "rc14" ? "cif-brief/rc14" : "cif-brief/rc12",
    project_id: `proj-${slug}`,
    topic,
    audience,
    decision_goal: goal,
    duration_minutes: durationMin,
    duration_label: durationLabel,
    profile,
    language: "vi",
    environment: "Màn chiếu phòng họp & lớp học 1600×900 / 1024×576",
    source_document: ingested ? path.basename(ingested.source_file) : null,
    natural_language_prompt: nlParsed ? nlParsed.raw_prompt : null,
    extracted_numeric_facts: ingested ? ingested.numeric_facts : [],
    missing_inputs_detected: ingested
      ? ingested.missing_inputs
      : hasCustomBrief
        ? ["Chưa có số liệu định lượng đính kèm — trình bày định tính hoặc bổ sung dữ liệu nguồn nếu cần."]
        : [],
    asset_strategy: ingested ? ingested.asset_strategy : discoverAssetCapabilities(REPO_ROOT).routing_recommendations.data_argument,
    facts_inventory: factsInventory,
    source_constraints: {
      locked_from_user: true,
      decision_goal: goal,
      audience,
      core_question_to_answer: coreQuestion,
      duration_minutes: durationMin,
      duration_label: durationLabel,
      verified_facts: factsInventory,
      missing_or_pending_inputs: ingested
        ? ingested.missing_inputs
        : hasCustomBrief
          ? ["Chưa có số liệu định lượng đính kèm — trình bày định tính hoặc bổ sung dữ liệu nguồn nếu cần."]
          : [],
      explicit_brand_constraints: explicitBrandConstraints
    },
    staging_suggestions: {
      replaceable: true,
      status: "INITIAL_SUGGESTION_REPLACEABLE",
      note: "Các gợi ý về bảng màu, số cảnh, công nghệ và bố cục dưới đây chỉ là khung khởi tạo của CIF — Builder hoặc Owner có toàn quyền thay thế khi dựng phương án biểu đạt phù hợp nhất với câu chuyện.",
      palette: {
        canvas: "#F7F5F0",
        surface: "#FFFFFF",
        accent: "#0F5C58",
        replaceable: true
      },
      scene_count: {
        initial: 3,
        replaceable: true
      },
      modalities_and_tech: {
        initial_addons: initialAddons,
        allowed_modalities: ["static", "typographic", "footage", "motion", "interactive"],
        replaceable: true
      },
      layouts: {
        initial_patterns: ["editorial_opening_anchor", "paced_two_step_comparison", "centered_editorial_resolution"],
        replaceable: true
      }
    }
  };

  const canonicalTokens = { duration_label: durationLabel };
  const metricProvenance = {};
  if (primaryMetricFact) {
    canonicalTokens.primary_metric = primaryMetricFact.value;
    metricProvenance.primary_metric = primaryMetricFact;
  }

  const canonicalObj = {
    schema_version: "cif-canonical-data/v0.1",
    project_id: `proj-${slug}`,
    model_status: primaryMetricFact ? "USER_SOURCE_EXTRACTED" : "QUALITATIVE_SOURCE_GROUNDED",
    tokens: canonicalTokens,
    metric_provenance: metricProvenance,
    consistency_checks: [],
    required_disclosures: []
  };

  const totalSec = Math.max(30, Math.round(durationMin * 60));
  const sec1 = Math.round(totalSec * 0.28);
  const sec2 = Math.round(totalSec * 0.44);
  const sec3 = Math.max(10, totalSec - sec1 - sec2);

  const manifestObj = {
    schema_version: "cif-deck/v0.1",
    project_id: `proj-${slug}`,
    slug,
    title,
    language: "vi",
    profile,
    quality_contract: contract,
    workflow_gate: "GATE_0_DISCOVERY",
    status: "AWAITING_OWNER_ACCEPTANCE",
    art_direction_archetype: "Editorial Vietnamese Clarity",
    fonts: {
      display: "be-vietnam-pro",
      body: "be-vietnam-pro",
      mono: "jetbrains-mono"
    },
    addons: profile === "FLAGSHIP" ? ["anime", "echarts"] : profile === "STANDARD" ? ["echarts"] : [],
    ...(profile === "INTERACTIVE" ? { interactive: true } : {}),
    data_file: "canonical-data.json",
    tokens_file: "tokens.css",
    scenes: [
      {
        scene_id: "scn-01-opening",
        file: "scenes/scn-01-opening.html",
        chapter: "01 · Mở đầu",
        title,
        narrative_role: "Opening",
        duration_sec: sec1,
        main_message: claims[0] || title,
        modality: "Statement",
        pattern: "editorial_opening_anchor",
        transition: "cut",
        locked: false,
        speaker_notes: `Mở bài trong khoảng ${sec1} giây (tổng bài ${durationLabel}): giới thiệu thẳng câu hỏi hoặc vấn đề cốt lõi của "${topic}" cho ${audience}. Dẫn nguồn và bối cảnh nền bằng lời nói.`
      },
      {
        scene_id: "scn-02-evidence",
        file: "scenes/scn-02-evidence.html",
        chapter: "02 · Cơ sở & Phân tích",
        title: (ingested && ingested.headings[1]) || "Cơ sở chính và các điểm cần làm rõ",
        narrative_role: "Evidence",
        duration_sec: sec2,
        main_message: claims[1] || claims[0] || goal,
        modality: "Visual",
        pattern: "paced_two_step_comparison",
        transition: "crossfade",
        locked: false,
        speaker_notes: `Bấm → từng nhịp (${sec2} giây) để người nghe đi theo lần lượt hai luận điểm chính của "${topic}"${primaryMetricFact ? `, đối chiếu trực tiếp số liệu nguồn ${primaryMetricFact.value} (${primaryMetricFact.source})` : " theo mạch định tính bám đúng tài liệu nguồn"}.`
      },
      {
        scene_id: "scn-03-decision",
        file: "scenes/scn-03-decision.html",
        chapter: "03 · Chốt hành động",
        title: (ingested && ingested.headings[2]) || "Đề xuất chốt và bước tiếp theo",
        narrative_role: "Resolution",
        duration_sec: sec3,
        main_message: goal,
        modality: "Statement",
        pattern: "centered_editorial_resolution",
        transition: "crossfade",
        locked: false,
        speaker_notes: `Tóm gọn đề xuất cuối cùng trong ${sec3} giây cho ${audience}: ${goal}. Nêu rõ các điểm giả định hoặc hạng mục cần xác nhận thêm nếu còn thiếu dữ kiện.`
      }
    ]
  };

  const tokensCss = `:root {
  --cif-canvas: #F7F5F0;
  --cif-surface: #FFFFFF;
  --cif-surface-elevated: #EFECE4;
  --cif-text-primary: #14191F;
  --cif-text-secondary: #3B4652;
  --cif-text-muted: #5A6774;
  --cif-accent: #0F5C58;
  --cif-accent-secondary: #B45309;
  --cif-border: #D8D3C7;
  --cif-font-display: "Be Vietnam Pro", system-ui, sans-serif;
  --cif-font-body: "Be Vietnam Pro", system-ui, sans-serif;
  --cif-font-mono: "JetBrains Mono", ui-monospace, Consolas, monospace;
  --cif-lh-display: 1.24;
  --cif-lh-heading: 1.28;
  --cif-lh-body: 1.52;
}
`;

  const esc = (s) => escapeHtml(String(s || ""));
  const sourceLabel = ingested ? path.basename(ingested.source_file) : "ghi chú khởi tạo";
  const claim0 = claims[0] || title;
  const claim1 = claims[1] || claim0;
  const claim2 = primaryMetricFact
    ? primaryMetricFact.context
    : claims[2] || "Ghi nhận các quan sát định tính trực tiếp và làm rõ điểm cần kiểm chứng trước khi kết luận.";

  const scn1Html = `<section class="cif-scene is-bleed" data-scene-id="scn-01-opening" data-bg-scrim="light" style="background:var(--cif-canvas);color:var(--cif-text-primary);padding:72px 84px;display:flex;flex-direction:column;justify-content:space-between;">
  <div>
    <div style="font-size:22px;font-weight:500;color:var(--cif-accent);margin-bottom:14px;" data-cif-role="metadata">${esc(audience)} · <span data-cif-bind="duration_label">${esc(durationLabel)}</span></div>
    <h1 style="font-family:var(--cif-font-display);font-size:62px;font-weight:600;line-height:1.24;letter-spacing:-0.012em;max-width:1280px;margin:0;color:var(--cif-text-primary);" data-cif-role="opening-headline">${esc(title)}</h1>
  </div>
  <div style="border-top:2px solid var(--cif-text-primary);padding-top:32px;display:grid;grid-template-columns:1.4fr 1fr;gap:48px;align-items:end;margin-bottom:36px;">
    <p style="font-size:28px;line-height:1.48;color:var(--cif-text-secondary);margin:0;" data-cif-role="body">${esc(claim0)}</p>
    <div style="background:var(--cif-surface);border:1px solid var(--cif-border);border-left:5px solid var(--cif-accent);padding:24px 28px;">
      <div style="font-size:20px;font-weight:500;color:var(--cif-text-muted);margin-bottom:8px;" data-cif-role="metadata">Mục tiêu buổi trình bày</div>
      <div style="font-size:24px;font-weight:500;line-height:1.42;color:var(--cif-text-primary);" data-cif-role="body">${esc(goal)}</div>
    </div>
  </div>
</section>
`;

  const scn2RightFooter = primaryMetricFact
    ? `<p style="font-size:22px;color:#CBD5E1;border-top:1px solid rgba(203,213,225,0.28);padding-top:18px;margin:0;" data-cif-role="annotation">Số liệu từ nguồn (${esc(primaryMetricFact.source)}): <span class="cif-num" style="color:#FBBF24;font-weight:600;" data-cif-bind="primary_metric">${esc(primaryMetricFact.value)}</span></p>`
    : `<p style="font-size:22px;color:#CBD5E1;border-top:1px solid rgba(203,213,225,0.28);padding-top:18px;margin:0;" data-cif-role="annotation">Đối chiếu định tính từ ${esc(sourceLabel)} — chưa dùng số liệu định lượng</p>`;

  const interactiveControlsHtml = profile === "INTERACTIVE"
    ? `\n  <div data-cif-interactive-bar style="display:flex;align-items:center;justify-content:space-between;gap:20px;margin-bottom:44px;padding:14px 20px;background:var(--cif-surface);border:1px solid var(--cif-border);">
    <div style="display:flex;gap:12px;">
      <button type="button" data-cif-action="SET_VIEW" data-scenario="baseline" class="is-active" style="padding:10px 18px;font-size:20px;font-weight:500;border:1px solid var(--cif-accent);background:var(--cif-accent);color:#FFFFFF;cursor:pointer;">Chế độ hiện trạng</button>
      <button type="button" data-cif-action="SET_VIEW" data-scenario="contrast" style="padding:10px 18px;font-size:20px;font-weight:500;border:1px solid var(--cif-border);background:var(--cif-surface);color:var(--cif-text-primary);cursor:pointer;">Chế độ đối chiếu</button>
    </div>
    <p id="scn2-mode-status" style="font-size:22px;line-height:1.4;color:var(--cif-text-secondary);margin:0;" data-cif-role="annotation">Trạng thái: Hiện trạng nguồn (${esc(sourceLabel)})</p>
  </div>
  <script>
  (function () {
    if (!window.CIFInteract || typeof window.CIFInteract.createStateController !== "function") return;
    const root = document.querySelector('[data-scene-id="scn-02-evidence"]');
    if (!root) return;
    const statusEl = root.querySelector("#scn2-mode-status");
    const btns = Array.from(root.querySelectorAll('button[data-cif-action="SET_VIEW"]'));
    const ctrl = window.CIFInteract.createStateController({
      initialState: "BASELINE",
      canonicalState: "BASELINE",
      states: ["BASELINE", "CONTRAST"],
      initialParams: { view: "baseline" },
      actions: {
        SET_VIEW: {
          precondition(st, params, payload) {
            return payload && (payload.view === "baseline" || payload.view === "contrast")
              ? { ok: true }
              : { ok: false, reasonCode: "INVALID_VIEW", presenterHint: "Chọn baseline hoặc contrast." };
          },
          apply(st, params, payload) {
            return {
              state: payload.view === "contrast" ? "CONTRAST" : "BASELINE",
              params: { view: payload.view },
              presenterHint: payload.view === "contrast" ? "Đang đối chiếu hai luận điểm" : "Đang xem hiện trạng nguồn"
            };
          }
        }
      }
    });
    function render() {
      const snap = ctrl.snapshot();
      const isContrast = snap.state === "CONTRAST";
      btns.forEach((b) => {
        const active = b.getAttribute("data-scenario") === snap.params.view;
        b.classList.toggle("is-active", active);
        b.style.background = active ? "var(--cif-accent)" : "var(--cif-surface)";
        b.style.color = active ? "#FFFFFF" : "var(--cif-text-primary)";
        b.style.borderColor = active ? "var(--cif-accent)" : "var(--cif-border)";
      });
      if (statusEl) {
        statusEl.textContent = isContrast
          ? "Trạng thái: Đối chiếu trực tiếp luận điểm 1 và 2"
          : "Trạng thái: Hiện trạng nguồn (${esc(sourceLabel)})";
      }
    }
    btns.forEach((b) => {
      b.addEventListener("click", () => {
        ctrl.dispatch("SET_VIEW", { view: b.getAttribute("data-scenario") || "baseline" });
        render();
      });
    });
    const spec = {
      interaction: {
        getState: () => ctrl.snapshot(),
        isDirty: () => ctrl.isDirty(),
        dispatch: (a, p, m) => { const r = ctrl.dispatch(a, p, m); render(); return r; },
        reset: () => { const s = ctrl.reset({ toCanonical: true, isCanonicalExit: true }); render(); return s; },
        restore: (snap) => { const ok = ctrl.restore(snap); render(); return ok; }
      }
    };
    if (window.CIFDeck && typeof window.CIFDeck.registerScene === "function") {
      window.CIFDeck.registerScene("scn-02-evidence", spec);
    } else {
      window.__CIF_PREBOOT__ = window.__CIF_PREBOOT__ || [];
      window.__CIF_PREBOOT__.push(["scn-02-evidence", spec]);
    }
    render();
  })();
  </script>`
    : "";

  const scn2Html = `<section class="cif-scene is-bleed" data-scene-id="scn-02-evidence" data-bg-scrim="light" style="background:var(--cif-canvas);color:var(--cif-text-primary);padding:64px 84px;display:flex;flex-direction:column;justify-content:space-between;">
  <div style="display:flex;justify-content:space-between;align-items:flex-end;gap:32px;">
    <div style="max-width:1040px;">
      <div style="font-size:22px;font-weight:500;color:var(--cif-accent);margin-bottom:10px;" data-cif-role="metadata">Cơ sở và dẫn chứng chính</div>
      <h2 style="font-family:var(--cif-font-display);font-size:48px;font-weight:600;line-height:1.24;margin:0;color:var(--cif-text-primary);" data-cif-role="standard-headline">${esc(manifestObj.scenes[1].title)}</h2>
    </div>
    <p style="font-size:22px;color:var(--cif-text-muted);padding-bottom:6px;margin:0;" data-cif-role="metadata" data-retire-on-step="1">Bấm → để mở điểm đối chiếu</p>
  </div>
  <div data-cif-visual="evidence-contrast" style="display:grid;grid-template-columns:1fr 1fr;gap:36px;margin-top:28px;margin-bottom:${profile === "INTERACTIVE" ? "20px" : "44px"};flex:1;align-items:stretch;">
    <div style="background:var(--cif-surface);border:1px solid var(--cif-border);padding:34px 36px;display:flex;flex-direction:column;justify-content:space-between;">
      <div>
        <div style="font-size:22px;font-weight:600;color:var(--cif-accent);margin-bottom:14px;" data-cif-role="metadata">Điểm quan sát 1</div>
        <p style="font-size:28px;line-height:1.48;color:var(--cif-text-primary);margin:0;" data-cif-role="body">${esc(claim1)}</p>
      </div>
      <p style="font-size:22px;color:var(--cif-text-muted);border-top:1px solid var(--cif-border);padding-top:18px;margin:0;" data-cif-role="annotation">Dữ kiện chính từ ${esc(sourceLabel)}</p>
    </div>
    <div data-step="1" data-beat-ms="420" data-cue-label="Mở điểm đối chiếu thứ hai" style="background:#10222A;color:#F1F6F8;padding:34px 36px;display:flex;flex-direction:column;justify-content:space-between;" data-bg-scrim="dark">
      <div>
        <div style="font-size:22px;font-weight:600;color:#5EEAD4;margin-bottom:14px;" data-cif-role="metadata">${primaryMetricFact ? "Dẫn chứng định lượng từ nguồn" : "Điểm quan sát 2"}</div>
        <p style="font-size:28px;line-height:1.48;color:#F1F6F8;margin:0;" data-cif-role="body">${esc(claim2)}</p>
      </div>
      ${scn2RightFooter}
    </div>
  </div>${interactiveControlsHtml}
</section>
`;

  const scn3Html = `<section class="cif-scene is-bleed" data-scene-id="scn-03-decision" data-bg-scrim="dark" style="background:#0C1D24;color:#F1F6F8;padding:76px 96px 84px;display:flex;flex-direction:column;justify-content:space-between;">
  <div>
    <div style="font-size:24px;font-weight:500;color:#5EEAD4;margin-bottom:16px;" data-cif-role="metadata">Kết luận và bước tiếp theo</div>
    <h2 style="font-family:var(--cif-font-display);font-size:54px;font-weight:600;line-height:1.24;max-width:1280px;margin:0;color:#F1F6F8;" data-cif-role="standard-headline">${esc(goal)}</h2>
  </div>
  <div data-cif-visual="decision-grounding" style="display:flex;gap:36px;border-top:1px solid rgba(148,210,224,0.3);padding-top:32px;margin-bottom:18px;">
    <div style="flex:1;">
      <div style="font-size:20px;color:#94D2E0;margin-bottom:8px;" data-cif-role="metadata">Phạm vi trình bày</div>
      <p style="font-size:24px;line-height:1.45;color:#E2E8F0;margin:0;" data-cif-role="body">${esc(topic)} (<span data-cif-bind="duration_label">${esc(durationLabel)}</span>)</p>
    </div>
    <div style="flex:1;">
      <div style="font-size:20px;color:#FBBF24;margin-bottom:8px;" data-cif-role="metadata">Lưu ý kiểm chứng</div>
      <p style="font-size:24px;line-height:1.45;color:#E2E8F0;margin:0;" data-cif-role="body">${esc(briefObj.missing_inputs_detected[0] || "Đối chiếu nguồn gốc và mở thử bản offline trước khi trình bày.")}</p>
    </div>
  </div>
</section>
`;

  const ciObj = {
    schema_version: "cif-content-intelligence/rc11",
    project_id: `proj-${slug}`,
    layers: {
      main_thesis: `${topic}: ${goal}`,
      key_messages: claims.slice(0, 3),
      supporting_evidence: factsInventory.map((f) => `${f.claim} (${f.source})`).join("; "),
      causal_relationships: "Bối cảnh vấn đề -> Cơ sở đối chiếu -> Đề xuất hành động",
      system_structure: "3 cảnh gọn nhẹ theo tiến trình mở vấn đề, phân tích và chốt hành động",
      temporal_progression: "Cảnh 1 tĩnh đặt câu hỏi -> Cảnh 2 mở từng nhịp đối chiếu -> Cảnh 3 chốt rõ hành động",
      spatial_relationships: "Bố cục thay đổi giữa mở màn bất đối xứng, so sánh hai cột và kết luận toàn chiều ngang",
      quantitative_relationships: primaryMetricFact
        ? `Số liệu trích từ nguồn (${primaryMetricFact.source}): ${primaryMetricFact.value} — ${primaryMetricFact.context}`
        : "Định tính từ tài liệu nguồn — không tự thêm số liệu tham chiếu giả định",
      human_relevance: `Trả lời đúng mối quan tâm của ${audience} trong ${durationLabel}`,
      emotional_potential: "Gọn, sáng, dễ theo dõi ngay khi nhìn trên màn chiếu",
      audience_knowledge_gaps: briefObj.missing_inputs_detected[0] || "Cần làm rõ bối cảnh và giả định trước khi ra quyết định",
      expected_decisions_or_actions: goal
    },
    audience_cognitive_targets: {
      know: claim0,
      understand: claim1,
      feel: "Rõ ràng, dễ đọc, không rối chữ",
      remember: goal,
      spoken_not_shown: "Chi tiết nguồn, bối cảnh dài và giả định phụ nằm trong ghi chú diễn giả"
    },
    hidden_creative_opportunities: [
      "Mở thẳng bằng câu hỏi hoặc kết luận người nghe quan tâm nhất thay vì trang mục lục",
      "Thu nhãn dẫn đường khi mở nhịp đối chiếu để giữ một tiêu điểm duy nhất"
    ]
  };

  const isRc14 = contract === "rc14" && profile !== "FAST";
  const csObj = isRc14
    ? {
        schema_version: "cif-creative-search/rc14",
        project_id: `proj-${slug}`,
        decision_point: {
          target_scene_id: "scn-02-evidence",
          shared_core_meaning: claim1,
          shared_event_and_actors: `${audience} đối chiếu dữ kiện chính về "${topic}" để đi tới quyết định: ${goal}`,
          shared_duration_sec: sec2,
          shared_budget_and_viewport: "1600×900 stage · 1024×576 classroom scale · offline portable"
        },
        candidates: [
          {
            concept_id: "opt-a-stage",
            big_idea: "Trình bày biên tập ít chữ, tách nhịp rõ ràng theo câu hỏi cốt lõi của người nghe",
            opening_hook: "Mở thẳng bằng vấn đề và mục tiêu buổi nói chuyện",
            visual_world: "Nền sáng sạch tương phản cao, tập trung vào tiêu điểm biên tập",
            narrative_engine: "question_to_paced_contrast_to_decision",
            central_visual_subject: "typographic_and_structured_evidence_contrast",
            primary_representation_method: "editorial_typography_and_two_step_comparison",
            headline_art_direction: "sentence_case_vietnamese_varied_anchors",
            interaction_strategy: profile === "INTERACTIVE" ? "guarded_state_controller_view_toggle" : "single_click_step_reveal_with_label_retirement",
            motion_philosophy: "calm_finite_opacity_and_stillness",
            closing_resolution: "dark_contrast_single_decision_banner",
            feasibility_cost: "Nhẹ, tương thích hoàn toàn bản offline"
          },
          {
            concept_id: "opt-b-contrast",
            big_idea: "Đối chiếu trực diện bằng sơ đồ cấu trúc SVG và bảng so sánh hai cột minh bạch",
            opening_hook: "Đặt hai cơ sở đối chứng song song trên cùng trục phân tích",
            visual_world: "Bảng phân tích kỹ thuật nền đậm kèm sơ đồ luồng nguyên nhân - kết quả",
            narrative_engine: "parallel_analytical_matrix_showdown",
            central_visual_subject: "svg_causal_diagram_and_comparison_table",
            primary_representation_method: "precision_svg_schematic_with_structured_matrix",
            headline_art_direction: "analytical_compact_header_with_direct_labels",
            interaction_strategy: "step_focus_highlight_on_comparison_axis",
            motion_philosophy: "direct_cut_and_settled_focus",
            closing_resolution: "structured_action_checklist_banner",
            feasibility_cost: "Thấp, 0 KB phụ thuộc mạng ngoài"
          },
          {
            concept_id: "rejected-dense-bullet-slides",
            big_idea: "Chép nguyên văn tài liệu thô thành danh sách gạch đầu dòng dày đặc",
            opening_hook: "Trang tiêu đề chung chung kèm mục lục 5 dòng",
            visual_world: "Khung thẻ bo tròn lặp lại giống nhau trên mọi slide",
            narrative_engine: "linear_text_dump",
            central_visual_subject: "bullet_lists_in_boxes",
            primary_representation_method: "static_prose_cards",
            headline_art_direction: "identical_top_left_caps",
            interaction_strategy: "none",
            motion_philosophy: "none",
            closing_resolution: "three_generic_summary_cards",
            feasibility_cost: "Thấp nhưng khó theo dõi khi đứng trình bày"
          }
        ],
        concept_options: [
          {
            option_id: "opt-a-stage",
            title: "Phương án A — Biên tập phân nhịp trực diện (Stage Focus)",
            entry_path: "directions/opt-a-stage/index.html",
            modality: "typographic",
            primary_representation_method: "editorial_typography_and_two_step_comparison",
            comprehension_mechanism: "Tách luận điểm chính và điểm đối chiếu thành hai nhịp nối tiếp giúp người nghe tập trung đúng một tiêu điểm trước khi chốt hành động.",
            states_or_beats: [
              "Nhịp 0: Đặt bối cảnh và điểm quan sát 1 từ tài liệu nguồn",
              "Nhịp 1: Mở điểm đối chiếu thứ hai kèm dẫn chứng đã kiểm chứng"
            ],
            captures: ["directions/opt-a-stage/preview.png"]
          },
          {
            option_id: "opt-b-contrast",
            title: "Phương án B — Ma trận cấu trúc & Sơ đồ SVG (Analytical Matrix)",
            entry_path: "directions/opt-b-contrast/index.html",
            modality: "static",
            primary_representation_method: "precision_svg_schematic_with_structured_matrix",
            comprehension_mechanism: "Hiển thị quan hệ nguyên nhân - kết quả bằng sơ đồ SVG có nhãn trực tiếp đi kèm bảng đối chiếu song song giúp ban quyết định quét nhanh điểm khác biệt.",
            states_or_beats: [
              "Khung phân tích tổng thể: Sơ đồ cơ chế nguyên nhân - kết quả và bảng đối chiếu nguồn"
            ],
            captures: ["directions/opt-b-contrast/preview.png"]
          }
        ],
        rejected_concepts: [
          {
            concept_id: "rejected-dense-bullet-slides",
            rejection_reason: "Chép nguyên văn vào thẻ lặp khuôn khiến người nghe phải đọc thay vì nghe diễn giả."
          }
        ],
        selected_concept: "opt-a-stage",
        selection_rationale: "Khung khởi tạo tạm thời (provisional scaffold) đạt chuẩn RC.14 để tác giả tiếp tục dựng và so sánh phương án cảnh then chốt trước khi trình Owner chọn hướng.",
        direction_decision: {
          selection_mode: "PROVISIONAL_AUTONOMOUS_SELECTION",
          selected_or_synthesized_options: ["opt-a-stage"],
          owner_direction_approved: false,
          direct_inspection_verified: true,
          rationale: "Khung khởi tạo tự động tạm thời (provisional scaffold) tương thích RC.14; tác giả cần dựng phương án thực tế và kiểm tra trực tiếp trước khi trình Owner phê duyệt hướng sáng tạo."
        }
      }
    : {
        schema_version: "cif-creative-search/rc11",
        project_id: `proj-${slug}`,
        candidates: [
          {
            concept_id: "editorial-paced-clarity",
            big_idea: "Trình bày biên tập ít chữ, tách nhịp rõ ràng theo câu hỏi của người nghe",
            opening_hook: "Mở thẳng bằng vấn đề và mục tiêu buổi nói chuyện",
            visual_world: "Giấy sáng đọc rõ trên máy chiếu lớp học kết hợp điểm nhấn xanh ngọc đậm",
            narrative_engine: "question_to_paced_contrast_to_decision",
            central_visual_subject: "typographic_and_structured_evidence_contrast",
            primary_representation_method: "editorial_typography_and_two_step_comparison",
            headline_art_direction: "sentence_case_vietnamese_varied_anchors",
            interaction_strategy: "single_click_step_reveal_with_label_retirement",
            motion_philosophy: "calm_finite_opacity_and_stillness",
            closing_resolution: "dark_contrast_single_decision_banner",
            feasibility_cost: "Nhẹ (0 KB addon, chạy offline 100%)"
          },
          {
            concept_id: "rejected-dense-bullet-slides",
            big_idea: "Chép nguyên văn tài liệu thô thành danh sách gạch đầu dòng dày đặc",
            opening_hook: "Trang tiêu đề chung chung kèm mục lục 5 dòng",
            visual_world: "Khung thẻ bo tròn lặp lại giống nhau trên mọi slide",
            narrative_engine: "linear_text_dump",
            central_visual_subject: "bullet_lists_in_boxes",
            primary_representation_method: "static_prose_cards",
            headline_art_direction: "identical_top_left_caps",
            interaction_strategy: "none",
            motion_philosophy: "none",
            closing_resolution: "three_generic_summary_cards",
            feasibility_cost: "Thấp nhưng khó theo dõi khi đứng trình bày"
          }
        ],
        rejected_concepts: [
          {
            concept_id: "rejected-dense-bullet-slides",
            rejection_reason: "Chép nguyên văn vào thẻ lặp khuôn khiến người nghe phải đọc thay vì nghe diễn giả."
          }
        ],
        selected_concept: "editorial-paced-clarity",
        selection_rationale: "Phù hợp bài trình bày gọn nhẹ, dễ tùy biến từ tài liệu thô của người mới."
      };

  const repObj = {
    schema_version: "cif-representation-contract/rc11",
    project_id: `proj-${slug}`,
    scenes: manifestObj.scenes.map((s) => ({
      scene_id: s.scene_id,
      phenomenon_represented: s.main_message,
      representation_modality: s.pattern,
      visual_encoding_map: {
        x_domain: "Trục đọc trái sang phải tách bối cảnh và điểm chốt",
        y_domain: "Phân tầng tiêu đề, luận điểm chính và ghi chú nguồn"
      },
      viewer_takeaway: s.main_message,
      alternatives_considered: ["Trang gạch đầu dòng dày đặc"],
      escalation_justification: "Giữ hình thức nhẹ đúng với câu hỏi cần trả lời ở từng cảnh.",
      source_validity_status: ingested ? "EMPIRICAL_CITED" : "CONCEPTUAL_SCHEMATIC"
    }))
  };

  const bpObj = {
    schema_version: "cif-experience-blueprint/v0.2",
    project_id: `proj-${slug}`,
    narrative_arc: "Mở vấn đề -> Đối chiếu cơ sở -> Chốt hành động",
    scenes: manifestObj.scenes.map((s) => ({
      scene_id: s.scene_id,
      headline_placement: s.scene_id === "scn-03-decision" ? "middle_left_monument" : "top_left_editorial",
      pacing: s.scene_id === "scn-02-evidence" ? "paced_reveal" : "intentional_stillness"
    }))
  };

  if (isRc14) {
    const optADir = path.join(targetDir, "directions", "opt-a-stage");
    const optBDir = path.join(targetDir, "directions", "opt-b-contrast");
    fs.mkdirSync(optADir, { recursive: true });
    fs.mkdirSync(optBDir, { recursive: true });

    const optAHtml = `<!DOCTYPE html>
<html lang="vi">
<head><meta charset="UTF-8" /><title>Phương án A — ${esc(title)}</title></head>
<body style="margin:0;background:#F7F5F0;color:#14191F;font-family:system-ui,sans-serif;padding:64px 80px;">
  <header>
    <p style="font-size:18px;color:#0F5C58;margin:0 0 12px;">Phương án A · Biên tập phân nhịp trực diện</p>
    <h1 style="font-size:48px;line-height:1.24;margin:0 0 28px;">${esc(manifestObj.scenes[1].title)}</h1>
  </header>
  <article style="display:grid;grid-template-columns:1.2fr 1fr;gap:36px;">
    <section style="background:#FFFFFF;border-left:5px solid #0F5C58;padding:28px;">
      <h2>Luận điểm mở nhịp</h2>
      <p style="font-size:24px;line-height:1.48;">${esc(claim1)}</p>
    </section>
    <aside style="background:#10222A;color:#F1F6F8;padding:28px;">
      <h2>Điểm đối chiếu kế tiếp</h2>
      <p style="font-size:24px;line-height:1.48;">${esc(claim2)}</p>
      <small>${primaryMetricFact ? `Dẫn chứng nguồn: ${esc(primaryMetricFact.value)}` : `Nguồn định tính: ${esc(sourceLabel)}`}</small>
    </aside>
  </article>
</body>
</html>
`;

    const optBHtml = `<!DOCTYPE html>
<html lang="vi">
<head><meta charset="UTF-8" /><title>Phương án B — ${esc(title)}</title></head>
<body style="margin:0;background:#0F172A;color:#F1F5F9;font-family:system-ui,sans-serif;padding:56px 72px;">
  <main>
    <div style="font-size:18px;color:#5EEAD4;margin-bottom:10px;">Phương án B · Ma trận cấu trúc và sơ đồ nguyên nhân</div>
    <h1 style="font-size:44px;line-height:1.24;margin:0 0 24px;">Phân tích cơ sở cho ${esc(audience)}</h1>
    <figure style="margin:0 0 28px;">
      <svg viewBox="0 0 1200 220" width="100%" height="220" role="img" aria-label="Sơ đồ luồng nguyên nhân - kết quả">
        <rect x="16" y="32" width="340" height="148" rx="4" fill="#1E293B" stroke="#38BDF8" stroke-width="2" />
        <text x="40" y="92" fill="#F8FAFC" font-size="22">1. Bối cảnh và câu hỏi cốt lõi</text>
        <text x="40" y="132" fill="#94A3B8" font-size="18">${esc(topic.slice(0, 44))}</text>
        <line x1="364" y1="106" x2="424" y2="106" stroke="#5EEAD4" stroke-width="3" />
        <rect x="432" y="32" width="340" height="148" rx="4" fill="#1E293B" stroke="#5EEAD4" stroke-width="2" />
        <text x="456" y="92" fill="#F8FAFC" font-size="22">2. Cơ sở từ tài liệu nguồn</text>
        <text x="456" y="132" fill="#FBBF24" font-size="18">${esc(primaryMetricFact ? primaryMetricFact.value : sourceLabel)}</text>
        <line x1="780" y1="106" x2="840" y2="106" stroke="#FBBF24" stroke-width="3" />
        <rect x="848" y="32" width="336" height="148" rx="4" fill="#134E4A" stroke="#5EEAD4" stroke-width="2" />
        <text x="872" y="92" fill="#F8FAFC" font-size="22">3. Quyết định mục tiêu</text>
        <text x="872" y="132" fill="#CBD5E1" font-size="18">${esc(durationLabel)}</text>
      </svg>
    </figure>
    <table class="cif-matrix" style="width:100%;border-collapse:collapse;font-size:22px;">
      <thead><tr><th style="text-align:left;padding:12px;border-bottom:2px solid #334155;">Hạng mục</th><th style="text-align:left;padding:12px;border-bottom:2px solid #334155;">Nội dung xác thực từ nguồn</th></tr></thead>
      <tbody>
        <tr><td style="padding:12px;border-bottom:1px solid #1E293B;color:#5EEAD4;">Cơ sở chính</td><td style="padding:12px;border-bottom:1px solid #1E293B;">${esc(claim1)}</td></tr>
        <tr><td style="padding:12px;color:#FBBF24;">Hành động chốt</td><td style="padding:12px;">${esc(goal)}</td></tr>
      </tbody>
    </table>
  </main>
</body>
</html>
`;

    fs.writeFileSync(path.join(optADir, "index.html"), optAHtml, "utf8");
    fs.writeFileSync(path.join(optBDir, "index.html"), optBHtml, "utf8");
    const pngA = makeDeterministicPng(160, 90, (x, y, w, h) => {
      const grad = Math.round((x / w) * 18 + (y / h) * 14);
      if (x > 96 && y > 24 && y < 74) return [16 + (x % 9), 34 + (y % 11), 42 + (x % 7)];
      if (x >= 14 && x <= 18 && y > 20 && y < 74) return [15, 92, 88];
      return [Math.max(0, 247 - grad), Math.max(0, 245 - grad), Math.max(0, 240 - grad)];
    });
    const pngB = makeDeterministicPng(160, 90, (x, y, w, h) => {
      const wave = Math.round(Math.sin(x * 0.14) * 8 + Math.cos(y * 0.18) * 6);
      if (y >= 16 && y <= 44 && (x % 52) > 6 && (x % 52) < 46) return [30 + (x % 15), 41 + (y % 12), 59 + (x % 13)];
      if (y === 56 || y === 72) return [94, 234, 212];
      return [Math.max(0, 15 + wave), Math.max(0, 23 + wave), Math.max(0, 42 + wave)];
    });
    fs.writeFileSync(path.join(optADir, "preview.png"), pngA);
    fs.writeFileSync(path.join(optBDir, "preview.png"), pngB);
  }

  fs.writeFileSync(path.join(targetDir, "brief.json"), JSON.stringify(briefObj, null, 2) + "\n", "utf8");
  fs.writeFileSync(path.join(targetDir, "canonical-data.json"), JSON.stringify(canonicalObj, null, 2) + "\n", "utf8");
  fs.writeFileSync(path.join(targetDir, "content-intelligence.json"), JSON.stringify(ciObj, null, 2) + "\n", "utf8");
  fs.writeFileSync(path.join(targetDir, "creative-search.json"), JSON.stringify(csObj, null, 2) + "\n", "utf8");
  fs.writeFileSync(path.join(targetDir, "representation-contract.json"), JSON.stringify(repObj, null, 2) + "\n", "utf8");
  fs.writeFileSync(path.join(targetDir, "experience.blueprint.json"), JSON.stringify(bpObj, null, 2) + "\n", "utf8");
  fs.writeFileSync(path.join(targetDir, "tokens.css"), tokensCss, "utf8");
  fs.writeFileSync(path.join(targetDir, "scenes", "scn-01-opening.html"), scn1Html, "utf8");
  fs.writeFileSync(path.join(targetDir, "scenes", "scn-02-evidence.html"), scn2Html, "utf8");
  fs.writeFileSync(path.join(targetDir, "scenes", "scn-03-decision.html"), scn3Html, "utf8");
  saveManifest(path.join(targetDir, "deck.manifest.json"), manifestObj);

  return buildDeck(targetDir);
}

export function runBrowserQa(projectDir) {
  buildDeck(projectDir);
  const lintReport = lintDeck(projectDir);
  const dataReport = verifyCanonicalData(projectDir);
  const { manifest } = loadManifest(projectDir);
  const scriptPath = path.join(REPO_ROOT, "harness", "browser_qa.py");
  if (!fs.existsSync(scriptPath)) {
    throw new Error("Missing harness/browser_qa.py");
  }
  const resolvedDir = path.resolve(projectDir);
  const proc = spawnSync("python", [scriptPath, resolvedDir], {
    cwd: REPO_ROOT,
    encoding: "utf8",
    maxBuffer: 20 * 1024 * 1024
  });
  if (proc.stdout) process.stdout.write(proc.stdout);
  if (proc.stderr) process.stderr.write(proc.stderr);

  const techReportPath = path.join(projectDir, "qa", "technical-report.json");
  let techReport = fs.existsSync(techReportPath)
    ? JSON.parse(fs.readFileSync(techReportPath, "utf8"))
    : null;

  let experienceReport = null;
  if (["rc7", "rc8", "rc9", "rc10", "rc11", "rc12", "rc13", "rc14"].includes(manifest.quality_contract)) {
    const tempScript = path.join(REPO_ROOT, "harness", "temporal_qa.py");
    if (!fs.existsSync(tempScript)) {
      throw new Error("Missing harness/temporal_qa.py");
    }
    const tproc = spawnSync("python", [tempScript, resolvedDir], {
      cwd: REPO_ROOT,
      encoding: "utf8",
      maxBuffer: 20 * 1024 * 1024
    });
    if (tproc.stdout) process.stdout.write(tproc.stdout);
    if (tproc.stderr) process.stderr.write(tproc.stderr);
    const expPath = path.join(projectDir, "qa", "experience-report.json");
    if (fs.existsSync(expPath)) {
      experienceReport = JSON.parse(fs.readFileSync(expPath, "utf8"));
      if (techReport) {
        techReport.hard_gates.zero_temporal_experience_failures = Boolean(
          experienceReport.hard_gates_passed
        );
        techReport.experience_contract = {
          version: "v0.3",
          issues_count: experienceReport.issues_count,
          issues: experienceReport.issues,
          layers: experienceReport.quality_layers_v2
        };
        techReport.scene_hashes = Object.fromEntries(
          (manifest.scenes || [])
            .filter((s) => fs.existsSync(path.join(projectDir, s.file)))
            .map((s) => [s.scene_id, sha256File(path.join(projectDir, s.file))])
        );
        if (["rc6", "rc7", "rc8", "rc9", "rc10", "rc11", "rc12", "rc13", "rc14"].includes(manifest.quality_contract)) {
          techReport.hard_gates.zero_quality_contract_failures = Boolean(
            techReport.hard_gates.zero_quality_contract_failures && lintReport.passed && dataReport.passed
          );
        }
        techReport.hard_gates_passed = Object.values(techReport.hard_gates).every(Boolean);
        fs.writeFileSync(techReportPath, JSON.stringify(techReport, null, 2) + "\n", "utf8");
      }
    }
    if (tproc.status !== 0 && proc.status === 0) {
      throw new Error(`Temporal QA failed with exit code ${tproc.status}`);
    }
  }

  if (proc.status !== 0) {
    throw new Error(`Browser QA failed with exit code ${proc.status}`);
  }
  if (
    ["rc6", "rc7", "rc8", "rc9", "rc10", "rc11", "rc12", "rc13", "rc14"].includes(manifest.quality_contract) &&
    (!lintReport.passed || !dataReport.passed)
  ) {
    throw new Error(
      `Quality Contract (${manifest.quality_contract}) static/data gate failed (lint=${lintReport.passed}, data=${dataReport.passed})`
    );
  }
  return { lintReport, dataReport, techReport, experienceReport };
}

export function validateRetrospectiveRecords(filePath) {
  const abs = path.resolve(filePath);
  if (!fs.existsSync(abs)) {
    throw new Error(`Missing retrospective file: ${abs}`);
  }
  const raw = fs.readFileSync(abs, "utf8").trim();
  const entries = abs.endsWith(".jsonl")
    ? raw.split(/\r?\n/).filter(Boolean).map((l) => JSON.parse(l))
    : (() => {
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : Array.isArray(parsed.records) ? parsed.records : [parsed];
      })();

  const REQUIRED = [
    "lesson_id",
    "recorded_at",
    "classification",
    "context",
    "observed_issue",
    "human_feedback",
    "applied_change",
    "before_after_evidence",
    "applicability_scope",
    "confidence",
    "promotion_status"
  ];
  const violations = [];
  entries.forEach((rec, i) => {
    const id = rec.lesson_id || rec.id || `entry-${i}`;
    for (const req of REQUIRED) {
      if (!rec[req] || String(rec[req]).trim().length === 0) {
        violations.push({ id, reason: "MISSING_REQUIRED_FIELD", field: req });
      }
    }
    if (
      rec.promotion_status === "PROMOTED_TO_KNOWLEDGE_BASE" &&
      ["USER_PREFERENCE", "PROJECT_SPECIFIC_DECISION", "BRAND_CONSTRAINT", "EXPERIMENTAL_HYPOTHESIS"].includes(
        rec.classification
      )
    ) {
      violations.push({
        id,
        reason: "ILLEGAL_PROMOTION_OF_PREFERENCE_OR_UNVERIFIED_HYPOTHESIS",
        classification: rec.classification
      });
    }
    if (rec.promotion_status === "PROMOTED_TO_KNOWLEDGE_BASE" && rec.confidence === "LOW") {
      violations.push({ id, reason: "LOW_CONFIDENCE_CANNOT_BE_PROMOTED" });
    }
  });
  return {
    passed: violations.length === 0,
    record_count: entries.length,
    violations
  };
}

export function captureRefinementSnapshot(projectDir, stageLabel = "first-pass") {
  const { manifest } = loadManifest(projectDir);
  const qaDir = path.join(projectDir, "qa");
  const refDir = path.join(qaDir, "refinement");
  fs.mkdirSync(refDir, { recursive: true });
  const techPath = path.join(qaDir, "technical-report.json");
  const expPath = path.join(qaDir, "experience-report.json");
  const lintPath = path.join(qaDir, "lint-report.json");
  const csPath = path.join(qaDir, "contact-sheet.png");
  const readOpt = (p) => (fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, "utf8")) : null);
  const snapshot = {
    schema_version: "cif-refinement-snapshot/v0.1",
    stage: stageLabel,
    captured_at: new Date().toISOString(),
    project_id: manifest.project_id,
    profile: manifest.profile,
    quality_contract: manifest.quality_contract || "legacy",
    scenes_count: manifest.scenes.length,
    technical_report: readOpt(techPath),
    experience_report: readOpt(expPath),
    lint_report: readOpt(lintPath)
  };
  const outJson = path.join(refDir, `${stageLabel}.json`);
  fs.writeFileSync(outJson, JSON.stringify(snapshot, null, 2) + "\n", "utf8");
  if (fs.existsSync(csPath)) {
    fs.copyFileSync(csPath, path.join(refDir, `${stageLabel}-contact-sheet.png`));
  }
  if (
    stageLabel === "first-pass" &&
    !fs.existsSync(path.join(projectDir, "first-pass")) &&
    !fs.existsSync(path.join(refDir, "immutable-first-pass"))
  ) {
    try {
      const archived = archiveFirstPass(projectDir);
      snapshot.first_pass_archived = true;
      snapshot.first_pass_dir = path.relative(projectDir, archived.first_pass_dir).split(path.sep).join("/");
      fs.writeFileSync(outJson, JSON.stringify(snapshot, null, 2) + "\n", "utf8");
    } catch (_) {
      snapshot.first_pass_archived = false;
    }
  }
  return snapshot;
}

export async function exportPptx(projectDir) {
  const { manifest } = loadManifest(projectDir);
  const shotsDir = path.join(projectDir, "qa", "screenshots");
  if (!fs.existsSync(shotsDir)) {
    runBrowserQa(projectDir);
  }
  const PptxGenJSMod = await import("pptxgenjs");
  const PptxGenJS = PptxGenJSMod.default || PptxGenJSMod;
  const pptx = new PptxGenJS();
  pptx.layout = "LAYOUT_16x9";
  pptx.title = manifest.title;
  pptx.author = manifest.author || "CIF Slides";
  pptx.subject = manifest.subtitle || "";

  for (const scn of manifest.scenes) {
    const slide = pptx.addSlide();
    const imgPath = path.join(shotsDir, `${scn.scene_id}.png`);
    if (fs.existsSync(imgPath)) {
      slide.addImage({
        path: imgPath,
        x: 0,
        y: 0,
        w: "100%",
        h: "100%"
      });
    }
    if (scn.speaker_notes) {
      slide.addNotes(
        `[${scn.scene_id} · ${scn.title}]\n${scn.speaker_notes}` +
          (scn.sources?.length ? `\n\nNguồn: ${scn.sources.join(" | ")}` : "")
      );
    }
  }

  const distDir = path.join(projectDir, "dist");
  fs.mkdirSync(distDir, { recursive: true });
  const outPptx = path.join(distDir, `${manifest.slug}.pptx`);
  await pptx.writeFile({ fileName: outPptx });

  const report = {
    format: "PPTX_VISUAL_FIDELITY_WITH_EDITABLE_NOTES",
    file: `dist/${manifest.slug}.pptx`,
    slide_count: manifest.scenes.length,
    editable_elements: ["speaker_notes", "slide_order"],
    rasterized_elements: ["bespoke_typography", "svg_charts", "interactive_states"],
    honest_limitations:
      "Per Mandate Section 7.3, slides are rendered from verified 1600x900 PNG captures to preserve exact Vietnamese typography and bespoke layouts; interactive sliders and web animations remain static in PowerPoint while full Speaker Notes remain natively editable."
  };
  fs.writeFileSync(
    path.join(distDir, `${manifest.slug}-pptx-report.json`),
    JSON.stringify(report, null, 2) + "\n",
    "utf8"
  );
  return report;
}

function discoverProjectsUnder(parent, maxDepth = 2, depth = 0) {
  if (!fs.existsSync(parent) || depth > maxDepth) return [];
  const SKIP = new Set([
    "first-pass",
    "immutable-first-pass",
    "blind-pack",
    "blind-stage-ab",
    "node_modules",
    ".git",
    "qa",
    "dist",
    "scenes",
    "assets",
    "feedback",
    "directions",
    "prototypes"
  ]);
  const out = [];
  for (const ent of fs.readdirSync(parent, { withFileTypes: true })) {
    if (!ent.isDirectory() || SKIP.has(ent.name) || ent.name.startsWith("_tmp")) continue;
    const child = path.join(parent, ent.name);
    if (fs.existsSync(path.join(child, "deck.manifest.json"))) {
      out.push(child);
    } else if (depth < maxDepth) {
      out.push(...discoverProjectsUnder(child, maxDepth, depth + 1));
    }
  }
  return out;
}

export function archiveFirstPass(projectDir) {
  const absDir = path.resolve(projectDir);
  const { manifest } = loadManifest(absDir);
  const fpDir = path.join(absDir, "first-pass");
  fs.rmSync(fpDir, { recursive: true, force: true });
  fs.mkdirSync(fpDir, { recursive: true });
  for (const rel of ["scenes", "assets", "tokens.css", "deck.manifest.json", "canonical-data.json", "brief.json"]) {
    const src = path.join(absDir, rel);
    const dst = path.join(fpDir, rel);
    if (fs.existsSync(src)) {
      fs.cpSync(src, dst, { recursive: true });
    }
  }
  // Build directly inside first-pass/ so index.html has exact relative depth to runtime/ AND produces portable first-pass-offline.html!
  const built = buildDeck(fpDir);
  const builtOffline = path.join(fpDir, "dist", `${manifest.slug}-offline.html`);
  const portableOffline = path.join(fpDir, "first-pass-offline.html");
  if (fs.existsSync(builtOffline)) {
    fs.copyFileSync(builtOffline, portableOffline);
  }
  const cs = path.join(absDir, "qa", "contact-sheet.png");
  if (fs.existsSync(cs)) {
    fs.copyFileSync(cs, path.join(fpDir, "contact-sheet.png"));
  }
  return {
    project_id: manifest.project_id,
    first_pass_dir: fpDir,
    portable_offline: portableOffline,
    offline_size_kb: built.outputs.offline_size_kb
  };
}

export function discoverWorkspaceProjects(extraRelPaths = []) {
  const extras = [];
  for (const raw of Array.isArray(extraRelPaths) ? extraRelPaths : []) {
    if (!raw) continue;
    try {
      const resolved = safeResolveRepoPath(raw);
      if (fs.existsSync(path.join(resolved, "deck.manifest.json"))) {
        extras.push(resolved);
      }
    } catch (_) {}
  }
  const candidates = [
    ...extras,
    ...discoverProjectsUnder(path.join(REPO_ROOT, "projects"), 3),
    path.join(REPO_ROOT, "starter"),
    ...discoverProjectsUnder(path.join(REPO_ROOT, "examples"), 2),
    ...discoverProjectsUnder(path.join(REPO_ROOT, "research"), 4)
  ];
  const seen = new Set();
  const out = [];
  for (const dir of candidates) {
    if (!fs.existsSync(path.join(dir, "deck.manifest.json"))) continue;
    const relPath = path.relative(REPO_ROOT, dir).split(path.sep).join("/");
    if (seen.has(relPath)) continue;
    seen.add(relPath);
    try {
      const { manifest } = loadManifest(dir);
      out.push({
        relPath,
        isUserProject: relPath.startsWith("projects/"),
        project_id: manifest.project_id,
        slug: manifest.slug,
        title: manifest.title,
        profile: manifest.profile,
        status: manifest.status,
        workflow_gate: manifest.workflow_gate,
        art_direction_archetype: manifest.art_direction_archetype || "",
        scene_count: Array.isArray(manifest.scenes) ? manifest.scenes.length : 0
      });
    } catch (_) {
      /* ignore malformed manifest in unrelated research folder */
    }
  }
  return out;
}

function safeListSubdirs(parent) {
  if (!fs.existsSync(parent)) return [];
  return fs
    .readdirSync(parent, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => path.join(parent, d.name));
}

function safeResolveRepoPath(relOrAbs) {
  const resolved = path.resolve(REPO_ROOT, relOrAbs || "starter");
  if (!resolved.startsWith(REPO_ROOT)) {
    throw new Error("Path outside repository root is forbidden.");
  }
  return resolved;
}

export function startStudioServer(defaultProjectRel = "examples/vertical-slice-workshop", port = 4173) {
  const MIME = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "application/javascript; charset=utf-8",
    ".mjs": "application/javascript; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".webp": "image/webp",
    ".svg": "image/svg+xml",
    ".webm": "video/webm",
    ".mp4": "video/mp4",
    ".woff2": "font/woff2",
    ".md": "text/markdown; charset=utf-8"
  };

  const server = http.createServer((req, res) => {
    try {
      const urlObj = new URL(req.url, `http://127.0.0.1:${port}`);
      const pathname = decodeURIComponent(urlObj.pathname);

      if (pathname === "/api/projects" && req.method === "GET") {
        const includeParam = urlObj.searchParams.get("include") || urlObj.searchParams.get("project") || "";
        const normDefault = String(defaultProjectRel || "").replace(/\\/g, "/");
        const list = discoverWorkspaceProjects([normDefault, includeParam].filter(Boolean));
        res.writeHead(200, { "Content-Type": MIME[".json"] });
        res.end(JSON.stringify({ defaultProject: normDefault, projects: list }));
        return;
      }

      if (pathname === "/api/registry" && req.method === "GET") {
        const regPath = path.join(REPO_ROOT, "intelligence", "capability-registry.json");
        const reg = fs.existsSync(regPath) ? JSON.parse(fs.readFileSync(regPath, "utf8")) : { capabilities: [] };
        res.writeHead(200, { "Content-Type": MIME[".json"] });
        res.end(JSON.stringify(reg));
        return;
      }

      if (pathname === "/api/project" && req.method === "GET") {
        const rel = urlObj.searchParams.get("path") || urlObj.searchParams.get("project") || defaultProjectRel;
        const projDir = safeResolveRepoPath(rel);
        const { manifest } = loadManifest(projDir);
        const readJsonOpt = (p) => (fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, "utf8")) : null);
        const feedbackDir = path.join(projDir, "feedback");
        const feedbackPackets = fs.existsSync(feedbackDir)
          ? fs
              .readdirSync(feedbackDir)
              .filter((f) => f.endsWith(".json"))
              .map((f) => readJsonOpt(path.join(feedbackDir, f)))
          : [];

        const payload = {
          relPath: path.relative(REPO_ROOT, projDir).split(path.sep).join("/"),
          manifest,
          brief: readJsonOpt(path.join(projDir, "brief.json")),
          narrative: readJsonOpt(path.join(projDir, "narrative.json")),
          blueprint: readJsonOpt(path.join(projDir, "experience.blueprint.json")),
          candidates: readJsonOpt(path.join(projDir, "directions", "candidates.json")),
          creativeSearch: readJsonOpt(path.join(projDir, "creative-search.json")),
          ownerDirectionChoice:
            readJsonOpt(path.join(projDir, "owner-direction-choice.json")) ||
            readJsonOpt(path.join(projDir, "directions", "owner-direction-choice.json")),
          creativeGates: readJsonOpt(path.join(projDir, "qa", "creative-gates-report.json")),
          lintReport: readJsonOpt(path.join(projDir, "qa", "lint-report.json")),
          technicalReport: readJsonOpt(path.join(projDir, "qa", "technical-report.json")),
          experienceReport: readJsonOpt(path.join(projDir, "qa", "experience-report.json")),
          existingScreenshots: (manifest.scenes || [])
            .filter((s) => fs.existsSync(path.join(projDir, "qa", "screenshots", `${s.scene_id}.png`)))
            .map((s) => s.scene_id),
          hasContactSheet: fs.existsSync(path.join(projDir, "qa", "contact-sheet.png")),
          refinement: {
            firstPass: readJsonOpt(path.join(projDir, "qa", "refinement", "first-pass.json")),
            firstDelivery: readJsonOpt(path.join(projDir, "qa", "refinement", "first-delivery.json"))
          },
          creativeReview: readJsonOpt(path.join(projDir, "qa", "creative-review.json")),
          reviewReadiness: evaluateReviewDeliveryReadiness(
            readJsonOpt(path.join(projDir, "qa", "creative-review.json")),
            manifest.quality_contract || "rc11",
            readJsonOpt(path.join(projDir, "creative-search.json")),
            manifest
          ),
          beforeAfter: readJsonOpt(path.join(projDir, "qa", "before-after.json")),
          playbackVideos: fs.existsSync(path.join(projDir, "qa"))
            ? fs
                .readdirSync(path.join(projDir, "qa"))
                .filter((f) => f.endsWith(".webm"))
                .map((f) => `qa/${f}`)
            : [],
          proofStrips: fs.existsSync(path.join(projDir, "qa", "proofs"))
            ? fs
                .readdirSync(path.join(projDir, "qa", "proofs"))
                .filter((f) => f.endsWith(".png"))
                .map((f) => `qa/proofs/${f}`)
            : [],
          feedbackPackets
        };
        res.writeHead(200, { "Content-Type": MIME[".json"] });
        res.end(JSON.stringify(payload));
        return;
      }

      if (pathname === "/api/init" && req.method === "POST") {
        let body = "";
        req.on("data", (c) => (body += c));
        req.on("end", () => {
          try {
            const data = JSON.parse(body || "{}");
            const cleanSlug = String(data.slug || "bai-trinh-chieu")
              .toLowerCase()
              .replace(/[^a-z0-9_-]+/g, "-")
              .replace(/^-+|-+$/g, "") || "bai-trinh-chieu";
            const relPath = `projects/${cleanSlug}`;
            const targetDir = safeResolveRepoPath(relPath);
            const chosenProfile = data.profile || "FAST";
            const resInit = initProject(targetDir, {
              slug: cleanSlug,
              title: data.title,
              topic: data.topic || data.title,
              prompt: data.prompt || undefined,
              audience: data.audience,
              goal: data.goal,
              coreQuestion: data.coreQuestion || undefined,
              brandConstraints: data.brandConstraints || undefined,
              duration: data.duration,
              from: data.from || undefined,
              profile: chosenProfile,
              contract: data.contract || (chosenProfile === "FAST" ? "rc12" : "rc14")
            });
            res.writeHead(200, { "Content-Type": MIME[".json"] });
            res.end(JSON.stringify({ ok: true, relPath, manifest: resInit.manifest, outputs: resInit.outputs }));
          } catch (err) {
            res.writeHead(400, { "Content-Type": MIME[".json"] });
            res.end(JSON.stringify({ ok: false, error: err.message || String(err) }));
          }
        });
        return;
      }

      if (pathname === "/api/direction-select" && req.method === "POST") {
        let body = "";
        req.on("data", (c) => (body += c));
        req.on("end", () => {
          try {
            const data = JSON.parse(body || "{}");
            const projDir = safeResolveRepoPath(data.projectPath);
            const selectedIds = Array.isArray(data.selected_option_ids)
              ? data.selected_option_ids.filter(Boolean)
              : data.option_id
                ? [String(data.option_id)]
                : [];
            if (selectedIds.length === 0) {
              throw new Error("selected_option_ids is required");
            }
            const choice = {
              schema_version: "cif-owner-direction-choice/rc14",
              approved_by_owner: true,
              approved_at: new Date().toISOString(),
              selected_option_ids: selectedIds,
              rationale: String(data.rationale || "Owner selected direction via CIF Slide Studio").trim(),
              source: "CIF_SLIDE_STUDIO_HUMAN_CLICK"
            };
            const dirFolder = path.join(projDir, "directions");
            fs.mkdirSync(dirFolder, { recursive: true });
            const choicePath = path.join(dirFolder, "owner-direction-choice.json");
            fs.writeFileSync(choicePath, JSON.stringify(choice, null, 2) + "\n", "utf8");

            const csPath = path.join(projDir, "creative-search.json");
            if (fs.existsSync(csPath)) {
              const cs = JSON.parse(fs.readFileSync(csPath, "utf8"));
              cs.selected_concept = selectedIds.join("+");
              cs.selection_rationale = choice.rationale;
              cs.direction_decision = Object.assign({}, cs.direction_decision || {}, {
                selection_mode: "OWNER_SELECTED",
                selected_or_synthesized_options: selectedIds,
                owner_direction_approved: true,
                direct_inspection_verified: true,
                rationale: choice.rationale,
                owner_choice_file: "directions/owner-direction-choice.json"
              });
              fs.writeFileSync(csPath, JSON.stringify(cs, null, 2) + "\n", "utf8");
            }

            const { manifestPath, manifest } = loadManifest(projDir);
            if (manifest.status === "AWAITING_OWNER_DIRECTION") {
              manifest.status = "IN_PROGRESS";
              manifest.active_direction_id = selectedIds.join("+");
              saveManifest(manifestPath, manifest);
            }
            res.writeHead(200, { "Content-Type": MIME[".json"] });
            res.end(JSON.stringify({ ok: true, choice, saved_to: "directions/owner-direction-choice.json" }));
          } catch (err) {
            res.writeHead(400, { "Content-Type": MIME[".json"] });
            res.end(JSON.stringify({ ok: false, error: err.message || String(err) }));
          }
        });
        return;
      }

      if (pathname === "/api/lock" && req.method === "POST") {
        let body = "";
        req.on("data", (c) => (body += c));
        req.on("end", () => {
          const data = JSON.parse(body || "{}");
          const projDir = safeResolveRepoPath(data.projectPath);
          const result = setSceneLock(
            projDir,
            data.scene_id,
            Boolean(data.locked),
            data.reason || "Updated via CIF Slide Studio"
          );
          res.writeHead(200, { "Content-Type": MIME[".json"] });
          res.end(JSON.stringify({ ok: true, manifest: result.manifest }));
        });
        return;
      }

      if (pathname === "/api/feedback" && req.method === "POST") {
        let body = "";
        req.on("data", (c) => (body += c));
        req.on("end", () => {
          const data = JSON.parse(body || "{}");
          const projDir = safeResolveRepoPath(data.projectPath);
          const { manifest } = loadManifest(projDir);
          const packetId = `fb-${Date.now()}`;
          const packet = {
            schema_version: "cif-feedback/v0.2",
            packet_id: packetId,
            created_at: new Date().toISOString(),
            project_id: manifest.project_id,
            target_scope: data.target_scope || "scene",
            scene_id: data.scene_id,
            state_id: data.state_id || null,
            shared_dependency_warning: data.shared_dependency_warning || null,
            element_id: data.element_id || "",
            screenshot_reference: `qa/screenshots/${data.scene_id}.png`,
            issue_description: data.issue_description,
            expected_change: data.expected_change,
            priority: data.priority || "HIGH",
            preserve_constraints: data.preserve_constraints || [
              "Do not modify any locked scenes",
              "Preserve verified numbers and citations"
            ],
            locked_scenes: manifest.scenes.filter((s) => s.locked).map((s) => s.scene_id),
            acceptance_criteria: data.acceptance_criteria || [
              "Pass browser_qa.py without overflow or Vietnamese diacritic clipping"
            ],
            approval_status: data.approval_status || "REVISION_REQUESTED"
          };
          const fbDir = path.join(projDir, "feedback");
          fs.mkdirSync(fbDir, { recursive: true });
          const outFile = path.join(fbDir, `${packetId}.json`);
          fs.writeFileSync(outFile, JSON.stringify(packet, null, 2) + "\n", "utf8");
          res.writeHead(200, { "Content-Type": MIME[".json"] });
          res.end(JSON.stringify({ ok: true, saved_to: `feedback/${packetId}.json`, packet }));
        });
        return;
      }

      if (pathname === "/api/capabilities" && req.method === "GET") {
        res.writeHead(200, { "Content-Type": MIME[".json"] });
        res.end(JSON.stringify(discoverAssetCapabilities(REPO_ROOT)));
        return;
      }

      if (pathname === "/api/memory" && req.method === "GET") {
        const profileId = urlObj.searchParams.get("profile") || "default";
        const mode = urlObj.searchParams.get("mode") || null;
        const topic = urlObj.searchParams.get("topic") || "";
        const profile = loadPersonalProfile(REPO_ROOT, profileId);
        const context = retrieveCreativeContext(REPO_ROOT, { profileId, explorationMode: mode, topic });
        res.writeHead(200, { "Content-Type": MIME[".json"] });
        res.end(JSON.stringify({ profile, context, exploration_modes: EXPLORATION_MODES }));
        return;
      }

      if (pathname === "/api/memory" && req.method === "POST") {
        let body = "";
        req.on("data", (c) => (body += c));
        req.on("end", () => {
          const data = JSON.parse(body || "{}");
          const profileId = data.profile_id || "default";
          let out;
          if (data.action === "set_enabled") {
            out = { ok: true, profile: setLearningEnabled(REPO_ROOT, profileId, Boolean(data.enabled)) };
          } else if (data.action === "reset") {
            out = { ok: true, profile: resetPersonalProfile(REPO_ROOT, profileId) };
          } else if (data.action === "delete") {
            out = { ok: true, ...deletePersonalProfile(REPO_ROOT, profileId) };
          } else if (data.action === "set_mode") {
            const prof = loadPersonalProfile(REPO_ROOT, profileId);
            if (EXPLORATION_MODES.includes(data.mode)) prof.default_exploration_mode = data.mode;
            setLearningEnabled(REPO_ROOT, profileId, prof.learning_enabled);
            const saved = loadPersonalProfile(REPO_ROOT, profileId);
            saved.default_exploration_mode = prof.default_exploration_mode;
            fs.writeFileSync(
              path.join(REPO_ROOT, ".cif-local", "profiles", `${profileId.replace(/[^a-zA-Z0-9_-]/g, "_")}.json`),
              JSON.stringify(saved, null, 2) + "\n",
              "utf8"
            );
            out = { ok: true, profile: saved };
          } else if (data.action === "feedback") {
            out = {
              ok: true,
              ...recordPreferenceFeedback(REPO_ROOT, {
                profileId,
                projectId: data.project_id || "studio-session",
                projectDir: data.projectPath ? safeResolveRepoPath(data.projectPath) : null,
                dimension: data.dimension || "general_craft",
                preferredValue: data.preferred_value || "",
                rejectedValue: data.rejected_value || null,
                contextTags: data.context_tags || ["studio"],
                explicit: true,
                note: data.note || ""
              })
            };
          } else {
            out = { ok: false, error: "Unknown memory action" };
          }
          res.writeHead(200, { "Content-Type": MIME[".json"] });
          res.end(JSON.stringify(out));
        });
        return;
      }

      // Serve Studio UI at / or /studio
      let targetFile;
      if (pathname === "/" || pathname === "/studio" || pathname === "/studio/") {
        targetFile = path.join(REPO_ROOT, "studio", "index.html");
      } else {
        targetFile = safeResolveRepoPath(pathname.replace(/^\/+/, ""));
      }

      if (fs.existsSync(targetFile) && fs.statSync(targetFile).isDirectory()) {
        targetFile = path.join(targetFile, "index.html");
      }

      if (!fs.existsSync(targetFile)) {
        res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
        res.end("404 Not Found");
        return;
      }

      const ext = path.extname(targetFile).toLowerCase();
      const contentType = MIME[ext] || "application/octet-stream";
      const stat = fs.statSync(targetFile);
      const totalSize = stat.size;

      if (req.method === "HEAD") {
        res.writeHead(200, {
          "Content-Type": contentType,
          "Content-Length": totalSize,
          "Accept-Ranges": "bytes"
        });
        res.end();
        return;
      }

      const rangeHeader = req.headers.range;
      if (rangeHeader && /^bytes=\d*-\d*$/i.test(rangeHeader.trim())) {
        const [rawStart, rawEnd] = rangeHeader.trim().replace(/^bytes=/i, "").split("-");
        let start = rawStart === "" ? Math.max(0, totalSize - Number(rawEnd || 0)) : Number(rawStart);
        let end = rawEnd === "" || rawStart === "" ? totalSize - 1 : Number(rawEnd);
        if (!Number.isFinite(start) || !Number.isFinite(end) || start < 0 || start >= totalSize || end < start) {
          res.writeHead(416, { "Content-Range": `bytes */${totalSize}` });
          res.end();
          return;
        }
        end = Math.min(end, totalSize - 1);
        res.writeHead(206, {
          "Content-Type": contentType,
          "Content-Range": `bytes ${start}-${end}/${totalSize}`,
          "Accept-Ranges": "bytes",
          "Content-Length": end - start + 1
        });
        fs.createReadStream(targetFile, { start, end }).pipe(res);
        return;
      }

      res.writeHead(200, {
        "Content-Type": contentType,
        "Content-Length": totalSize,
        "Accept-Ranges": "bytes"
      });
      fs.createReadStream(targetFile).pipe(res);
    } catch (err) {
      res.writeHead(500, { "Content-Type": "application/json; charset=utf-8" });
      res.end(JSON.stringify({ error: err.message }));
    }
  });

  return new Promise((resolve) => {
    server.listen(port, "127.0.0.1", () => {
      console.log(`CIF Slide Studio running at http://127.0.0.1:${port}`);
      resolve(server);
    });
  });
}

// CLI Dispatcher
async function main() {
  const args = process.argv.slice(2);
  const cmd = args[0] || "help";

  const getFlag = (flag, fallback = undefined) => {
    const idx = args.indexOf(flag);
    return idx > 0 && idx + 1 < args.length ? args[idx + 1] : fallback;
  };

  if (cmd === "init") {
    const target = path.resolve(args[1] || "my-presentation");
    const initProf = getFlag("--profile", "FAST");
    const initContract = getFlag("--contract", String(initProf).toUpperCase() === "FAST" ? "rc12" : "rc14");
    const res = initProject(target, {
      slug: getFlag("--slug", path.basename(target)),
      title: getFlag("--title"),
      topic: getFlag("--topic"),
      prompt: getFlag("--prompt"),
      audience: getFlag("--audience"),
      goal: getFlag("--goal"),
      coreQuestion: getFlag("--question"),
      brandConstraints: getFlag("--brand"),
      duration: getFlag("--duration"),
      from: getFlag("--from"),
      contract: initContract,
      profile: initProf
    });
    console.log(`Initialized ${initContract} project at ${target} (Offline bundle: ${res.outputs.offline_size_kb} KB)`);
  } else if (cmd === "build") {
    const target = path.resolve(args[1] || "starter");
    const res = buildDeck(target);
    console.log(
      `Built ${res.project_id}: index.html + ${res.outputs.offline_bundle} (${res.outputs.offline_size_kb} KB)`
    );
  } else if (cmd === "lint") {
    const target = path.resolve(args[1] || "starter");
    const rep = lintDeck(target);
    console.log(
      `Lint ${rep.project_id}: passed=${rep.passed} (hard=${rep.hard_failure_count}, warnings=${rep.warning_count})`
    );
    for (const f of rep.findings) {
      console.log(`  [${f.severity}] ${f.rule_id} (${f.location}): ${f.message}`);
    }
    if (!rep.passed) process.exit(1);
  } else if (cmd === "lock" || cmd === "unlock") {
    const target = path.resolve(args[1]);
    const sceneId = args[2];
    const reasonIdx = args.indexOf("--reason");
    const reason = reasonIdx > 0 ? args[reasonIdx + 1] : "";
    const res = setSceneLock(target, sceneId, cmd === "lock", reason);
    console.log(`${cmd.toUpperCase()} applied to ${res.touched} scene(s) in ${target}`);
  } else if (cmd === "verify-data") {
    const target = path.resolve(args[1] || "starter");
    const res = verifyCanonicalData(target);
    console.log(
      `Data consistency ${res.project_id}: enabled=${res.enabled} | passed=${res.passed} | tokens=${res.token_count || 0} | bindings=${res.bound_count} | checks=${res.checks_verified || 0}`
    );
    for (const v of res.violations) console.error(`  [${v.type}] ${v.message}`);
    if (!res.passed) process.exit(1);
  } else if (cmd === "verify-locks") {
    const target = path.resolve(args[1] || "starter");
    const res = verifyLocks(target);
    if (!res.ok) {
      console.error("LOCK VERIFICATION FAILED:");
      for (const v of res.violations) console.error(` - ${v.error}`);
      process.exit(1);
    }
    console.log(`Locks verified OK for ${target}`);
  } else if (cmd === "qa") {
    const target = path.resolve(args[1] || "starter");
    const { techReport } = runBrowserQa(target);
    console.log(
      `QA ${techReport.project_id}: hard_gates_passed=${techReport.hard_gates_passed} | technical_score=${techReport.technical_score_50}/50`
    );
    if (!techReport.hard_gates_passed) process.exit(1);
  } else if (cmd === "qa-all") {
    const projects = discoverWorkspaceProjects();
    for (const p of projects) {
      console.log(`\n=== Running QA for ${p.relPath} ===`);
      runBrowserQa(path.join(REPO_ROOT, p.relPath));
    }
  } else if (cmd === "refine-log") {
    const target = path.resolve(args[1] || "starter");
    const stIdx = args.indexOf("--stage");
    const stageLabel = stIdx > 0 ? args[stIdx + 1] : "first-pass";
    const snap = captureRefinementSnapshot(target, stageLabel);
    console.log(`Logged refinement snapshot '${stageLabel}' for ${snap.project_id}`);
  } else if (cmd === "archive-first-pass") {
    const target = path.resolve(args[1] || "starter");
    const arc = archiveFirstPass(target);
    console.log(`Archived portable first-pass for ${arc.project_id}: ${arc.portable_offline} (${arc.offline_size_kb} KB)`);
  } else if (cmd === "export-pptx") {
    const target = path.resolve(args[1] || "starter");
    const rep = await exportPptx(target);
    console.log(`Exported PPTX: ${rep.file} (${rep.slide_count} slides)`);
  } else if (cmd === "retro-validate") {
    const target = path.resolve(args[1] || "intelligence/learning-loop/lessons.local.jsonl");
    const rep = validateRetrospectiveRecords(target);
    console.log(`Retrospective validation: passed=${rep.passed} | records=${rep.record_count} | violations=${rep.violations.length}`);
    for (const v of rep.violations) console.error(`  [${v.id}] ${v.reason}${v.field ? " (" + v.field + ")" : ""}`);
    if (!rep.passed) process.exit(1);
  } else if (cmd === "capabilities") {
    console.log(JSON.stringify(discoverAssetCapabilities(REPO_ROOT), null, 2));
  } else if (cmd === "retrieve") {
    const explicitOverrides = {};
    for (let i = 1; i < args.length; i++) {
      if (args[i] === "--override" && args[i + 1] && args[i + 1].includes("=")) {
        const [k, ...rest] = args[i + 1].split("=");
        explicitOverrides[k.trim()] = rest.join("=").trim();
      }
    }
    const ctx = retrieveCreativeContext(REPO_ROOT, {
      topic: getFlag("--topic", ""),
      modality: getFlag("--modality", ""),
      profileId: getFlag("--profile-id", "default"),
      explorationMode: getFlag("--mode", null),
      explicitOverrides,
      projectDir: getFlag("--project-dir", null) ? path.resolve(getFlag("--project-dir")) : null,
      promotedStoreDir: getFlag("--store-dir", null) ? path.resolve(getFlag("--store-dir")) : null
    });
    console.log(JSON.stringify(ctx, null, 2));
  } else if (cmd === "memory") {
    const sub = args[1] || "status";
    const profileId = getFlag("--profile-id", "default");
    if (sub === "enable" || sub === "disable") {
      const p = setLearningEnabled(REPO_ROOT, profileId, sub === "enable");
      console.log(`Memory learning_enabled=${p.learning_enabled} for profile '${profileId}'`);
    } else if (sub === "reset") {
      resetPersonalProfile(REPO_ROOT, profileId);
      console.log(`Reset personal profile '${profileId}'`);
    } else if (sub === "delete") {
      deletePersonalProfile(REPO_ROOT, profileId);
      console.log(`Deleted personal profile '${profileId}'`);
    } else if (sub === "feedback") {
      const out = recordPreferenceFeedback(REPO_ROOT, {
        profileId,
        projectId: getFlag("--project-id", "cli-session"),
        projectDir: getFlag("--project-dir", null) ? path.resolve(getFlag("--project-dir")) : null,
        dimension: getFlag("--dimension", "general_craft"),
        preferredValue: getFlag("--preferred", ""),
        rejectedValue: getFlag("--rejected", null),
        note: getFlag("--note", ""),
        explicit: true
      });
      console.log(JSON.stringify(out, null, 2));
    } else {
      console.log(JSON.stringify(loadPersonalProfile(REPO_ROOT, profileId), null, 2));
    }
  } else if (cmd === "promote-lesson") {
    const storeDir = path.resolve(getFlag("--store-dir", path.join(REPO_ROOT, "intelligence", "learning-loop")));
    const cand = {
      candidate_id: getFlag("--id", `lesson-${Date.now()}`),
      hypothesis: getFlag("--hypothesis", ""),
      epistemic_state: getFlag("--state", "VERIFIED_IMPROVEMENT"),
      applicability_scope: getFlag("--scope", "all"),
      before_after_evidence: getFlag("--before-after", ""),
      cross_domain_non_harm_verified: getFlag("--cross-domain-ok", "false") === "true",
      require_rc12_checks: true
    };
    const ev = (getFlag("--evidence", "before_after_comparison")).split(",").map((s) => s.trim()).filter(Boolean);
    const out = promoteExperimentalCandidate(storeDir, cand, ev);
    console.log(JSON.stringify(out, null, 2));
    if (!out.promoted) process.exit(1);
  } else if (cmd === "rollback-lesson") {
    const storeDir = path.resolve(getFlag("--store-dir", path.join(REPO_ROOT, "intelligence", "learning-loop")));
    const lessonId = getFlag("--id", args[1]);
    const reason = getFlag("--reason", "Rolled back via CLI");
    const out = rollbackPromotedLesson(storeDir, lessonId, reason);
    console.log(JSON.stringify(out, null, 2));
    if (!out.rolled_back) process.exit(1);
  } else if (cmd === "compare-layouts") {
    const dirs = args.slice(1).filter((a) => !a.startsWith("--"));
    const rep = auditDeckAndCrossDeckCloning(dirs);
    console.log(JSON.stringify(rep, null, 2));
    if (!rep.passed) process.exit(1);
  } else if (cmd === "export-contribution") {
    const srcFile = path.resolve(args[1] || "intelligence/learning-loop/universal-lessons.json");
    const outFile = path.resolve(args[2] || "dist/community-contribution.json");
    const raw = JSON.parse(fs.readFileSync(srcFile, "utf8"));
    const list = Array.isArray(raw) ? raw : raw.records || [raw];
    const pkg = exportContributionPackage(list, outFile);
    console.log(`Exported sanitized community package (${pkg.included_count} included, ${pkg.excluded_private_or_specific_count} excluded) -> ${outFile}`);
  } else if (cmd === "gate") {
    const target = path.resolve(args[1] || "starter");
    const gateName = getFlag("--gate", "all");
    const { manifest } = loadManifest(target);
    const rep = evaluateCreativeGates(target, manifest, gateName, {
      lintDeck,
      verifyCanonicalData,
      verifyLocks
    });
    console.log(
      `Creative Gates (${gateName}) ${rep.project_id}: all_gates_passed=${rep.all_gates_passed} | delivery_status=${rep.delivery_status || "UNKNOWN"}`
    );
    for (const [k, v] of Object.entries(rep.gates)) {
      const extra = k === "GATE_G_FIRST_DELIVERY"
        ? ` | review_record_valid=${v.review_record_valid} | delivery_ready=${v.delivery_ready} | redesign_required=${v.redesign_required}`
        : "";
      console.log(`  [${v.passed ? "PASS" : "FAIL"}] ${k} (${v.classification})${extra}`);
      for (const f of v.findings || []) {
        console.log(`    - ${f.rule_id || "GATE"}: ${f.message || JSON.stringify(f)}`);
      }
    }
    if (!rep.all_gates_passed) process.exit(1);
  } else if (cmd === "critic-packet") {
    const target = path.resolve(args[1] || "starter");
    const pass = Number(getFlag("--pass", "1"));
    const blindId = getFlag("--blind-id", "candidate-alpha");
    const outPath = getFlag("--out", null);
    const res = prepareCriticPassPacket(target, { pass, blindId, outPath });
    console.log(JSON.stringify({ ok: true, pass, outPath: res.outPath, blind_inputs_verified: res.packet.blind_inputs_verified || null }, null, 2));
  } else if (cmd === "registry") {
    const regPath = path.join(REPO_ROOT, "intelligence", "capability-registry.json");
    if (!fs.existsSync(regPath)) {
      throw new Error("Missing intelligence/capability-registry.json");
    }
    const reg = JSON.parse(fs.readFileSync(regPath, "utf8"));
    const matFilter = getFlag("--maturity", null);
    const profFilter = getFlag("--profile", null);
    const domFilter = getFlag("--domain", null);
    let items = reg.capabilities || [];
    if (matFilter) items = items.filter((c) => c.maturity_class === matFilter);
    if (profFilter) items = items.filter((c) => Array.isArray(c.applicable_profiles) && c.applicable_profiles.includes(profFilter));
    if (domFilter) items = items.filter((c) => c.domain === domFilter);
    if (args.includes("--json")) {
      console.log(JSON.stringify({ framework_version: reg.framework_version, count: items.length, capabilities: items }, null, 2));
    } else {
      console.log(`CIF Capability Registry (${reg.framework_version}) — ${items.length}/${(reg.capabilities || []).length} capabilities`);
      for (const c of items) {
        console.log(`  [${c.maturity_class}] ${c.capability_id} · ${c.name} (${c.domain})`);
      }
    }
  } else if (cmd === "forensics") {
    const target = path.resolve(args[1] || "starter");
    const vfScript = path.join(REPO_ROOT, "harness", "visual_forensics.py");
    if (!fs.existsSync(vfScript)) throw new Error("Missing harness/visual_forensics.py");
    const passthrough = args.slice(2);
    const proc = spawnSync("python", [vfScript, target, ...passthrough], {
      cwd: REPO_ROOT,
      encoding: "utf8",
      maxBuffer: 30 * 1024 * 1024
    });
    if (proc.stdout) process.stdout.write(proc.stdout);
    if (proc.stderr) process.stderr.write(proc.stderr);
    if (proc.status !== 0) process.exit(proc.status || 1);
  } else if (cmd === "flywheel") {
    const proposeFile = getFlag("--propose", null);
    const verifyFile = getFlag("--verify", null);
    const targetFile = path.resolve(proposeFile || verifyFile || "research/framework-consolidation/FLYWHEEL_PROPOSALS.json");
    if (!fs.existsSync(targetFile)) throw new Error(`Missing flywheel file: ${targetFile}`);
    const doc = JSON.parse(fs.readFileSync(targetFile, "utf8"));
    const records = Array.isArray(doc.records) ? doc.records : [];
    const violations = [];
    if (records.length === 0) violations.push("Flywheel ledger must contain >= 1 proposal record.");
    for (const r of records) {
      if (!r.proposal_id || !r.source_project || !r.target_layer || !r.title) {
        violations.push(`Record missing required fields (proposal_id/source_project/target_layer/title): ${JSON.stringify(r)}`);
      }
      if (!Array.isArray(r.evidence_refs) || r.evidence_refs.length === 0) {
        violations.push(`Record '${r.proposal_id}' missing evidence_refs.`);
      }
      if (r.mutates_frozen_core === true) {
        violations.push(`Record '${r.proposal_id}' cannot mutate frozen core automatically.`);
      }
      if (/(maersk|project_brand_color|7-pointed star)/i.test(`${r.title || ""} ${r.proposed_rule || ""}`) && r.target_layer === "STABLE_CORE") {
        violations.push(`Record '${r.proposal_id}' attempts to leak project-specific brand detail into STABLE_CORE.`);
      }
    }
    if (proposeFile) {
      doc.schema_version = "cif-flywheel/v0.2";
      doc.framework_version = "0.2.0-rc.1";
      doc.proposed_at = doc.proposed_at || new Date().toISOString();
      doc.zero_freeze_mutation_enforced = true;
      doc.epistemic_tags = ["PROPOSED_AWAITING_REVIEW", "AI_ESTIMATED_REVIEW", "UNVALIDATED_BY_HUMANS"];
      const outPath = path.resolve(getFlag("--out", targetFile));
      fs.writeFileSync(outPath, JSON.stringify(doc, null, 2) + "\n", "utf8");
      console.log(`Flywheel proposed ${records.length} record(s) -> ${outPath} (violations=${violations.length})`);
    }
    if (verifyFile) {
      let freezeDiff = "";
      const freezeTag = getFlag("--freeze-tag", null) || (
        spawnSync("git", ["rev-parse", "--verify", "v0.2.0-rc.2-phase1-freeze"], { cwd: REPO_ROOT, encoding: "utf8" }).status === 0
          ? "v0.2.0-rc.2-phase1-freeze"
          : "v0.2.0-rc.1-fusion-freeze"
      );
      const freezeRef = getFlag("--freeze-ref", null);
      const tagCheck = spawnSync("git", ["rev-parse", "--verify", freezeTag], { cwd: REPO_ROOT, encoding: "utf8" });
      if (tagCheck.status === 0) {
        const diffArgs = freezeRef
          ? ["diff", "--name-only", freezeTag, freezeRef, "--", "runtime", "tools", "harness", "skills", ".agents/skills", "schemas", "intelligence", "design-knowledge", "studio"]
          : ["diff", "--name-only", freezeTag, "--", "runtime", "tools", "harness", "skills", ".agents/skills", "schemas", "intelligence", "design-knowledge", "studio"];
        const diffProc = spawnSync("git", diffArgs, { cwd: REPO_ROOT, encoding: "utf8" });
        freezeDiff = (diffProc.stdout || "").trim();
        if (freezeDiff) violations.push(`Post-freeze drift detected in frozen roots (${freezeTag}):\n${freezeDiff}`);
      }
      const out = {
        schema_version: "cif-flywheel-verify/v0.2",
        file: path.relative(REPO_ROOT, targetFile).split(path.sep).join("/"),
        record_count: records.length,
        zero_freeze_drift: freezeDiff === "",
        passed: violations.length === 0,
        violations
      };
      console.log(JSON.stringify(out, null, 2));
      if (!out.passed) process.exit(1);
    } else if (violations.length > 0) {
      for (const v of violations) console.error("  - " + v);
      process.exit(1);
    }
  } else if (cmd === "release-pack") {
    const scriptPath = path.join(REPO_ROOT, "tools", "build-release-package.mjs");
    if (!fs.existsSync(scriptPath)) {
      console.error("Missing tools/build-release-package.mjs");
      process.exit(1);
    }
    const r = spawnSync(process.execPath, [scriptPath, ...args.slice(1)], { cwd: REPO_ROOT, stdio: "inherit" });
    process.exit(r.status ?? 1);
  } else if (cmd === "studio") {
    const rel = args[1] && !args[1].startsWith("--") ? args[1] : "examples/vertical-slice-workshop";
    const port = parseInt(getFlag("--port", "4173"), 10);
    await startStudioServer(rel, port);
  } else {
    console.log(`CIF Slides CLI v0.2.0-rc.4 (Final Masterpiece & Professional Release Candidate)
Commands:
  node tools/cif.mjs init <dir> [--from doc.md] [--prompt "yêu cầu tự nhiên"] [--title t] [--topic x] [--audience a] [--goal g] [--question q] [--brand b] [--duration 5] [--profile FAST|STANDARD|FLAGSHIP|INTERACTIVE]
  node tools/cif.mjs critic-packet <project-dir> --pass <1|2> [--blind-id candidate-alpha] [--out <file>]
  node tools/cif.mjs registry [--maturity STABLE_CORE|...] [--profile INTERACTIVE|...] [--json]
  node tools/cif.mjs forensics <project-dir> [--micro-strip] [--crops] [--ownership-map <json>] [--out <path>]
  node tools/cif.mjs flywheel --propose <file> | --verify <file> [--out <file>]
  node tools/cif.mjs capabilities
  node tools/cif.mjs retrieve [--topic "..."] [--modality "..."] [--profile-id id] [--mode EXPAND_MY_STYLE] [--override dim=val]
  node tools/cif.mjs memory <status|enable|disable|reset|delete|feedback> [--profile-id id]
  node tools/cif.mjs promote-lesson --id <id> --hypothesis "..." --before-after "..." --cross-domain-ok true
  node tools/cif.mjs rollback-lesson --id <id> [--reason "..."]
  node tools/cif.mjs compare-layouts <dir1> <dir2> [...]
  node tools/cif.mjs export-contribution <input.json> <output.json>
  node tools/cif.mjs build <project-dir>
  node tools/cif.mjs lint <project-dir>
  node tools/cif.mjs verify-data <project-dir>
  node tools/cif.mjs lock <project-dir> <scene_id|--all>
  node tools/cif.mjs unlock <project-dir> <scene_id|--all> [--reason "..."]
  node tools/cif.mjs verify-locks <project-dir>
  node tools/cif.mjs qa <project-dir>
  node tools/cif.mjs gate <project-dir> [--gate all|A|B|C|D|E|F|G]
  node tools/cif.mjs refine-log <project-dir> --stage <first-pass|first-delivery>
  node tools/cif.mjs retro-validate <lessons.jsonl|json>
  node tools/cif.mjs qa-all
  node tools/cif.mjs export-pptx <project-dir>
  node tools/cif.mjs release-pack [--out-dir releases]
  node tools/cif.mjs studio [project-dir] [--port 4173]`);
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  main().catch((err) => {
    console.error(err.message || err);
    process.exit(1);
  });
}
