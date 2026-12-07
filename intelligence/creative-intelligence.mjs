import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

/* ==========================================================================
   CIF Slides RC.11 — Executable Creative Intelligence Engine
   Gate A (12-Layer Content Intelligence) · Gate B (Divergent Creative Search)
   Gate C (Semantic Representation Contract) · 12-Axis Calibrated Critic
   6-Layer Scoped Learning + Verified Promotion & Regression Rollback
   ========================================================================== */

export const RC11_CONTENT_LAYERS = [
  "main_thesis",
  "key_messages",
  "supporting_evidence",
  "causal_relationships",
  "system_structure",
  "temporal_progression",
  "spatial_relationships",
  "quantitative_relationships",
  "human_relevance",
  "emotional_potential",
  "audience_knowledge_gaps",
  "expected_decisions_or_actions"
];

export const RC11_SOURCE_VALIDITY_STATES = [
  "EMPIRICAL_CITED",
  "ILLUSTRATIVE_PARAMETRIC_MODEL",
  "CONCEPTUAL_SCHEMATIC"
];

export const RC11_CRITIC_AXES_12 = [
  "content_integrity",
  "communication_quality",
  "creative_concept",
  "typography",
  "composition",
  "asset_craftsmanship",
  "visual_representation",
  "narrative_continuity",
  "motion_quality",
  "interaction_value",
  "presenter_usability",
  "whole_experience_quality"
];

const BAND_RANK = {
  BROKEN: 0,
  MEDIOCRE: 1,
  ACCEPTABLE: 2,
  CANDIDATE_PROFESSIONAL: 3,
  PROFESSIONAL_CANDIDATE: 3,
  CANDIDATE_STRONG: 4,
  DISTINCTIVE_CANDIDATE: 4,
  EXCEPTIONAL_CANDIDATE: 5
};

const BANNED_HYPE = /\b(WORLD[- ]CLASS|MASTERPIECE|PRODUCTION[- ]PROVEN|OWNER_ACCEPTED|HUMAN_ACCEPTED)\b/i;

function isSubstantive(val, minLen = 10) {
  if (Array.isArray(val)) return val.length > 0 && val.some((x) => isSubstantive(x, Math.min(6, minLen)));
  if (val && typeof val === "object") return Object.keys(val).length > 0;
  return typeof val === "string" && val.trim().length >= minLen;
}

// --------------------------------------------------------------------------
// GATE A — 12-Layer Deep Content Intelligence (content-intelligence.json)
// --------------------------------------------------------------------------
export function validateContentIntelligence(doc) {
  const findings = [];
  if (!doc || typeof doc !== "object") {
    return [{
      rule_id: "CONT-001",
      severity: "HARD_RULE",
      gate: "GATE_A",
      location: "content-intelligence.json",
      message: "Missing content-intelligence.json (12-layer Deep Content Analysis required by RC.11 Gate A)."
    }];
  }

  const layers = doc.layers || doc;
  for (const key of RC11_CONTENT_LAYERS) {
    if (!isSubstantive(layers[key], 8)) {
      findings.push({
        rule_id: "CONT-001",
        severity: "HARD_RULE",
        gate: "GATE_A",
        location: `content-intelligence.json#${key}`,
        message: `Missing or shallow content layer '${key}'.`
      });
    }
  }

  const targets = doc.audience_cognitive_targets || {};
  for (const tk of ["know", "understand", "feel", "remember", "spoken_not_shown"]) {
    if (!isSubstantive(targets[tk], 6)) {
      findings.push({
        rule_id: "CONT-002",
        severity: "HARD_RULE",
        gate: "GATE_A",
        location: `content-intelligence.json#audience_cognitive_targets.${tk}`,
        message: `Missing audience cognitive target '${tk}' (including explicit spoken_not_shown separation).`
      });
    }
  }

  const opps = Array.isArray(doc.hidden_creative_opportunities) ? doc.hidden_creative_opportunities : [];
  if (opps.length < 2) {
    findings.push({
      rule_id: "CONT-003",
      severity: "HARD_RULE",
      gate: "GATE_A",
      location: "content-intelligence.json#hidden_creative_opportunities",
      message: `Expected >= 2 hidden creative opportunities beyond textbook definition openings (got ${opps.length}).`
    });
  }
  return findings;
}

// --------------------------------------------------------------------------
// GATE B — Divergent Creative Search, Prototype Screening & Key-Scene Decision Point
// --------------------------------------------------------------------------
function inspectPrototypeArtifact(absPath) {
  const ext = path.extname(absPath).toLowerCase();
  const buf = fs.readFileSync(absPath);
  const rawSha256 = crypto.createHash("sha256").update(buf).digest("hex");
  const byteSize = buf.length;

  if ([".png", ".jpg", ".jpeg", ".webp"].includes(ext)) {
    const isPng = buf.length >= 8 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
    const isJpg = buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
    const isWebp = buf.length >= 12 && buf.subarray(0, 4).toString("ascii") === "RIFF" && buf.subarray(8, 12).toString("ascii") === "WEBP";
    const validMagic = (ext === ".png" && isPng) || ([".jpg", ".jpeg"].includes(ext) && isJpg) || (ext === ".webp" && isWebp);
    return {
      kind: "raster",
      byteSize,
      rawSha256,
      normalizedContentSha256: rawSha256,
      colorAgnosticStructureSig: null,
      isBlank: !validMagic || byteSize < 512,
      visibleTextLen: 0,
      stageMediaCount: validMagic ? 1 : 0
    };
  }

  const rawText = buf.toString("utf8");
  const bodyMatch = rawText.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i);
  const bodyHtml = bodyMatch ? bodyMatch[1] : rawText;
  const noScriptStyle = bodyHtml
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ");
  const visibleText = noScriptStyle
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
  const stageMediaCount = (noScriptStyle.match(/<(svg|canvas|img|video)\b/gi) || []).length;
  const isBlank = visibleText.length < 12 && stageMediaCount === 0;

  const normalizedHtml = rawText
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
  const normalizedContentSha256 = crypto.createHash("sha256").update(normalizedHtml, "utf8").digest("hex");

  // Color-agnostic structural signature: catches pure CSS palette swaps keeping identical DOM + copy
  const tagSeq = (noScriptStyle.match(/<\/?[a-z][a-z0-9-]*/gi) || []).map((t) => t.toLowerCase()).join(",");
  const normWords = visibleText.toLowerCase().replace(/\s+/g, " ");
  const colorAgnosticStructureSig = isBlank
    ? null
    : crypto.createHash("sha256").update(`${tagSeq}||${normWords}`, "utf8").digest("hex");

  return {
    kind: "html",
    byteSize,
    rawSha256,
    normalizedContentSha256,
    colorAgnosticStructureSig,
    isBlank,
    visibleTextLen: visibleText.length,
    stageMediaCount
  };
}

export function normalizeCreativeSearchRecord(doc, profile = "STANDARD") {
  if (!doc || typeof doc !== "object") {
    return {
      normalized: null,
      legacy_migrated: false,
      schema_version: null,
      has_concept_options: false,
      option_paths: []
    };
  }
  const schema = String(doc.schema_version || "cif-creative-search/rc11");
  const hasConceptOptions = Array.isArray(doc.concept_options) && doc.concept_options.length > 0;
  const isLegacy = schema !== "cif-creative-search/rc14" && !hasConceptOptions;
  const optionPaths = hasConceptOptions
    ? doc.concept_options.map((o) => o && o.entry_path).filter(Boolean)
    : Array.isArray(doc.prototype_artifacts)
      ? doc.prototype_artifacts.filter(Boolean)
      : [];

  return {
    normalized: {
      ...doc,
      profile,
      option_paths: optionPaths
    },
    legacy_migrated: isLegacy,
    schema_version: schema,
    has_concept_options: hasConceptOptions,
    option_paths: optionPaths
  };
}

export function validateCreativeSearch(doc, profile = "STANDARD", projectDir = null, opts = {}) {
  const findings = [];
  if (!doc || typeof doc !== "object") {
    return [{
      rule_id: "SEARCH-001",
      severity: "HARD_RULE",
      gate: "GATE_B",
      location: "creative-search.json",
      message: "Missing creative-search.json (Divergent Creative Search & Rejection Log required by Gate B)."
    }];
  }

  const isPhase1Contract =
    doc.schema_version === "cif-creative-search/rc14" ||
    opts.contractVer === "rc14" ||
    Array.isArray(doc.concept_options);
  const directionDecision = doc.direction_decision && typeof doc.direction_decision === "object" ? doc.direction_decision : null;
  const awaitingOwnerDirection = directionDecision && directionDecision.selection_mode === "AWAITING_OWNER_DIRECTION";

  const minCandidates = profile === "FAST" ? 2 : isPhase1Contract ? 2 : 3;
  const candidates = Array.isArray(doc.candidates) ? doc.candidates : [];
  if (candidates.length < minCandidates) {
    findings.push({
      rule_id: "SEARCH-001",
      severity: "HARD_RULE",
      gate: "GATE_B",
      location: "creative-search.json#candidates",
      message: `Profile '${profile}' requires >= ${minCandidates} genuinely distinct concepts (got ${candidates.length}).`
    });
  }

  const reqFields = [
    "concept_id",
    "big_idea",
    "opening_hook",
    "visual_world",
    "narrative_engine",
    "central_visual_subject",
    "primary_representation_method",
    "headline_art_direction",
    "interaction_strategy",
    "motion_philosophy",
    "closing_resolution",
    "feasibility_cost"
  ];

  const structuralSignatures = new Set();
  for (const c of candidates) {
    for (const f of reqFields) {
      if (!isSubstantive(c[f], 4)) {
        findings.push({
          rule_id: "SEARCH-002",
          severity: "HARD_RULE",
          gate: "GATE_B",
          location: `creative-search.json#${c.concept_id || "unknown"}.${f}`,
          message: `Concept candidate missing required field '${f}'.`
        });
      }
    }
    const sig = [
      String(c.narrative_engine || "").trim().toLowerCase(),
      String(c.central_visual_subject || "").trim().toLowerCase(),
      String(c.primary_representation_method || "").trim().toLowerCase()
    ].join("||");
    structuralSignatures.add(sig);
  }

  // SEARCH-DIV-001: Reject cosmetic dark-vs-light-vs-blue color swaps masquerading as distinct concepts!
  if (candidates.length >= 2 && structuralSignatures.size < candidates.length) {
    findings.push({
      rule_id: "SEARCH-DIV-001",
      severity: "HARD_RULE",
      gate: "GATE_B",
      location: "creative-search.json#candidates",
      message: `Cosmetic concept cloning detected: ${candidates.length} candidates collapsed into only ${structuralSignatures.size} unique (narrative_engine + central_visual_subject + primary_representation_method) signatures. Palette swaps are NOT distinct concepts.`
    });
  }

  const rejected = Array.isArray(doc.rejected_concepts) ? doc.rejected_concepts : [];
  if (!awaitingOwnerDirection && (rejected.length < 1 || rejected.some((r) => !isSubstantive(r.rejection_reason, 18)))) {
    findings.push({
      rule_id: "SEARCH-REJ-001",
      severity: "HARD_RULE",
      gate: "GATE_B",
      location: "creative-search.json#rejected_concepts",
      message: "Rejection Intelligence requires >= 1 explicitly rejected concept with concrete rejection_reason (>= 18 chars)."
    });
  }

  if (!awaitingOwnerDirection && (!doc.selected_concept || !isSubstantive(doc.selection_rationale, 20))) {
    findings.push({
      rule_id: "SEARCH-SEL-001",
      severity: "HARD_RULE",
      gate: "GATE_B",
      location: "creative-search.json#selected_concept",
      message: "Missing selected_concept or substantive selection_rationale."
    });
  }

  if (profile !== "FAST") {
    const norm = normalizeCreativeSearchRecord(doc, profile);
    const protos = norm.option_paths;
    if (protos.length < 2) {
      findings.push({
        rule_id: "SEARCH-PROTO-001",
        severity: "HARD_RULE",
        gate: "GATE_B",
        location: isPhase1Contract ? "creative-search.json#concept_options" : "creative-search.json#prototype_artifacts",
        message: `Profile '${profile}' requires >= 2 rendered/runnable key-scene concept artifacts before full deck commitment.`
      });
    } else if (projectDir) {
      const seenResolved = new Map();
      const seenRawHash = new Map();
      const seenNormHash = new Map();
      const seenColorAgnostic = new Map();

      for (const rel of protos) {
        const abs = path.resolve(projectDir, rel);
        if (!fs.existsSync(abs)) {
          findings.push({
            rule_id: "SEARCH-PROTO-001",
            severity: "HARD_RULE",
            gate: "GATE_B",
            location: "creative-search.json#prototype_artifacts",
            message: `Declared prototype artifact not found on disk: '${rel}'.`
          });
          continue;
        }
        if (seenResolved.has(abs)) {
          findings.push({
            rule_id: "SEARCH-PROTO-DUP",
            severity: "HARD_RULE",
            gate: "GATE_B",
            location: rel,
            message: `Duplicate prototype path: '${rel}' points to the same file as '${seenResolved.get(abs)}'.`
          });
          continue;
        }
        seenResolved.set(abs, rel);

        const info = inspectPrototypeArtifact(abs);
        if (info.isBlank) {
          findings.push({
            rule_id: "SEARCH-PROTO-BLANK",
            severity: "HARD_RULE",
            gate: "GATE_B",
            location: rel,
            message: `Blank or empty-shell prototype artifact '${rel}' (visibleText=${info.visibleTextLen}, stageMedia=${info.stageMediaCount}, bytes=${info.byteSize}) cannot pass Gate B.`
          });
          continue;
        }

        if (seenRawHash.has(info.rawSha256) || seenNormHash.has(info.normalizedContentSha256)) {
          const prev = seenRawHash.get(info.rawSha256) || seenNormHash.get(info.normalizedContentSha256);
          findings.push({
            rule_id: "SEARCH-PROTO-DUP",
            severity: "HARD_RULE",
            gate: "GATE_B",
            location: rel,
            message: `Duplicate or renamed prototype artifact detected: '${rel}' has identical content to '${prev}'.`
          });
        } else {
          seenRawHash.set(info.rawSha256, rel);
          seenNormHash.set(info.normalizedContentSha256, rel);
        }

        if (info.colorAgnosticStructureSig) {
          if (seenColorAgnostic.has(info.colorAgnosticStructureSig)) {
            const prev = seenColorAgnostic.get(info.colorAgnosticStructureSig);
            findings.push({
              rule_id: "SEARCH-DIV-002",
              severity: "HARD_RULE",
              gate: "GATE_B",
              location: rel,
              message: `Cosmetic color-swap screening hit: '${rel}' and '${prev}' share identical DOM structure and visible copy (differing only by CSS color/style values). Hash/DOM screening cannot accept color swaps; critic/Owner comparison is required for genuine comprehension differences.`
            });
          } else {
            seenColorAgnostic.set(info.colorAgnosticStructureSig, rel);
          }
        }
      }

      // SEARCH-GROUND-001: If brief declares no VND/currency conversion, forbid invented currency figures inside option studies
      const briefPath = path.join(projectDir, "brief.json");
      if (fs.existsSync(briefPath)) {
        try {
          const br = JSON.parse(fs.readFileSync(briefPath, "utf8"));
          const gapsText = [
            ...(Array.isArray(br.missing_inputs_detected) ? br.missing_inputs_detected : []),
            ...((br.source_constraints && Array.isArray(br.source_constraints.missing_or_pending_inputs)) ? br.source_constraints.missing_or_pending_inputs : [])
          ].join(" ");
          const forbidsCurrency = /(?:chưa\s+có\s+bảng\s+giá|chưa\s+quy\s+đổi\s+thành\s+tiền|không\s+(?:tự\s+)?(?:bịa|quy\s+đổi)[^.]*(?:vnđ|tiền))/iu.test(gapsText);
          if (forbidsCurrency) {
            for (const rel of protos) {
              const abs = path.resolve(projectDir, rel);
              if (!fs.existsSync(abs) || !/\.html?$/i.test(abs)) continue;
              const vis = fs.readFileSync(abs, "utf8")
                .replace(/<script[\s\S]*?<\/script>/gi, " ")
                .replace(/<style[\s\S]*?<\/style>/gi, " ")
                .replace(/<[^>]+>/g, " ");
              if (/\d[\d.,]*\s*(?:triệu|tỷ|nghìn|ngàn)?\s*(?:vnđ|vnd|đồng|₫)(?![\p{L}\p{N}_])/iu.test(vis)) {
                findings.push({
                  rule_id: "SEARCH-GROUND-001",
                  severity: "HARD_RULE",
                  gate: "GATE_B",
                  location: rel,
                  message: `Option prototype '${rel}' contains an invented currency figure despite brief declaring no currency/price table.`
                });
              }
            }
          }
        } catch (_) {}
      }
    }

    // Phase 1 (rc14) Key-Scene Decision Point & Executable Options Contract
    if (isPhase1Contract) {
      const dp = doc.decision_point;
      if (!dp || typeof dp !== "object") {
        findings.push({
          rule_id: "SEARCH-DEC-001",
          severity: "HARD_RULE",
          gate: "GATE_B",
          location: "creative-search.json#decision_point",
          message: "Phase 1 Gate B requires a decision_point locking shared target_scene_id, meaning, event/actors, duration, and budget."
        });
      } else {
        for (const f of ["target_scene_id", "shared_core_meaning", "shared_event_and_actors", "shared_budget_and_viewport"]) {
          if (!isSubstantive(dp[f], 4)) {
            findings.push({
              rule_id: "SEARCH-DEC-001",
              severity: "HARD_RULE",
              gate: "GATE_B",
              location: `creative-search.json#decision_point.${f}`,
              message: `Missing required decision_point field '${f}'.`
            });
          }
        }
        if (!(typeof dp.shared_duration_sec === "number" && dp.shared_duration_sec > 0)) {
          findings.push({
            rule_id: "SEARCH-DEC-001",
            severity: "HARD_RULE",
            gate: "GATE_B",
            location: "creative-search.json#decision_point.shared_duration_sec",
            message: "decision_point.shared_duration_sec must be a positive number."
          });
        }
      }

      const options = Array.isArray(doc.concept_options) ? doc.concept_options : [];
      const mechSet = new Set();
      const captureHashes = new Map();
      const validModalities = ["static", "typographic", "footage", "motion", "interactive"];

      for (const opt of options) {
        const oid = (opt && opt.option_id) || "unknown";
        if (!opt || typeof opt !== "object") continue;
        for (const f of ["option_id", "title", "entry_path", "comprehension_mechanism"]) {
          if (!isSubstantive(opt[f], 4)) {
            findings.push({
              rule_id: "SEARCH-OPT-001",
              severity: "HARD_RULE",
              gate: "GATE_B",
              location: `creative-search.json#concept_options.${oid}.${f}`,
              message: `Concept option '${oid}' missing required field '${f}'.`
            });
          }
        }
        if (!validModalities.includes(opt.modality)) {
          findings.push({
            rule_id: "SEARCH-OPT-001",
            severity: "HARD_RULE",
            gate: "GATE_B",
            location: `creative-search.json#concept_options.${oid}.modality`,
            message: `Concept option '${oid}' has invalid modality '${opt.modality}'. Expected one of: ${validModalities.join(" | ")}.`
          });
        }
        if (!Array.isArray(opt.states_or_beats) || opt.states_or_beats.length === 0) {
          findings.push({
            rule_id: "SEARCH-OPT-001",
            severity: "HARD_RULE",
            gate: "GATE_B",
            location: `creative-search.json#concept_options.${oid}.states_or_beats`,
            message: `Concept option '${oid}' must record >= 1 state or beat describing what audiences see.`
          });
        }
        mechSet.add(String(opt.comprehension_mechanism || "").trim().toLowerCase());

        const caps = Array.isArray(opt.captures) ? opt.captures : [];
        if (caps.length === 0) {
          findings.push({
            rule_id: "SEARCH-OPT-002",
            severity: "HARD_RULE",
            gate: "GATE_B",
            location: `creative-search.json#concept_options.${oid}.captures`,
            message: `Concept option '${oid}' requires >= 1 rendered capture PNG/JPG so options can be visually compared directly.`
          });
        } else if (projectDir) {
          for (const capRel of caps) {
            const capAbs = path.resolve(projectDir, capRel);
            if (!fs.existsSync(capAbs)) {
              findings.push({
                rule_id: "SEARCH-OPT-002",
                severity: "HARD_RULE",
                gate: "GATE_B",
                location: capRel,
                message: `Capture file '${capRel}' for option '${oid}' not found on disk.`
              });
            } else {
              const capInfo = inspectPrototypeArtifact(capAbs);
              if (capInfo.isBlank) {
                findings.push({
                  rule_id: "SEARCH-PROTO-BLANK",
                  severity: "HARD_RULE",
                  gate: "GATE_B",
                  location: capRel,
                  message: `Capture file '${capRel}' for option '${oid}' is blank or invalid raster image.`
                });
              } else if (captureHashes.has(capInfo.rawSha256) && captureHashes.get(capInfo.rawSha256).oid !== oid) {
                findings.push({
                  rule_id: "SEARCH-PROTO-DUP",
                  severity: "HARD_RULE",
                  gate: "GATE_B",
                  location: capRel,
                  message: `Capture '${capRel}' for option '${oid}' is byte-identical to '${captureHashes.get(capInfo.rawSha256).rel}' on '${captureHashes.get(capInfo.rawSha256).oid}'.`
                });
              } else {
                captureHashes.set(capInfo.rawSha256, { oid, rel: capRel });
              }
            }
          }
        }

        // Motion/interactive options must include a real-pace playback clip; static/typographic options need NONE!
        if (["motion", "interactive"].includes(opt.modality)) {
          if (!isSubstantive(opt.playback_clip, 4)) {
            findings.push({
              rule_id: "SEARCH-PROTO-MOTION",
              severity: "HARD_RULE",
              gate: "GATE_B",
              location: `creative-search.json#concept_options.${oid}.playback_clip`,
              message: `Motion/interactive option '${oid}' requires a real-pace playback_clip (.webm/.mp4) recorded at presentation speed.`
            });
          } else if (projectDir) {
            const clipAbs = path.resolve(projectDir, opt.playback_clip);
            if (!fs.existsSync(clipAbs) || fs.statSync(clipAbs).size < 4096) {
              findings.push({
                rule_id: "SEARCH-PROTO-MOTION",
                severity: "HARD_RULE",
                gate: "GATE_B",
                location: opt.playback_clip,
                message: `Motion playback clip '${opt.playback_clip}' for option '${oid}' is missing or too small (< 4 KB).`
              });
            }
          }
        }
      }

      if (options.length >= 2 && mechSet.size < options.length) {
        findings.push({
          rule_id: "SEARCH-DIV-001",
          severity: "HARD_RULE",
          gate: "GATE_B",
          location: "creative-search.json#concept_options",
          message: `Concept options must use distinct comprehension_mechanism descriptions (${mechSet.size} unique across ${options.length} options).`
        });
      }

      // SEARCH-REP-001 (RC3 Mastering): FLAGSHIP options declaring primary_representation_method must NOT reuse the same rendering/visual method across options
      if (profile === "FLAGSHIP") {
        const declaredMethods = options
          .map((o) => String((o && o.primary_representation_method) || "").trim().toLowerCase())
          .filter(Boolean);
        if (declaredMethods.length >= 2 && new Set(declaredMethods).size < declaredMethods.length) {
          findings.push({
            rule_id: "SEARCH-REP-001",
            severity: "HARD_RULE",
            gate: "GATE_B",
            location: "creative-search.json#concept_options",
            message: `FLAGSHIP representation-method cloning detected: ${declaredMethods.length} options collapsed into only ${new Set(declaredMethods).size} unique primary_representation_method values. Distinct directions must vary actual visual/rendering architecture, not reuse one flat schematic primitive.`
          });
        }
      }

      if (!directionDecision) {
        findings.push({
          rule_id: "SEARCH-DEC-002",
          severity: "HARD_RULE",
          gate: "GATE_B",
          location: "creative-search.json#direction_decision",
          message: "Missing direction_decision recording selection_mode (AWAITING_OWNER_DIRECTION | PROVISIONAL_AUTONOMOUS_SELECTION | OWNER_SELECTED)."
        });
      } else {
        const validModes = ["AWAITING_OWNER_DIRECTION", "PROVISIONAL_AUTONOMOUS_SELECTION", "OWNER_SELECTED"];
        if (!validModes.includes(directionDecision.selection_mode)) {
          findings.push({
            rule_id: "SEARCH-DEC-002",
            severity: "HARD_RULE",
            gate: "GATE_B",
            location: "creative-search.json#direction_decision.selection_mode",
            message: `Invalid direction_decision.selection_mode '${directionDecision.selection_mode}'.`
          });
        }

        // SEARCH-OWN-001: Owner approval may ONLY be recorded when an explicit human choice artifact exists!
        if (directionDecision.owner_direction_approved === true || directionDecision.selection_mode === "OWNER_SELECTED") {
          const choicePaths = projectDir
            ? [path.join(projectDir, "owner-direction-choice.json"), path.join(projectDir, "directions", "owner-direction-choice.json")]
            : [];
          const foundChoice = choicePaths.find((p) => fs.existsSync(p));
          let choiceValid = false;
          if (foundChoice) {
            try {
              const ch = JSON.parse(fs.readFileSync(foundChoice, "utf8"));
              choiceValid = ch && ch.approved_by_owner === true && Array.isArray(ch.selected_option_ids) && ch.selected_option_ids.length > 0;
            } catch (_) {}
          }
          if (!choiceValid) {
            findings.push({
              rule_id: "SEARCH-OWN-001",
              severity: "HARD_RULE",
              gate: "GATE_B",
              location: "creative-search.json#direction_decision",
              message: "Cannot claim OWNER_SELECTED or owner_direction_approved=true without a real human owner-direction-choice.json artifact."
            });
          }
        }

        if (directionDecision.selection_mode !== "AWAITING_OWNER_DIRECTION") {
          if (directionDecision.direct_inspection_verified !== true) {
            findings.push({
              rule_id: "SEARCH-DEC-002",
              severity: "HARD_RULE",
              gate: "GATE_B",
              location: "creative-search.json#direction_decision.direct_inspection_verified",
              message: "Direct visual inspection of captures/clips (direct_inspection_verified=true) is required before selecting or scaling."
            });
          }
          if (!isSubstantive(directionDecision.rationale, 20)) {
            findings.push({
              rule_id: "SEARCH-DEC-002",
              severity: "HARD_RULE",
              gate: "GATE_B",
              location: "creative-search.json#direction_decision.rationale",
              message: "Selected or synthesized direction requires substantive rationale (>= 20 chars)."
            });
          }
        }

        // SEARCH-SCALE-001: Block scaling to multi-scene deck while awaiting Owner direction
        const sceneCount = opts.manifest && Array.isArray(opts.manifest.scenes) ? opts.manifest.scenes.length : 0;
        if (sceneCount > 1 && directionDecision.selection_mode === "AWAITING_OWNER_DIRECTION") {
          findings.push({
            rule_id: "SEARCH-SCALE-001",
            severity: "HARD_RULE",
            gate: "GATE_B",
            location: "creative-search.json#direction_decision",
            message: `Cannot scale to ${sceneCount} scenes while direction_decision.selection_mode is AWAITING_OWNER_DIRECTION; pause after key-scene options or record provisional autonomous selection.`
          });
        }
      }
    }
  }

  return findings;
}

// --------------------------------------------------------------------------
// GATE C — Semantic Representation Contract (representation-contract.json)
// --------------------------------------------------------------------------
export function validateRepresentationContract(doc, manifest, projectDir = null) {
  const findings = [];
  if (!doc || typeof doc !== "object") {
    return [{
      rule_id: "REP-001",
      severity: "HARD_RULE",
      gate: "GATE_C",
      location: "representation-contract.json",
      message: "Missing representation-contract.json (Semantic Representation Contract required by RC.11 Gate C)."
    }];
  }

  const entries = Array.isArray(doc.scenes) ? doc.scenes : [];
  const byId = new Map(entries.map((e) => [e.scene_id, e]));

  for (const scn of manifest.scenes || []) {
    const rep = byId.get(scn.scene_id);
    if (!rep) {
      findings.push({
        rule_id: "REP-001",
        severity: "HARD_RULE",
        gate: "GATE_C",
        location: `representation-contract.json#${scn.scene_id}`,
        message: `Scene '${scn.scene_id}' missing from representation-contract.json.`
      });
      continue;
    }

    for (const f of ["phenomenon_represented", "representation_modality", "viewer_takeaway", "escalation_justification"]) {
      if (!isSubstantive(rep[f], 8)) {
        findings.push({
          rule_id: "REP-002",
          severity: "HARD_RULE",
          gate: "GATE_C",
          location: `representation-contract.json#${scn.scene_id}.${f}`,
          message: `Scene '${scn.scene_id}' missing required representation field '${f}'.`
        });
      }
    }

    if (!RC11_SOURCE_VALIDITY_STATES.includes(rep.source_validity_status)) {
      findings.push({
        rule_id: "REP-SRC-001",
        severity: "HARD_RULE",
        gate: "GATE_C",
        location: `representation-contract.json#${scn.scene_id}.source_validity_status`,
        message: `Invalid source_validity_status '${rep.source_validity_status}'. Must be one of: ${RC11_SOURCE_VALIDITY_STATES.join(" | ")}.`
      });
    }

    // REP-SEM-001 & REP-SEM-002: Catch unmapped decorative canvas/WebGL/chart visuals AND sine-wave vs domain-plot mismatch
    let hasCanvasOrChart = false;
    let sceneHtml = "";
    if (projectDir && scn.file) {
      const sp = path.join(projectDir, scn.file);
      if (fs.existsSync(sp)) {
        sceneHtml = fs.readFileSync(sp, "utf8");
        hasCanvasOrChart = /<canvas\b|echarts\.init|TRIANGLE_STRIP/i.test(sceneHtml);
      }
    }
    const enc = rep.visual_encoding_map || {};
    const requiresAxes =
      hasCanvasOrChart ||
      ["Chart", "Interactive", "Simulation", "Data"].includes(scn.modality) ||
      /sim|chart|curve|plot|canvas|webgl|echarts/i.test(String(rep.representation_modality || ""));

    if (requiresAxes) {
      const xOk = isSubstantive(enc.x_domain, 6) && !/^(arbitrary|decorative|none|tbd|n\/a)$/i.test(String(enc.x_domain || "").trim());
      const yOk = isSubstantive(enc.y_domain, 6) && !/^(arbitrary|decorative|none|tbd|n\/a)$/i.test(String(enc.y_domain || "").trim());
      if (!xOk || !yOk) {
        findings.push({
          rule_id: "REP-SEM-001",
          severity: "HARD_RULE",
          gate: "GATE_C",
          location: `representation-contract.json#${scn.scene_id}.visual_encoding_map`,
          message: `Unmapped visual/canvas encoding on '${scn.scene_id}': scenes with canvas/WebGL/charts MUST declare meaningful non-decorative x_domain and y_domain physical/quantitative semantics.`
        });
      }
    }

    // REP-SEM-002: Verify what is actually rendered on screen matches the declared domain plot/axes
    if (sceneHtml) {
      const contractText = `${rep.phenomenon_represented || ""} ${rep.representation_modality || ""} ${enc.x_domain || ""} ${enc.y_domain || ""}`;
      const declaresNonWaveDomainPlot =
        /(điện áp|dòng điện|voltage|current|j[\s–-]v|phân cực|polarization|nhiệt độ|áp suất|lưu lượng|discharge|kWh\/m³|mA\/cm²)/i.test(contractText) &&
        !/(sóng|wave|âm học|acoustic|harmonic|dao động|oscillat|tần số|frequency)/i.test(contractText);
      const visibleNoScript = sceneHtml
        .replace(/<script[\s\S]*?<\/script>/gi, " ")
        .replace(/<style[\s\S]*?<\/style>/gi, " ")
        .replace(/<[^>]+>/g, " ");
      const hasSinWaveDraw =
        /Math\.sin\s*\(/i.test(sceneHtml) &&
        /<canvas\b|requestAnimationFrame|lineTo\s*\(|TRIANGLE_STRIP/i.test(sceneHtml);

      if (declaresNonWaveDomainPlot && hasSinWaveDraw) {
        const hasDomainCurveData =
          /(mA\/cm²|V\b|kPa|°C|bar|kWh\/m³|m³\/s)/i.test(visibleNoScript) &&
          !/(sin\s*\([^)]*(?:phase|freq|t\s*\*|time))/i.test(sceneHtml);
        if (!hasDomainCurveData) {
          findings.push({
            rule_id: "REP-SEM-002",
            severity: "HARD_RULE",
            gate: "GATE_C",
            location: `${scn.file}`,
            message: `Rendered visual mismatch on '${scn.scene_id}': contract declares a physical/quantitative plot (${enc.x_domain || ""} vs ${enc.y_domain || ""}) but scene code draws an oscillating Math.sin wave without matching domain axis/data semantics.`
          });
        }
      }

      // RC.12/RC.13 Explicit Unit Verification: if x_domain/y_domain cite explicit SI units on a chart/canvas/SVG scene, verify presence
      if (["rc12", "rc13", "rc14"].includes(manifest.quality_contract) && requiresAxes) {
        const unitMatches = `${enc.x_domain || ""} ${enc.y_domain || ""}`.match(/(?:mA\/cm²|kWh\/m³|m³\/s|°C|kPa|MPa|g\/L|triệu ₫|\bbar\b|\bV\b)/g) || [];
        const uniqueUnits = [...new Set(unitMatches)];
        if (uniqueUnits.length > 0) {
          const allSceneText = `${visibleNoScript} ${sceneHtml}`;
          const matchedUnit = uniqueUnits.some((u) => allSceneText.includes(u));
          if (!matchedUnit) {
            findings.push({
              rule_id: "REP-SEM-002",
              severity: "HARD_RULE",
              gate: "GATE_C",
              location: `${scn.file}`,
              message: `Unit mismatch on '${scn.scene_id}': representation-contract declares axis unit(s) [${uniqueUnits.join(", ")}] absent from the rendered scene.`
            });
          }
        }
      }

      // CLAIM-SCOPE-001 (RC.12/RC.13): Block extrapolating parametric/schematic thermal or conceptual models into absolute empirical/biological guarantees
      if (["rc12", "rc13", "rc14"].includes(manifest.quality_contract) && rep.source_validity_status !== "EMPIRICAL_CITED") {
        let hasEmpiricalBioSource = false;
        if (projectDir && fs.existsSync(path.join(projectDir, "brief.json"))) {
          try {
            const br = JSON.parse(fs.readFileSync(path.join(projectDir, "brief.json"), "utf8"));
            hasEmpiricalBioSource = (br.facts_inventory || []).some(
              (f) => f.provenance === "EMPIRICAL_CITED" && /(hiệu lực|potency|clinical|lâm sàng|assay)/i.test(`${f.claim || ""} ${f.source || ""}`)
            );
          } catch (_) {}
        }
        const overclaimRe = /(bảo toàn\s+100%\s*(?:hiệu lực|hoạt lực|tác dụng)|100%\s*(?:potency|vaccine efficacy|clinical efficacy)|chứng minh lâm sàng tuyệt đối|đảm bảo\s+100%\s*không hỏng)/i;
        const mClaim = sceneHtml.match(overclaimRe);
        if (mClaim && !hasEmpiricalBioSource) {
          findings.push({
            rule_id: "CLAIM-SCOPE-001",
            severity: "HARD_RULE",
            gate: "GATE_C",
            location: `${scn.file}`,
            message: `Unbacked empirical/biological overclaim "${mClaim[0]}" on '${scn.scene_id}' whose source_validity_status is '${rep.source_validity_status}'. Scope the conclusion strictly to the measured model variable (e.g. temperature band / holdover hours) or cite an EMPIRICAL_CITED biological source.`
          });
        }
      }
    }
  }
  return findings;
}

// --------------------------------------------------------------------------
// GATE G — Legacy Review Migration, Two-Pass Blind Critic & Delivery Readiness Separation
// --------------------------------------------------------------------------
export function normalizeCreativeReviewRecord(crit, contractVer = "rc11") {
  if (!crit || typeof crit !== "object") {
    return {
      normalized: null,
      migration_applied: false,
      source_schema: null,
      overall_band: null,
      axes_map: {},
      redesign_required: false,
      technical_delivery_verdict: null,
      creative_direction_verdict: null
    };
  }
  const sourceSchema = String(crit.schema_version || "legacy-unknown");
  const isPhase1 = sourceSchema === "cif-creative-review/rc14";
  const migrationApplied = !isPhase1;
  const overallBand = crit.calibrated_band || crit.current_band || crit.overall_band || null;
  const axesMap = crit.axes_12 || crit.axes || crit.axes_0_to_5 || {};
  const redesignRequired =
    crit.redesign_required === true ||
    crit.creative_direction_verdict === "REDESIGN_REQUIRED" ||
    (crit.technical_pass_2 && crit.technical_pass_2.creative_direction_verdict === "REDESIGN_REQUIRED");
  const techVerdict =
    crit.technical_delivery_verdict ||
    (crit.technical_pass_2 && crit.technical_pass_2.technical_delivery_verdict) ||
    null;
  const creativeVerdict =
    crit.creative_direction_verdict ||
    (crit.technical_pass_2 && crit.technical_pass_2.creative_direction_verdict) ||
    (redesignRequired ? "REDESIGN_REQUIRED" : overallBand ? "READY_FOR_OWNER_REVIEW" : null);

  return {
    normalized: {
      ...crit,
      schema_version_original: sourceSchema,
      contract_evaluated: contractVer,
      calibrated_band: overallBand,
      redesign_required: redesignRequired,
      technical_delivery_verdict: techVerdict,
      creative_direction_verdict: creativeVerdict,
      comprehension_epistemic_status: crit.comprehension_epistemic_status || "AI_ESTIMATED_COMPREHENSION"
    },
    migration_applied: migrationApplied,
    source_schema: sourceSchema,
    overall_band: overallBand,
    axes_map: axesMap,
    redesign_required: redesignRequired,
    technical_delivery_verdict: techVerdict,
    creative_direction_verdict: creativeVerdict
  };
}

export function validateCalibratedReview12Axis(crit, contractVer = "rc11") {
  const findings = [];
  if (!crit || typeof crit !== "object") {
    return [{
      rule_id: "CRIT-12-001",
      severity: "HARD_RULE",
      gate: "GATE_G",
      location: "qa/creative-review.json",
      message: "Missing qa/creative-review.json for 12-axis evaluation."
    }];
  }

  if (typeof crit.total_ai_estimated_100 === "number" || typeof crit.score_100 === "number") {
    findings.push({
      rule_id: "CRIT-001",
      severity: "HARD_RULE",
      gate: "GATE_G",
      location: "qa/creative-review.json",
      message: "Synthetic 100-point AI scores are prohibited; use 12 non-compensatory ordinal axes."
    });
  }

  // CRIT-NOGAME-001: Block proxy-metric gaming (mean scores or card/frame/GPU/tech count bonuses/penalties)
  const forbiddenProxyKeys = [
    "average_axis_score",
    "mean_score",
    "card_count_penalty",
    "card_count_bonus",
    "motion_frame_bonus",
    "gpu_usage_bonus",
    "tech_count_bonus"
  ];
  for (const fk of forbiddenProxyKeys) {
    if (fk in crit) {
      findings.push({
        rule_id: "CRIT-NOGAME-001",
        severity: "HARD_RULE",
        gate: "GATE_G",
        location: `qa/creative-review.json#${fk}`,
        message: `Prohibited proxy-metric gaming field '${fk}'; never reward/penalize by card count, animated frame count, GPU %, tech count, or axis average.`
      });
    }
  }

  if (BANNED_HYPE.test(JSON.stringify(crit))) {
    findings.push({
      rule_id: "CRIT-002",
      severity: "HARD_RULE",
      gate: "GATE_G",
      location: "qa/creative-review.json",
      message: "Prohibited uncalibrated hype or self-acceptance claim detected in creative-review.json."
    });
  }

  const tags = Array.isArray(crit.governance_tags) ? crit.governance_tags : [];
  for (const reqTag of ["AI_ESTIMATED_REVIEW", "UNVALIDATED_BY_HUMANS", "UNVALIDATED_PHYSICAL_5M"]) {
    if (!tags.includes(reqTag)) {
      findings.push({
        rule_id: "CRIT-002",
        severity: "HARD_RULE",
        gate: "GATE_G",
        location: "qa/creative-review.json#governance_tags",
        message: `Missing mandatory governance tag '${reqTag}'.`
      });
    }
  }

  const axes = crit.axes_12 || crit.axes || {};
  let minRank = 99;
  for (const ax of RC11_CRITIC_AXES_12) {
    const entry = axes[ax];
    const b = entry && (entry.band || entry);
    if (!b || !(b in BAND_RANK)) {
      findings.push({
        rule_id: "CRIT-12-002",
        severity: "HARD_RULE",
        gate: "GATE_G",
        location: `qa/creative-review.json#axes_12.${ax}`,
        message: `Missing or invalid ordinal band on axis '${ax}'.`
      });
    } else {
      minRank = Math.min(minRank, BAND_RANK[b]);
      if (typeof entry === "object" && String(entry.summary || entry.evidence || "").trim().length < 28) {
        findings.push({
          rule_id: "CRIT-003",
          severity: "HARD_RULE",
          gate: "GATE_G",
          location: `qa/creative-review.json#axes_12.${ax}`,
          message: `Axis '${ax}' requires evidence-backed critique summary >= 28 chars citing concrete scenes/regions.`
        });
      }
    }
  }

  // Concept-Redesign Authority (§12.4) & Anti-Easy-QA Law (CRIT-ORDINARY-001)
  const conceptBand = axes.creative_concept && axes.creative_concept.band;
  const repBand = axes.visual_representation && axes.visual_representation.band;
  const creativeVerdict =
    crit.creative_direction_verdict ||
    (crit.technical_pass_2 && crit.technical_pass_2.creative_direction_verdict) ||
    null;
  if (
    (["BROKEN", "MEDIOCRE"].includes(conceptBand) ||
      ["BROKEN", "MEDIOCRE"].includes(repBand) ||
      creativeVerdict === "REDESIGN_REQUIRED") &&
    crit.redesign_required !== true
  ) {
    findings.push({
      rule_id: "CRIT-12-003",
      severity: "HARD_RULE",
      gate: "GATE_G",
      location: "qa/creative-review.json#redesign_required",
      message: "Concept/Visual Representation scored MEDIOCRE/BROKEN or creative_direction_verdict=REDESIGN_REQUIRED — Critic MUST assert redesign_required: true."
    });
  }

  const overall = crit.calibrated_band || crit.current_band || crit.overall_band || "";
  if (contractVer === "rc14" || crit.schema_version === "cif-creative-review/rc14") {
    const coreArtisticAxes = [
      "creative_concept",
      "asset_craftsmanship",
      "visual_representation",
      "composition",
      "typography",
      "motion_quality"
    ];
    const weakArtisticAxes = coreArtisticAxes.filter((ax) => {
      const b = axes[ax] && (axes[ax].band || axes[ax]);
      return ["BROKEN", "WEAK", "MEDIOCRE"].includes(b);
    });
    const ordinaryRejected = crit.ordinary_or_plastic_rejected === true;
    if (ordinaryRejected || weakArtisticAxes.length > 0) {
      if (crit.redesign_required !== true) {
        findings.push({
          rule_id: "CRIT-ORDINARY-001",
          severity: "HARD_RULE",
          gate: "GATE_G",
          location: "qa/creative-review.json#redesign_required",
          message: `Anti-Easy-QA violation: ${ordinaryRejected ? "ordinary_or_plastic_rejected=true" : `weak/mediocre artistic axis (${weakArtisticAxes.join(", ")})`} MUST set redesign_required: true.`
        });
      }
      if (["CANDIDATE_PROFESSIONAL", "CANDIDATE_STRONG"].includes(overall)) {
        findings.push({
          rule_id: "CRIT-ORDINARY-001",
          severity: "HARD_RULE",
          gate: "GATE_G",
          location: "qa/creative-review.json#calibrated_band",
          message: `Anti-Easy-QA violation: cannot award '${overall}' when output is flagged ordinary/plastic or any core artistic axis (${weakArtisticAxes.join(", ") || "ordinary_or_plastic_rejected"}) is MEDIOCRE/WEAK/BROKEN.`
        });
      }
    }
    if (crit.reference_calibration && typeof crit.reference_calibration === "object") {
      const rc = crit.reference_calibration;
      if (!Array.isArray(rc.external_benchmarks) || rc.external_benchmarks.length < 2) {
        findings.push({
          rule_id: "CRIT-REF-001",
          severity: "HARD_RULE",
          gate: "GATE_G",
          location: "qa/creative-review.json#reference_calibration",
          message: "reference_calibration must cite >= 2 explicit external design/photography/editorial benchmarks."
        });
      }
      if (rc.engineering_qa_passed === true && rc.owner_acceptance_status === "ACCEPTED") {
        findings.push({
          rule_id: "CRIT-REF-002",
          severity: "HARD_RULE",
          gate: "GATE_G",
          location: "qa/creative-review.json#reference_calibration.owner_acceptance_status",
          message: "AI critic review cannot self-set owner_acceptance_status to ACCEPTED; keep AWAITING_OWNER_ACCEPTANCE."
        });
      }
    }
  }
  if (!(overall in BAND_RANK)) {
    findings.push({
      rule_id: "CRIT-12-002",
      severity: "HARD_RULE",
      gate: "GATE_G",
      location: "qa/creative-review.json",
      message: `Invalid calibrated_band '${overall}'.`
    });
  } else if (minRank < 99 && BAND_RANK[overall] > minRank) {
    findings.push({
      rule_id: "CRIT-12-002",
      severity: "HARD_RULE",
      gate: "GATE_G",
      location: "qa/creative-review.json",
      message: `Non-compensatory violation: overall '${overall}' exceeds weakest axis ceiling (rank ${BAND_RANK[overall]} > ${minRank}).`
    });
  }

  // RC.12/RC.13/RC.14 Epistemic Verification Boundaries
  if (["rc12", "rc13", "rc14"].includes(contractVer)) {
    const vb = crit.verification_boundaries;
    if (
      !vb ||
      typeof vb !== "object" ||
      !Array.isArray(vb.machine_verified) || vb.machine_verified.length === 0 ||
      !Array.isArray(vb.critic_artifact_verified) || vb.critic_artifact_verified.length === 0 ||
      !Array.isArray(vb.open_human_checks) || vb.open_human_checks.length === 0
    ) {
      findings.push({
        rule_id: "CRIT-12-004",
        severity: "HARD_RULE",
        gate: "GATE_G",
        location: "qa/creative-review.json#verification_boundaries",
        message: "creative-review.json must declare non-empty verification_boundaries.{machine_verified, critic_artifact_verified, open_human_checks}."
      });
    }
  }

  // Phase 1 (rc14) Two-Pass Blind Comprehension & Epistemic Separation Validation
  const isPhase1Review = contractVer === "rc14" || crit.schema_version === "cif-creative-review/rc14";
  if (isPhase1Review) {
    const compStatus = crit.comprehension_epistemic_status;
    if (!["AI_ESTIMATED_COMPREHENSION", "OBSERVED_HUMAN_AUDIENCE"].includes(compStatus)) {
      findings.push({
        rule_id: "CRIT-EPIS-001",
        severity: "HARD_RULE",
        gate: "GATE_G",
        location: "qa/creative-review.json#comprehension_epistemic_status",
        message: "Must explicitly stamp comprehension_epistemic_status ('AI_ESTIMATED_COMPREHENSION' vs 'OBSERVED_HUMAN_AUDIENCE')."
      });
    } else if (compStatus === "OBSERVED_HUMAN_AUDIENCE" && !isSubstantive(crit.human_audience_study_ref, 6)) {
      findings.push({
        rule_id: "CRIT-EPIS-001",
        severity: "HARD_RULE",
        gate: "GATE_G",
        location: "qa/creative-review.json#human_audience_study_ref",
        message: "OBSERVED_HUMAN_AUDIENCE requires a concrete human_audience_study_ref artifact; otherwise use AI_ESTIMATED_COMPREHENSION."
      });
    } else if (compStatus === "AI_ESTIMATED_COMPREHENSION" && !tags.includes("AI_ESTIMATED_COMPREHENSION")) {
      findings.push({
        rule_id: "CRIT-EPIS-001",
        severity: "HARD_RULE",
        gate: "GATE_G",
        location: "qa/creative-review.json#governance_tags",
        message: "governance_tags must include 'AI_ESTIMATED_COMPREHENSION' when comprehension is AI-estimated."
      });
    }

    const p1 = crit.blind_pass_1;
    if (!p1 || typeof p1 !== "object") {
      findings.push({
        rule_id: "CRIT-BLIND-001",
        severity: "HARD_RULE",
        gate: "GATE_G",
        location: "qa/creative-review.json#blind_pass_1",
        message: "Phase 1 Critic review requires blind_pass_1 (raw brief + media only, hiding QA scores, builder rationale, and option names)."
      });
    } else {
      const biv = p1.blind_inputs_verified || {};
      if (!(biv.qa_scores_hidden === true && biv.builder_rationale_hidden === true && biv.option_identity_hidden === true)) {
        findings.push({
          rule_id: "CRIT-BLIND-001",
          severity: "HARD_RULE",
          gate: "GATE_G",
          location: "qa/creative-review.json#blind_pass_1.blind_inputs_verified",
          message: "blind_pass_1 must verify qa_scores_hidden=true, builder_rationale_hidden=true, and option_identity_hidden=true."
        });
      }
      const probe = p1.comprehension_probe || {};
      const reqQs = ["what_is_lost_or_changed", "why_it_happens", "who_decides_next", "proving_frame_or_beat"];
      let hasLabelOnlyAnswer = false;
      for (const qk of reqQs) {
        const qa = probe[qk];
        const txt = typeof qa === "object" && qa ? qa.answer : qa;
        if (!isSubstantive(txt, 10)) {
          findings.push({
            rule_id: "CRIT-BLIND-001",
            severity: "HARD_RULE",
            gate: "GATE_G",
            location: `qa/creative-review.json#blind_pass_1.comprehension_probe.${qk}`,
            message: `Missing substantive blind comprehension answer for '${qk}'.`
          });
        }
        if (typeof qa === "object" && qa && qa.comprehension_source === "LABEL_TEXT_ONLY") {
          hasLabelOnlyAnswer = true;
        }
      }
      const p1Findings = Array.isArray(p1.findings) ? p1.findings : [];
      if (hasLabelOnlyAnswer) {
        const hasAnchoredCompFinding = p1Findings.some(
          (f) => f && f.rule_id === "CRIT-COMP-001" && isSubstantive(f.scene_id, 3) && isSubstantive(f.beat_id, 1) && isSubstantive(f.message, 12)
        );
        if (!hasAnchoredCompFinding) {
          findings.push({
            rule_id: "CRIT-COMP-001",
            severity: "HARD_RULE",
            gate: "GATE_G",
            location: "qa/creative-review.json#blind_pass_1.findings",
            message: "Comprehension probe reported LABEL_TEXT_ONLY answer; Critic MUST emit a scene_id + beat_id anchored CRIT-COMP-001 finding."
          });
        }
      }
    }

    const p2 = crit.technical_pass_2;
    if (!p2 || typeof p2 !== "object") {
      findings.push({
        rule_id: "CRIT-SPLIT-001",
        severity: "HARD_RULE",
        gate: "GATE_G",
        location: "qa/creative-review.json#technical_pass_2",
        message: "Phase 1 Critic review requires technical_pass_2 with split technical_delivery_verdict and creative_direction_verdict."
      });
    } else {
      if (!["PASS", "NEEDS_TECHNICAL_FIX"].includes(p2.technical_delivery_verdict)) {
        findings.push({
          rule_id: "CRIT-SPLIT-001",
          severity: "HARD_RULE",
          gate: "GATE_G",
          location: "qa/creative-review.json#technical_pass_2.technical_delivery_verdict",
          message: "Invalid technical_delivery_verdict (expected PASS | NEEDS_TECHNICAL_FIX)."
        });
      }
      if (!["READY_FOR_OWNER_REVIEW", "REDESIGN_REQUIRED"].includes(p2.creative_direction_verdict)) {
        findings.push({
          rule_id: "CRIT-SPLIT-001",
          severity: "HARD_RULE",
          gate: "GATE_G",
          location: "qa/creative-review.json#technical_pass_2.creative_direction_verdict",
          message: "Invalid creative_direction_verdict (expected READY_FOR_OWNER_REVIEW | REDESIGN_REQUIRED)."
        });
      }
    }
  }

  return findings;
}

export function evaluateReviewDeliveryReadiness(crit, contractVer = "rc11", creativeSearchDoc = null, manifest = null) {
  const norm = normalizeCreativeReviewRecord(crit, contractVer);
  const schemaFindings = ["rc11", "rc12", "rc13", "rc14"].includes(contractVer)
    ? validateCalibratedReview12Axis(crit, contractVer)
    : [];
  const reviewRecordValid = Boolean(crit) && schemaFindings.length === 0;
  const blockingFindings = [];

  if (!crit) {
    return {
      review_record_valid: false,
      delivery_ready: false,
      delivery_status: "MISSING_CREATIVE_REVIEW",
      redesign_required: false,
      migration_applied: false,
      source_schema: null,
      technical_delivery_verdict: null,
      creative_direction_verdict: null,
      blocking_findings: []
    };
  }

  const overallBand = norm.overall_band || "";
  const overallRank = overallBand in BAND_RANK ? BAND_RANK[overallBand] : -1;
  const belowFloorAxes = [];
  for (const [axName, entry] of Object.entries(norm.axes_map || {})) {
    const b = entry && (entry.band || entry);
    if (b && b in BAND_RANK && BAND_RANK[b] <= BAND_RANK.MEDIOCRE) {
      belowFloorAxes.push(`${axName}=${b}`);
    }
  }
  const unresolvedLabelFindings = (
    (crit.blind_pass_1 && Array.isArray(crit.blind_pass_1.findings) ? crit.blind_pass_1.findings : [])
  ).filter((f) => f && f.rule_id === "CRIT-COMP-001" && f.resolved !== true);

  const needsRedesign =
    norm.redesign_required === true ||
    norm.creative_direction_verdict === "REDESIGN_REQUIRED" ||
    (overallRank >= 0 && overallRank <= BAND_RANK.MEDIOCRE) ||
    belowFloorAxes.length > 0 ||
    unresolvedLabelFindings.length > 0;

  if (needsRedesign) {
    const reasons = [];
    if (norm.redesign_required) reasons.push("redesign_required=true");
    if (overallRank >= 0 && overallRank <= BAND_RANK.MEDIOCRE) reasons.push(`calibrated_band=${overallBand}`);
    if (belowFloorAxes.length > 0) reasons.push(`axes=[${belowFloorAxes.join(", ")}]`);
    if (unresolvedLabelFindings.length > 0) reasons.push(`unresolved_CRIT-COMP-001=${unresolvedLabelFindings.length}`);
    blockingFindings.push({
      rule_id: "DELIV-REDESIGN-001",
      severity: "DELIVERY_BLOCKER",
      gate: "GATE_G",
      location: "qa/creative-review.json",
      message: `Valid critic review requires creative redesign (${reasons.join("; ")}); delivery readiness is BLOCKED until concept/direction is redesigned.`
    });
  }

  if (norm.technical_delivery_verdict === "NEEDS_TECHNICAL_FIX") {
    blockingFindings.push({
      rule_id: "DELIV-TECH-001",
      severity: "DELIVERY_BLOCKER",
      gate: "GATE_G",
      location: "qa/creative-review.json#technical_pass_2",
      message: "Critic Pass 2 flagged technical_delivery_verdict=NEEDS_TECHNICAL_FIX; delivery readiness is BLOCKED."
    });
  }

  const awaitingDir =
    (creativeSearchDoc && creativeSearchDoc.direction_decision && creativeSearchDoc.direction_decision.selection_mode === "AWAITING_OWNER_DIRECTION") ||
    (manifest && manifest.status === "AWAITING_OWNER_DIRECTION");
  if (!needsRedesign && awaitingDir) {
    blockingFindings.push({
      rule_id: "DELIV-AWAIT-DIR-001",
      severity: "DELIVERY_HOLD",
      gate: "GATE_G",
      location: "creative-search.json#direction_decision",
      message: "Key-scene direction options are prepared and awaiting Owner selection before final delivery."
    });
  }

  let deliveryStatus = "READY_FOR_OWNER_ACCEPTANCE";
  if (needsRedesign) deliveryStatus = "BLOCKED_REDESIGN_REQUIRED";
  else if (norm.technical_delivery_verdict === "NEEDS_TECHNICAL_FIX") deliveryStatus = "BLOCKED_TECHNICAL_FIX_REQUIRED";
  else if (awaitingDir) deliveryStatus = "AWAITING_OWNER_DIRECTION";
  else if (!reviewRecordValid) deliveryStatus = "INVALID_REVIEW_RECORD";

  return {
    review_record_valid: reviewRecordValid,
    delivery_ready: reviewRecordValid && blockingFindings.length === 0,
    delivery_status: deliveryStatus,
    redesign_required: needsRedesign,
    migration_applied: norm.migration_applied,
    source_schema: norm.source_schema,
    technical_delivery_verdict: norm.technical_delivery_verdict,
    creative_direction_verdict: norm.creative_direction_verdict,
    blocking_findings: blockingFindings
  };
}

export function prepareCriticPassPacket(projectDir, opts = {}) {
  const absDir = path.resolve(projectDir);
  const pass = Number(opts.pass || 1);
  const blindId = opts.blindId || "candidate-alpha";
  const readJson = (rel) => {
    const p = path.join(absDir, rel);
    return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, "utf8")) : null;
  };
  const brief = readJson("brief.json") || {};
  const manifest = readJson("deck.manifest.json") || {};
  const cs = readJson("creative-search.json");

  if (pass === 1) {
    // Pass 1 Blind Comprehension Packet: RAW source constraints + neutral media ONLY (ZERO QA scores, ZERO builder rationale, ZERO identities!)
    const sourceConstraints = brief.source_constraints || {
      decision_goal: brief.decision_goal || null,
      audience: brief.audience || null,
      core_question_to_answer: brief.topic || null,
      duration_minutes: brief.duration_minutes || null,
      duration_label: brief.duration_label || null,
      verified_facts: (brief.facts_inventory || []).map((f) => ({ claim: f.claim, source: f.source })),
      missing_or_pending_inputs: brief.missing_inputs_detected || [],
      explicit_brand_constraints: []
    };

    const mediaItems = [];
    const shotsDir = path.join(absDir, "qa", "screenshots");
    if (fs.existsSync(shotsDir)) {
      const pngs = fs.readdirSync(shotsDir).filter((f) => f.endsWith(".png") && !f.startsWith("runtime-ui")).sort();
      pngs.forEach((f, idx) => {
        mediaItems.push({
          neutral_label: `frame-${String(idx + 1).padStart(2, "0")}`,
          kind: "scene_capture",
          rel_path: `qa/screenshots/${f}`
        });
      });
    }
    if (cs && Array.isArray(cs.concept_options)) {
      cs.concept_options.forEach((opt, idx) => {
        const tag = `option-${String.fromCharCode(97 + idx)}`;
        for (const cap of opt.captures || []) {
          mediaItems.push({ neutral_label: `${tag}-capture`, kind: "option_capture", rel_path: cap });
        }
        if (opt.playback_clip) {
          mediaItems.push({ neutral_label: `${tag}-clip`, kind: "option_playback_clip", rel_path: opt.playback_clip });
        }
      });
    }
    const qaDir = path.join(absDir, "qa");
    if (fs.existsSync(qaDir)) {
      fs.readdirSync(qaDir)
        .filter((f) => f.endsWith(".webm"))
        .sort()
        .forEach((f, idx) => {
          mediaItems.push({ neutral_label: `walkthrough-clip-${idx + 1}`, kind: "playback_clip", rel_path: `qa/${f}` });
        });
    }

    const packet = {
      schema_version: "cif-critic-packet-pass1/rc14",
      pass: 1,
      mode: "BLIND_COMPREHENSION_AUDIT",
      blind_id: blindId,
      created_at: new Date().toISOString(),
      blind_inputs_verified: {
        qa_scores_hidden: true,
        builder_rationale_hidden: true,
        option_identity_hidden: true,
        speaker_notes_hidden: true
      },
      source_constraints: sourceConstraints,
      media_evidence: mediaItems,
      required_fallbacks_to_check: ["?interactive=0", "reducedMotion=1"],
      mandatory_comprehension_questions: [
        { id: "what_is_lost_or_changed", question: "Khán giả nhìn thấy điều gì bị mất, đứt gãy hoặc thay đổi trên khung hình?" },
        { id: "why_it_happens", question: "Vì sao điều đó xảy ra (cơ chế/nguyên nhân hiển thị trực quan)?" },
        { id: "who_decides_next", question: "Tiếp theo ai phải quyết định hoặc hành động gì?" },
        { id: "proving_frame_or_beat", question: "Khung hình, trạng thái hoặc nhịp cụ thể nào chứng minh điều đó?" }
      ],
      label_only_rule: "Emit CRIT-COMP-001 anchored to scene_id + beat_id whenever an answer can only be read from text labels rather than seen in the visual representation.",
      anti_gaming_notice: "Do NOT reward or penalize by card count, animated frame count, GPU %, tech count, or axis average. Separate AI_ESTIMATED_COMPREHENSION from OBSERVED_HUMAN_AUDIENCE."
    };

    const outPath = opts.outPath
      ? path.resolve(opts.outPath)
      : path.join(absDir, "qa", "critic-packets", `pass-1-${blindId}.json`);
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, JSON.stringify(packet, null, 2) + "\n", "utf8");
    return { packet, outPath };
  }

  // Pass 2: Factual Accuracy, Source Grounding, Technical Integrity & Podium Readiness
  const packet = {
    schema_version: "cif-critic-packet-pass2/rc14",
    pass: 2,
    mode: "TECHNICAL_FACTUAL_AND_PODIUM_VERIFICATION",
    project_id: manifest.project_id || null,
    created_at: new Date().toISOString(),
    canonical_data: readJson("canonical-data.json"),
    technical_report: readJson("qa/technical-report.json"),
    experience_report: readJson("qa/experience-report.json"),
    forensics_report: readJson("qa/forensics-report.json"),
    speaker_notes: (manifest.scenes || []).map((s) => ({
      scene_id: s.scene_id,
      title: s.title,
      speaker_notes: s.speaker_notes || ""
    })),
    split_verdict_contract: {
      technical_delivery_verdict: ["PASS", "NEEDS_TECHNICAL_FIX"],
      creative_direction_verdict: ["READY_FOR_OWNER_REVIEW", "REDESIGN_REQUIRED"],
      note: "Technical PASS (50/50) and Creative REDESIGN_REQUIRED may coexist cleanly; REDESIGN_REQUIRED blocks Gate G delivery readiness."
    }
  };
  const outPath = opts.outPath
    ? path.resolve(opts.outPath)
    : path.join(absDir, "qa", "critic-packets", "pass-2-technical.json");
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(packet, null, 2) + "\n", "utf8");
  return { packet, outPath };
}

// --------------------------------------------------------------------------
// CROSS-DECK & MULTI-SCENE ANTI-CLONING AUDITOR (COMP-CLONE-002)
// --------------------------------------------------------------------------
export function auditDeckAndCrossDeckCloning(projectDirs = []) {
  const dirs = (Array.isArray(projectDirs) ? projectDirs : [projectDirs]).filter(Boolean);
  const perDeck = [];
  const chartLeftKpiRightHits = [];
  const threeCardClosingHits = [];

  for (const dir of dirs) {
    const abs = path.resolve(dir);
    const manPath = path.join(abs, "deck.manifest.json");
    if (!fs.existsSync(manPath)) continue;
    const manifest = JSON.parse(fs.readFileSync(manPath, "utf8"));
    const repPath = path.join(abs, "representation-contract.json");
    const repDoc = fs.existsSync(repPath) ? JSON.parse(fs.readFileSync(repPath, "utf8")) : { scenes: [] };
    const repMap = new Map((repDoc.scenes || []).map((s) => [s.scene_id, s]));

    const deckSummary = {
      project_id: manifest.project_id,
      slug: manifest.slug,
      display_font: manifest.fonts && manifest.fonts.display,
      scenes_checked: (manifest.scenes || []).length,
      flagged_slots: []
    };

    (manifest.scenes || []).forEach((scn, idx) => {
      const sp = path.join(abs, scn.file);
      if (!fs.existsSync(sp)) return;
      const html = fs.readFileSync(sp, "utf8");
      const rep = repMap.get(scn.scene_id) || {};

      // Signature 1: Cloned (76,44) header + (76,210, width ~980) left chart + (1084,210) right KPI table
      const hasLeftChartSlot = /left:\s*(?:68|72|76|80|84)px[^"']*top:\s*(?:19[0-9]|2[0-2][0-9])px[^"']*width:\s*(?:9[0-9]{2}|10[0-2][0-9])px/i.test(html);
      const hasRightKpiSlot = /left:\s*(?:10[4-9][0-9]|11[0-2][0-9])px[^"']*top:\s*(?:19[0-9]|2[0-2][0-9])px/i.test(html);
      if (hasLeftChartSlot && hasRightKpiSlot) {
        const hit = { project_id: manifest.project_id, scene_id: scn.scene_id, pattern: "chart_left_980_kpi_right_1084" };
        chartLeftKpiRightHits.push(hit);
        deckSummary.flagged_slots.push(hit);
      }

      // Signature 2: Repetitive closing 3-card row without explicit group_comparison_justified
      const isLastScene = idx === (manifest.scenes || []).length - 1;
      const hasThreeColCards =
        /grid-template-columns:\s*repeat\(\s*3\s*,/i.test(html) &&
        /(border-radius:\s*(?:8|10|12|14|16)px|class="[^"]*card)/i.test(html);
      if (isLastScene && hasThreeColCards && rep.group_comparison_justified !== true) {
        const hit = { project_id: manifest.project_id, scene_id: scn.scene_id, pattern: "unjustified_three_card_closing" };
        threeCardClosingHits.push(hit);
        deckSummary.flagged_slots.push(hit);
      }
    });
    perDeck.push(deckSummary);
  }

  const findings = [];
  const distinctChartCloneDecks = new Set(chartLeftKpiRightHits.map((h) => h.project_id));
  if (distinctChartCloneDecks.size >= 2) {
    findings.push({
      rule_id: "COMP-CLONE-002",
      severity: "HARD_RULE",
      pattern: "chart_left_980_kpi_right_1084",
      decks: [...distinctChartCloneDecks],
      hits: chartLeftKpiRightHits,
      message: `Cross-deck layout cloning detected across ${distinctChartCloneDecks.size} decks using the exact same left-chart (~980px) + right-KPI (~1084px) template; redesign representative scenes.`
    });
  }
  const distinctThreeCardDecks = new Set(threeCardClosingHits.map((h) => h.project_id));
  if (distinctThreeCardDecks.size >= 2) {
    findings.push({
      rule_id: "COMP-CLONE-002",
      severity: "HARD_RULE",
      pattern: "unjustified_three_card_closing",
      decks: [...distinctThreeCardDecks],
      hits: threeCardClosingHits,
      message: `Cross-deck closing template cloning detected across ${distinctThreeCardDecks.size} decks ending in 3-card rows without group_comparison_justified: true.`
    });
  }

  return {
    schema_version: "cif-cross-deck-layout-audit/rc12",
    passed: findings.length === 0,
    decks_audited: perDeck.length,
    distinct_display_fonts: [...new Set(perDeck.map((d) => d.display_font).filter(Boolean))],
    per_deck: perDeck,
    findings
  };
}

// --------------------------------------------------------------------------
// 6-LAYER SCOPED LEARNING: Bilingual Domain Retrieval, Failure Guard, Promotion & Rollback
// --------------------------------------------------------------------------
export function retrieveDomainAndFailureGuards(repoRoot, topic = "", domains = [], storeDir = null) {
  const bag = `${topic} ${(domains || []).join(" ")}`.toLowerCase();
  const dkPath = path.join(repoRoot, "intelligence", "learning-loop", "domain-knowledge.json");
  const fmPath = path.join(repoRoot, "intelligence", "learning-loop", "failure-memory.json");
  const promoPath = path.join(storeDir || path.join(repoRoot, "intelligence", "learning-loop"), "promoted-global.json");

  const dk = fs.existsSync(dkPath) ? JSON.parse(fs.readFileSync(dkPath, "utf8")).domains || [] : [];
  const fm = fs.existsSync(fmPath) ? JSON.parse(fs.readFileSync(fmPath, "utf8")).records || [] : [];
  const promoRecords = fs.existsSync(promoPath) ? JSON.parse(fs.readFileSync(promoPath, "utf8")).records || [] : [];

  const matchedDomains = dk.filter((d) => {
    const idTokens = String(d.domain_id || "").split("_").filter((t) => t.length >= 4);
    const kwVi = Array.isArray(d.keywords_vi) ? d.keywords_vi : [];
    const kwEn = Array.isArray(d.keywords_en) ? d.keywords_en : [];
    const explicitDomainMatch = (domains || []).some((q) => String(q).toLowerCase() === String(d.domain_id || "").toLowerCase());
    return (
      explicitDomainMatch ||
      idTokens.some((t) => bag.includes(t.toLowerCase())) ||
      kwVi.some((k) => k && bag.includes(String(k).toLowerCase())) ||
      kwEn.some((k) => k && bag.includes(String(k).toLowerCase()))
    );
  });

  const matchedIds = new Set(matchedDomains.map((d) => d.domain_id));
  const activePromoted = promoRecords.filter((r) => {
    if (r.status !== "ACTIVE") return false;
    const scope = r.applicability_scope || "all";
    if (scope === "all" || scope === "universal") return true;
    const scopes = Array.isArray(scope) ? scope : [scope];
    return scopes.some((s) => matchedIds.has(s) || bag.includes(String(s).toLowerCase()));
  });

  return {
    matched_domain_laws: matchedDomains, // NEVER fall back to unrelated domains!
    active_failure_guards: fm.filter((r) => r.status === "ACTIVE_GUARD"),
    promoted_global_lessons: activePromoted
  };
}

export function promoteExperimentalCandidate(storeDir, candidate, evidenceTypes = []) {
  const nonTrivial = (evidenceTypes || []).filter(
    (e) => !["technical_qa_50_50", "lint_pass", "ai_self_score", "test_count_pass"].includes(String(e))
  );
  if (
    !candidate ||
    !["VERIFIED_IMPROVEMENT", "OWNER_APPROVED"].includes(candidate.epistemic_state) ||
    nonTrivial.length === 0
  ) {
    return {
      promoted: false,
      reason: "BLOCKED: Requires VERIFIED_IMPROVEMENT/OWNER_APPROVED plus non-trivial comparative/ablation evidence."
    };
  }
  if (candidate.cross_domain_non_harm_verified === false) {
    return {
      promoted: false,
      reason: "BLOCKED: Cross-domain negative-transfer check failed (cross_domain_non_harm_verified=false)."
    };
  }
  if (candidate.require_rc12_checks && (!isSubstantive(candidate.before_after_evidence, 10) || candidate.cross_domain_non_harm_verified !== true)) {
    return {
      promoted: false,
      reason: "BLOCKED: RC.12 promotion requires concrete before_after_evidence AND cross_domain_non_harm_verified=true."
    };
  }
  fs.mkdirSync(storeDir, { recursive: true });
  const globalPath = path.join(storeDir, "promoted-global.json");
  const ledger = fs.existsSync(globalPath)
    ? JSON.parse(fs.readFileSync(globalPath, "utf8"))
    : { records: [], rollbacks: [] };

  const entry = {
    lesson_id: candidate.candidate_id || candidate.lesson_id,
    hypothesis: candidate.hypothesis,
    applicability_scope: candidate.applicability_scope || "all",
    before_after_evidence: candidate.before_after_evidence || null,
    cross_domain_non_harm_verified: Boolean(candidate.cross_domain_non_harm_verified),
    evidence_types: nonTrivial,
    promoted_at: new Date().toISOString(),
    status: "ACTIVE"
  };
  ledger.records = ledger.records.filter((r) => r.lesson_id !== entry.lesson_id);
  ledger.records.push(entry);
  fs.writeFileSync(globalPath, JSON.stringify(ledger, null, 2) + "\n", "utf8");
  return { promoted: true, entry };
}

export function rollbackPromotedLesson(storeDir, lessonId, reason = "Observed regression on unseen holdout") {
  const globalPath = path.join(storeDir, "promoted-global.json");
  if (!fs.existsSync(globalPath)) return { rolled_back: false, reason: "STORE_NOT_FOUND" };
  const ledger = JSON.parse(fs.readFileSync(globalPath, "utf8"));
  const rec = (ledger.records || []).find((r) => r.lesson_id === lessonId);
  if (!rec) return { rolled_back: false, reason: "LESSON_NOT_FOUND" };
  rec.status = "ROLLED_BACK";
  rec.rolled_back_at = new Date().toISOString();
  rec.rollback_reason = reason;
  ledger.rollbacks = ledger.rollbacks || [];
  ledger.rollbacks.push({ lesson_id: lessonId, at: rec.rolled_back_at, reason });
  fs.writeFileSync(globalPath, JSON.stringify(ledger, null, 2) + "\n", "utf8");
  return { rolled_back: true, lesson_id: lessonId, reason };
}

// --------------------------------------------------------------------------
// UNIFIED GATE A–G EVALUATION (Written to qa/creative-gates-report.json)
// --------------------------------------------------------------------------
export function evaluateCreativeGates(projectDir, manifest, targetGate = "all", helpers = {}) {
  const readJson = (rel) => {
    const p = path.join(projectDir, rel);
    return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, "utf8")) : null;
  };
  const normSha = (fp) =>
    crypto.createHash("sha256").update(fs.readFileSync(fp, "utf8").replace(/\r\n/g, "\n"), "utf8").digest("hex");
  const contractVer = manifest.quality_contract || "rc11";
  const gates = {};

  if (targetGate === "all" || targetGate === "A") {
    const fA = validateContentIntelligence(readJson("content-intelligence.json"));
    gates.GATE_A_CONTENT_READINESS = {
      classification: "OBJECTIVE_HARD_GATE",
      passed: fA.length === 0,
      findings: fA
    };
  }
  const csDoc = readJson("creative-search.json");
  if (targetGate === "all" || targetGate === "B") {
    const normSearch = normalizeCreativeSearchRecord(csDoc, manifest.profile || "STANDARD");
    const fB = validateCreativeSearch(csDoc, manifest.profile || "STANDARD", projectDir, { manifest, contractVer });
    gates.GATE_B_CONCEPT_READINESS = {
      classification: "OBJECTIVE_HARD_GATE",
      passed: fB.length === 0,
      legacy_migrated: normSearch.legacy_migrated,
      schema_version: normSearch.schema_version,
      screening_note: "Hash/DOM checks screen blanks, duplicates, and pure color swaps; human/critic comparison is required to verify genuine comprehension differences.",
      findings: fB
    };
  }
  if (targetGate === "all" || targetGate === "C") {
    const fC = validateRepresentationContract(readJson("representation-contract.json"), manifest, projectDir);
    gates.GATE_C_REPRESENTATION_READINESS = {
      classification: "OBJECTIVE_HARD_GATE",
      passed: fC.length === 0,
      findings: fC
    };
  }
  if (targetGate === "all" || targetGate === "D" || targetGate === "E" || targetGate === "F") {
    const tech = readJson("qa/technical-report.json");
    const exp = readJson("qa/experience-report.json");
    if (targetGate === "all" || targetGate === "D") {
      const qcIssues = tech && tech.quality_contract ? tech.quality_contract.issues || [] : [];
      const visFindings = [...qcIssues];
      if (!tech) visFindings.push({ rule_id: "TECH-MISSING", message: "Missing qa/technical-report.json" });
      gates.GATE_D_VISUAL_PRODUCTION = {
        classification: "OBJECTIVE_HARD_GATE",
        passed: Boolean(tech && tech.hard_gates_passed) && visFindings.length === 0,
        findings: visFindings
      };
    }
    if (targetGate === "all" || targetGate === "E") {
      gates.GATE_E_EXPERIENCE_READINESS = {
        classification: "OBJECTIVE_HARD_GATE",
        passed: Boolean(exp && exp.hard_gates_passed && exp.issues_count === 0),
        findings: exp ? exp.issues || [] : [{ rule_id: "EXP-MISSING", message: "Missing qa/experience-report.json" }]
      };
    }
    if (targetGate === "all" || targetGate === "F") {
      const fF = [];
      if (!tech) {
        fF.push({ rule_id: "TECH-MISSING", message: "Missing qa/technical-report.json" });
      } else {
        if (!tech.hard_gates_passed || tech.technical_score_50 !== 50) {
          fF.push({ rule_id: "GATE-SYNC-001", message: `Technical QA failed (hard_gates_passed=${tech.hard_gates_passed}, score=${tech.technical_score_50}/50).` });
        }
        // GATE-STALE-001: If qa/technical-report.json carries scene_hashes, verify scenes have not drifted since last QA run
        if (tech.scene_hashes && typeof tech.scene_hashes === "object") {
          for (const scn of manifest.scenes || []) {
            const sp = path.join(projectDir, scn.file);
            if (!fs.existsSync(sp) || tech.scene_hashes[scn.scene_id] !== normSha(sp)) {
              fF.push({
                rule_id: "GATE-STALE-001",
                scene_id: scn.scene_id,
                message: `qa/technical-report.json is stale: scene '${scn.scene_id}' changed since last 'cif qa' run.`
              });
            }
          }
        }
      }

      // GATE-SYNC-001: Synchronize lint, canonical data & locks so 'gate all' NEVER passes when lint/data/locks fail!
      if (typeof helpers.lintDeck === "function") {
        const lr = helpers.lintDeck(projectDir);
        if (!lr.passed) {
          fF.push({
            rule_id: "GATE-SYNC-001",
            message: `Live lintDeck failed with ${lr.hard_failure_count || 1} hard rule violation(s); Gate F cannot pass while lint fails.`
          });
          for (const lf of (lr.findings || []).filter((x) => x.severity === "HARD_RULE")) {
            fF.push({ rule_id: lf.rule_id || "LINT-FAIL", location: lf.location, message: lf.message });
          }
        }
      } else {
        const lr = readJson("qa/lint-report.json");
        if (lr && lr.passed === false) {
          fF.push({
            rule_id: "GATE-SYNC-001",
            message: `Saved lint-report.json failed with ${lr.hard_failure_count || 1} hard rule violation(s); Gate F cannot pass while lint fails.`
          });
          for (const lf of (lr.findings || []).filter((x) => x.severity === "HARD_RULE")) {
            fF.push({ rule_id: lf.rule_id || "LINT-FAIL", location: lf.location, message: lf.message });
          }
        }
      }
      if (typeof helpers.verifyCanonicalData === "function") {
        const dr = helpers.verifyCanonicalData(projectDir);
        if (!dr.passed) {
          for (const v of dr.violations || []) {
            fF.push({ rule_id: v.rule_id || v.type || "DATA-FAIL", message: v.message });
          }
        }
      }
      if (typeof helpers.verifyLocks === "function") {
        const lk = helpers.verifyLocks(projectDir);
        if (!lk.ok) {
          for (const v of lk.violations || []) {
            fF.push({ rule_id: "LCK-001", scene_id: v.scene_id, message: v.error });
          }
        }
      }

      gates.GATE_F_TECHNICAL_INTEGRITY = {
        classification: "OBJECTIVE_HARD_GATE",
        passed: fF.length === 0,
        technical_score_50: tech ? tech.technical_score_50 : 0,
        physical_5m_verified: false,
        findings: fF
      };
    }
  }
  let deliveryStatus = null;
  if (targetGate === "all" || targetGate === "G") {
    const crit = readJson("qa/creative-review.json");
    const fGSchema = validateCalibratedReview12Axis(crit, contractVer);
    const fG = [...fGSchema];
    // Sync critic_independence enforcement with lintDeck (CRIT-001) so Gate G & lint never disagree!
    if (crit) {
      const band = crit.calibrated_band || crit.current_band || crit.overall_band || "";
      if (["CANDIDATE_STRONG", "DISTINCTIVE_CANDIDATE", "EXCEPTIONAL_CANDIDATE", "EXCELLENT", "HUMAN_ACCEPTED"].includes(band)) {
        const ind = crit.critic_independence || {};
        const hasProofs = Array.isArray(ind.inspected_artifacts) && ind.inspected_artifacts.length > 0;
        if (band === "EXCELLENT" || band === "HUMAN_ACCEPTED" || ind.reviewer_mode !== "independent_subagent" || !hasProofs) {
          fG.push({
            rule_id: "CRIT-001",
            severity: "HARD_RULE",
            gate: "GATE_G",
            location: "qa/creative-review.json",
            message: `Band '${band}' requires critic_independence.reviewer_mode='independent_subagent' + non-empty inspected_artifacts.`
          });
        }
      }
    }
    const hasFirstPass = fs.existsSync(path.join(projectDir, "first-pass")) || fs.existsSync(path.join(projectDir, "qa", "refinement", "immutable-first-pass"));
    if (!hasFirstPass) {
      fG.push({
        rule_id: "DELIV-001",
        severity: "HARD_RULE",
        gate: "GATE_G",
        location: "first-pass/",
        message: "Missing untouched first-pass snapshot for honest First-Pass vs First-Delivery verification."
      });
    }
    const readiness = evaluateReviewDeliveryReadiness(crit, contractVer, csDoc, manifest);
    for (const bf of readiness.blocking_findings) {
      fG.push(bf);
    }
    deliveryStatus = readiness.delivery_status;
    gates.GATE_G_FIRST_DELIVERY = {
      classification: "AI_ESTIMATED_ASSESSMENT",
      human_acceptance_required: true,
      review_record_valid: fGSchema.length === 0,
      redesign_required: readiness.redesign_required,
      delivery_ready: readiness.delivery_ready && hasFirstPass && fG.length === 0,
      delivery_status: readiness.delivery_status,
      migration_applied: readiness.migration_applied,
      source_review_schema: readiness.source_schema,
      technical_delivery_verdict: readiness.technical_delivery_verdict,
      creative_direction_verdict: readiness.creative_direction_verdict,
      passed: fG.length === 0,
      calibrated_band: crit ? crit.calibrated_band || crit.current_band : null,
      findings: fG
    };
  }

  const allPassed = Object.values(gates).every((g) => g.passed);
  const report = {
    schema_version:
      contractVer === "rc14"
        ? "cif-creative-gates/rc14"
        : contractVer === "rc13"
          ? "cif-creative-gates/rc13"
          : contractVer === "rc12"
            ? "cif-creative-gates/rc12"
            : "cif-creative-gates/rc11",
    project_id: manifest.project_id,
    profile: manifest.profile,
    evaluated_at: new Date().toISOString(),
    target_gate: targetGate,
    all_gates_passed: allPassed,
    delivery_status: deliveryStatus || (allPassed ? "GATES_PASSED" : "GATES_FAILED"),
    governance_notice: "AI_ESTIMATED_REVIEW · AI_ESTIMATED_COMPREHENSION · UNVALIDATED_BY_HUMANS · UNVALIDATED_PHYSICAL_5M",
    gates
  };
  const qaDir = path.join(projectDir, "qa");
  fs.mkdirSync(qaDir, { recursive: true });
  fs.writeFileSync(path.join(qaDir, "creative-gates-report.json"), JSON.stringify(report, null, 2) + "\n", "utf8");
  return report;
}
