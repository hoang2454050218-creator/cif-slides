import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { retrieveDomainAndFailureGuards } from "./creative-intelligence.mjs";

/* ==========================================================================
   CIF Slides RC.9 — Creative Intelligence, Asset Capability Discovery,
   Semantic Audience Content Integrity, 5-Axis Calibrated Evaluation &
   Local-First Adaptive Creative Memory (Zero External Dependencies)
   ========================================================================== */

export const EXPLORATION_MODES = [
  "FOLLOW_MY_STYLE",
  "EXPAND_MY_STYLE",
  "SURPRISE_ME",
  "PROJECT_FIRST",
  "START_FRESH"
];

export const CALIBRATED_BANDS_RC9 = [
  "BROKEN",
  "MEDIOCRE",
  "ACCEPTABLE",
  "PROFESSIONAL_CANDIDATE",
  "DISTINCTIVE_CANDIDATE",
  "EXCEPTIONAL_CANDIDATE"
];

// Backward-compatible mapping so RC.6–RC.8 historical decks continue passing lint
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

const BANNED_OBJECTIVE_HYPE = /\b(WORLD[- ]CLASS|MASTERPIECE|PRODUCTION[- ]PROVEN|OWNER_ACCEPTED|HUMAN_ACCEPTED)\b/i;

// --------------------------------------------------------------------------
// 1. Asset & Host Capability Discovery (Mandate §6.1)
// --------------------------------------------------------------------------
let cachedRuntimeCaps = null;

export function discoverAssetCapabilities(repoRoot, hostHints = {}) {
  if (!cachedRuntimeCaps) {
    const pyCheck = spawnSync("python", ["-c", "import playwright; print('ok')"], {
      encoding: "utf8",
      timeout: 4000
    });
    const ffCheck = spawnSync("ffmpeg", ["-version"], {
      encoding: "utf8",
      timeout: 4000
    });
    const fontsDir = path.join(repoRoot, "runtime", "fonts");
    const fontFamilies = fs.existsSync(fontsDir)
      ? fs.readdirSync(fontsDir, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name)
      : [];
    const addonsDir = path.join(repoRoot, "runtime", "addons");
    const addons = fs.existsSync(addonsDir) ? fs.readdirSync(addonsDir) : [];

    cachedRuntimeCaps = {
      playwright_chromium: pyCheck.status === 0 && (pyCheck.stdout || "").includes("ok"),
      ffmpeg_video_and_strips: ffCheck.status === 0,
      bundled_vietnamese_fonts: fontFamilies,
      local_addons: addons,
      webgl_shader_support: true,
      web_audio_synthesis: true,
      offline_single_file_bundler: true
    };
  }

  const imageGen =
    hostHints.image_generation ??
    (process.env.CIF_HOST_IMAGE_GEN === "1" ? true : "HOST_DEPENDENT_CHECK_AGENT_TOOLS");
  const visionRead =
    hostHints.vision_read ??
    (process.env.CIF_HOST_VISION === "1" ? true : "HOST_DEPENDENT_CHECK_AGENT_TOOLS");
  const webResearch =
    hostHints.web_research ??
    (process.env.CIF_HOST_WEB_SEARCH === "1" ? true : "HOST_DEPENDENT_CHECK_AGENT_TOOLS");

  return {
    schema_version: "cif-capability-discovery/rc9",
    probed_at: new Date().toISOString(),
    runtime_environment: cachedRuntimeCaps,
    agent_host_capabilities: {
      image_generation: imageGen,
      vision_inspection: visionRead,
      web_research: webResearch,
      video_generation: false
    },
    routing_recommendations: {
      cultural_or_product_hero:
        imageGen === false
          ? "Use licensed authentic archival photography or multi-layer 40+ segment botanical/technical vector illustration; disclose if hero imagery tool is unavailable."
          : "Generate bespoke studio/curatorial zero-text plate via image-generator or source verified archival photography; NEVER substitute <12-primitive SVG clip-art.",
      geographic_or_river_system:
        "Use geographically faithful multi-layer SVG hydrography/relief (>=35 path commands) locked with [data-cif-lock-hold], never abstract polygons.",
      physical_or_acoustic_phenomenon:
        "Combine physical anatomy with interactive WebGL/Canvas wave/flow simulation and user-triggered Web Audio synthesis where auditory.",
      data_argument:
        "Use boxless ECharts or proportional SVG geometry with direct threshold callouts and visible model disclosures."
    }
  };
}

// --------------------------------------------------------------------------
// 2. Semantic Audience Content Integrity Gate (Mandate §X — HYG-CONTENT-002)
// --------------------------------------------------------------------------
const DESIGN_TOPIC_KEYWORDS = /\b(design system|typography|ui\/ux|graphic design|thiết kế đồ họa|bố cục trang|nghệ thuật chữ|design specimen)\b/i;

const SEMANTIC_FRAMEWORK_LEAK_PATTERNS = [
  {
    category: "LAYOUT_INSTRUCTION_LEAK",
    re: /không đóng khung thẻ hộp|thay vì dựng hai khung chữ nhật|bố cục chuyên khảo bất đối xứng|khoảng trắng chủ động|khoảng lặng trừ bớt|không dùng 3 hộp|zero powerpoint boxes|three-card footer|anti-slop/i,
    reason: "Internal layout/anti-slop design directive leaked onto audience-facing slide copy."
  },
  {
    category: "TEMPORAL_OR_ENGINE_RULE_LEAK",
    re: /khóa chặt hệ quy chiếu|khóa hệ quy chiếu|chỉ chuyển động lớp thông tin|cường độ cảm xúc không đồng nghĩa với cường độ hiệu ứng|vòng lặp đồ họa nền|trạng thái tự động đồng bộ sang cảnh|hỗ trợ tua pha xác định|trạng thái nhịp:|mạch tự chảy êm sau \d+\s*ms/i,
    reason: "Internal temporal/motion/engine rule leaked onto audience-facing slide copy."
  },
  {
    category: "FRAMEWORK_IDENTIFIER_LEAK",
    re: /\b(CIFState|CIFDeck|CIFAssets|data-cif-[a-z-]+|TMP-(?:STEP|BEAT|LOCK|GPU|TRN|A11Y)-\d+|PQC-\d+|GEO-SVG-\d+|TYP-WRAP-\d+|CRIT-\d+|HYG-META-\d+|CANDIDATE_STRONG|CANDIDATE_PROFESSIONAL|settleMode|mandatoryMs|onBeforeNextScene|universalTransition|ILLUSTRATIVE_ENGINEERING_MODEL)\b/,
    reason: "Internal CIF runtime API, QA rule ID, or rubric token leaked onto visible slide."
  },
  {
    category: "FONT_OR_LIBRARY_META_LEAK",
    re: /\b(Inter Tabular|Source Serif 4|IBM Plex Sans|Be Vietnam Pro|Data-Driven Economic Report|Swiss Technical Precision|Clinical Atlas|Three\.js|Anime\.js|TODO:|FIXME:)\b/,
    reason: "Developer font/library/archetype metadata leaked onto visible slide."
  }
];

export function extractVisibleAudienceText(html) {
  return String(html || "")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function auditAudienceContentIntegrity(html, opts = {}) {
  const { manifest = {}, brief = null, sceneId = "" } = opts;
  const isSpecimen =
    manifest.is_design_specimen === true ||
    DESIGN_TOPIC_KEYWORDS.test(`${manifest.title || ""} ${(brief && brief.title) || ""} ${(brief && brief.purpose) || ""}`);

  if (isSpecimen) {
    return { exempt_specimen: true, violations: [] };
  }

  const visible = extractVisibleAudienceText(html);
  const violations = [];
  for (const rule of SEMANTIC_FRAMEWORK_LEAK_PATTERNS) {
    const m = visible.match(rule.re);
    if (m) {
      violations.push({
        rule_id: "HYG-CONTENT-002",
        category: rule.category,
        scene_id: sceneId,
        matched: m[0],
        message: `${rule.reason} Matched: "${m[0]}"`
      });
    }
  }
  return { exempt_specimen: false, violations };
}

// --------------------------------------------------------------------------
// 3. Hero Asset Craft Heuristic Audit (Mandate §6.2 — AST-HERO-001)
// --------------------------------------------------------------------------
export function auditHeroAssetCraft(html, sceneMeta = {}, projectDir = "", contractVer = "legacy") {
  if (!["rc9", "rc10"].includes(contractVer)) return [];
  const role = String(sceneMeta.narrative_role || "").toLowerCase();
  const mod = String(sceneMeta.modality || "").toLowerCase();
  const isHeroVisualScene =
    /artifact|anatomy|map|cartography|cross-section/.test(`${role} ${mod}`) ||
    (role === "opening" && mod !== "typography" && mod !== "statement");

  if (!isHeroVisualScene) return [];

  const hasRasterOrPlate =
    /<img\b[^>]+src=/i.test(html) ||
    /background-image\s*:\s*url\(/i.test(html) ||
    /cif-scene-assets/i.test(html);
  const hasLiveCanvas = /<canvas\b/i.test(html) || /echarts/i.test(html);
  const usesWorldStage = /\bdata-world-state=/i.test(html);

  const pathMatches = html.match(/\bd=["']([^"']+)["']/gi) || [];
  let svgCoordCommands = 0;
  for (const pm of pathMatches) {
    svgCoordCommands += (pm.match(/[MLCQSTAZmlcqstaz]/g) || []).length;
  }
  const primitiveCount = (html.match(/<(rect|circle|ellipse|line|polygon|polyline|path)\b/gi) || []).length;

  if (!hasRasterOrPlate && !hasLiveCanvas && !usesWorldStage && svgCoordCommands < 30 && primitiveCount < 16) {
    return [
      {
        rule_id: "AST-HERO-001",
        // RC.10/RC.11 §8.1: Primitive/path counts are a diagnostic placeholder signal, NEVER an aesthetic hard gate!
        severity: ["rc10", "rc11", "rc12", "rc13"].includes(contractVer) ? "DIAGNOSTIC_SIGNAL" : "HARD_RULE",
        location: sceneMeta.file || sceneMeta.scene_id,
        message: `Diagnostic placeholder signal on '${sceneMeta.scene_id}' (${sceneMeta.narrative_role}/${sceneMeta.modality}): low inline geometry count (${primitiveCount} primitives, ${svgCoordCommands} path commands) without raster plate, world layer, or live canvas — verify visual craft in Critic review.`
      }
    ];
  }
  return [];
}

// --------------------------------------------------------------------------
// 4. Calibrated 5-Axis (RC.9) & 6-Axis Reference-Anchored (RC.10) Validator
// --------------------------------------------------------------------------
export function validateCalibratedReview5Axis(crit, contractVer = "rc9") {
  const findings = [];
  if (!crit || typeof crit !== "object") return findings;
  const isStrict = ["rc9", "rc10"].includes(contractVer);

  const hasNumeric =
    typeof crit.total_ai_estimated_100 === "number" ||
    typeof crit.score_100 === "number" ||
    typeof crit.aesthetic_score_100 === "number";
  if (hasNumeric) {
    findings.push({
      rule_id: "CRIT-001",
      severity: ["rc7", "rc8", "rc9", "rc10"].includes(contractVer) ? "HARD_RULE" : "STRONG_DEFAULT",
      location: "qa/creative-review.json",
      message: "Synthetic numeric 100-point AI scores (e.g. 87/100, 94/100) are prohibited; use evidence-based non-compensatory ordinal bands."
    });
  }

  const rawStr = JSON.stringify(crit);
  if (BANNED_OBJECTIVE_HYPE.test(rawStr)) {
    findings.push({
      rule_id: "CRIT-002",
      severity: isStrict ? "HARD_RULE" : "STRONG_DEFAULT",
      location: "qa/creative-review.json",
      message: "Creative review contains prohibited uncalibrated hype or self-acceptance claim (WORLD-CLASS / MASTERPIECE / PRODUCTION-PROVEN / OWNER_ACCEPTED)."
    });
  }

  if (isStrict) {
    const tags = Array.isArray(crit.governance_tags)
      ? crit.governance_tags
      : Array.isArray(crit.review_tags)
        ? crit.review_tags
        : [];
    if (!tags.includes("AI_ESTIMATED_REVIEW") || !tags.includes("UNVALIDATED_BY_HUMANS")) {
      findings.push({
        rule_id: "CRIT-002",
        severity: "HARD_RULE",
        location: "qa/creative-review.json",
        message: "Creative review must carry mandatory governance_tags ['AI_ESTIMATED_REVIEW', 'UNVALIDATED_BY_HUMANS']."
      });
    }

    const axes = crit.axes || crit.axes_0_to_5 || {};
    const reqAxes =
      contractVer === "rc10"
        ? [
            "axis_a_technical_integrity",
            "axis_b_communication_quality",
            "axis_c_visual_craft",
            "axis_d_experience_choreography",
            "axis_e_creative_amplification",
            "axis_f_presenter_usability"
          ]
        : [
            "axis_a_technical_integrity",
            "axis_b_communication_quality",
            "axis_c_visual_craft",
            "axis_d_web_experience",
            "axis_e_creative_amplification"
          ];
    let minAxisRank = 99;
    for (const ax of reqAxes) {
      const entry =
        axes[ax] ||
        (ax === "axis_d_experience_choreography" ? axes.axis_d_web_experience : null);
      const b = entry && (entry.band || entry);
      if (!b || !(b in BAND_RANK)) {
        findings.push({
          rule_id: "CRIT-002",
          severity: "HARD_RULE",
          location: `qa/creative-review.json#${ax}`,
          message: `Missing or invalid ordinal band on non-compensatory axis '${ax}'.`
        });
      } else {
        minAxisRank = Math.min(minAxisRank, BAND_RANK[b]);
        if (contractVer === "rc10" && typeof entry === "object" && String(entry.summary || "").trim().length < 24) {
          findings.push({
            rule_id: "CRIT-003",
            severity: "HARD_RULE",
            location: `qa/creative-review.json#${ax}`,
            message: `Axis '${ax}' lacks substantive evidence-backed critique summary (>=24 chars required; generic labels forbidden).`
          });
        }
      }
    }

    const overall = crit.current_band || crit.calibrated_band || crit.overall_band || "";
    if (!(overall in BAND_RANK)) {
      findings.push({
        rule_id: "CRIT-002",
        severity: "HARD_RULE",
        location: "qa/creative-review.json",
        message: `Invalid overall band '${overall}'. Expected one of: ${CALIBRATED_BANDS_RC9.join(", ")}.`
      });
    } else if (minAxisRank < 99 && BAND_RANK[overall] > minAxisRank) {
      findings.push({
        rule_id: "CRIT-002",
        severity: "HARD_RULE",
        location: "qa/creative-review.json",
        message: `Non-compensatory violation: overall band '${overall}' exceeds weakest axis ceiling (rank ${BAND_RANK[overall]} > ${minAxisRank}). Technical 50/50 cannot compensate for weak Visual Craft, Choreography, or Presenter Usability.`
      });
    }
  }

  return findings;
}

export const validateCalibratedReview6Axis = (crit) => validateCalibratedReview5Axis(crit, "rc10");

// --------------------------------------------------------------------------
// 4B. RC.10 Learning Promotion Quality Gate (Mandate §XVI)
//     Prevents promoting mediocre layouts merely because they pass 50/50 QA!
// --------------------------------------------------------------------------
export const EPISTEMIC_LEARNING_STATES = [
  "AI_PROPOSED",
  "IMPLEMENTED",
  "VERIFIED_IMPROVEMENT",
  "OWNER_APPROVED",
  "PERSONAL_PREFERENCE",
  "PROJECT_SPECIFIC"
];

export function evaluateCandidatePromotion(candidate = {}) {
  const state = String(candidate.epistemic_state || "AI_PROPOSED");
  const evidence = Array.isArray(candidate.evidence_types) ? candidate.evidence_types : [];
  const reasons = [];

  if (!EPISTEMIC_LEARNING_STATES.includes(state)) {
    reasons.push(`Unknown epistemic_state '${state}'.`);
  }
  if (["PERSONAL_PREFERENCE", "PROJECT_SPECIFIC"].includes(state)) {
    reasons.push(`State '${state}' belongs in scoped personal/project memory, NEVER universal framework policy.`);
  }
  if (["AI_PROPOSED", "IMPLEMENTED"].includes(state)) {
    reasons.push(`State '${state}' lacks verified comparative improvement or Owner sign-off.`);
  }

  const nonTrivialEvidence = evidence.filter(
    (e) => !["technical_qa_50_50", "lint_pass", "ai_self_score", "test_count_pass"].includes(String(e))
  );
  if (nonTrivialEvidence.length === 0) {
    reasons.push("Blocked: technical QA 50/50 or AI self-score alone cannot promote a candidate into universal creative knowledge.");
  }

  return {
    allowed: reasons.length === 0 && ["VERIFIED_IMPROVEMENT", "OWNER_APPROVED"].includes(state),
    epistemic_state: state,
    accepted_evidence: nonTrivialEvidence,
    rejection_reasons: reasons
  };
}

// --------------------------------------------------------------------------
// 5. Local-First Scoped Adaptive Creative Memory (Mandate §XI, §XII, §XIII)
// --------------------------------------------------------------------------
export function resolveLocalMemoryRoot(repoRoot, customRoot = null) {
  return customRoot ? path.resolve(customRoot) : path.join(repoRoot, ".cif-local");
}

function profileFilePath(memRoot, profileId = "default") {
  const safeId = String(profileId || "default").replace(/[^a-zA-Z0-9_-]/g, "_");
  return path.join(memRoot, "profiles", `${safeId}.json`);
}

export function loadPersonalProfile(repoRoot, profileId = "default", customRoot = null) {
  const memRoot = resolveLocalMemoryRoot(repoRoot, customRoot);
  const fp = profileFilePath(memRoot, profileId);
  if (!fs.existsSync(fp)) {
    return {
      schema_version: "cif-personal-creative-dna/rc9",
      scope: "PERSONAL_CREATIVE_MEMORY",
      profile_id: profileId,
      learning_enabled: true,
      default_exploration_mode: "EXPAND_MY_STYLE",
      updated_at: null,
      preferences: [],
      session_history: []
    };
  }
  return JSON.parse(fs.readFileSync(fp, "utf8"));
}

export function savePersonalProfile(repoRoot, profile, customRoot = null) {
  const memRoot = resolveLocalMemoryRoot(repoRoot, customRoot);
  const fp = profileFilePath(memRoot, profile.profile_id || "default");
  fs.mkdirSync(path.dirname(fp), { recursive: true });
  profile.updated_at = new Date().toISOString();
  fs.writeFileSync(fp, JSON.stringify(profile, null, 2) + "\n", "utf8");
  return fp;
}

export function setLearningEnabled(repoRoot, profileId = "default", enabled = true, customRoot = null) {
  const prof = loadPersonalProfile(repoRoot, profileId, customRoot);
  prof.learning_enabled = Boolean(enabled);
  savePersonalProfile(repoRoot, prof, customRoot);
  return prof;
}

export function resetPersonalProfile(repoRoot, profileId = "default", customRoot = null) {
  const fresh = {
    schema_version: "cif-personal-creative-dna/rc9",
    scope: "PERSONAL_CREATIVE_MEMORY",
    profile_id: profileId,
    learning_enabled: true,
    default_exploration_mode: "EXPAND_MY_STYLE",
    updated_at: new Date().toISOString(),
    preferences: [],
    session_history: []
  };
  savePersonalProfile(repoRoot, fresh, customRoot);
  return fresh;
}

export function deletePersonalProfile(repoRoot, profileId = "default", customRoot = null) {
  const memRoot = resolveLocalMemoryRoot(repoRoot, customRoot);
  const fp = profileFilePath(memRoot, profileId);
  if (fs.existsSync(fp)) fs.unlinkSync(fp);
  return { deleted: true, profile_id: profileId };
}

/**
 * Observe -> Capture -> Distill -> Update (Mandate §11.2 & §12.1–12.2)
 * Never treats a single inferred signal as permanent dogma; decays/supersedes when contradictory feedback arrives!
 */
export function recordPreferenceFeedback(repoRoot, opts = {}, customRoot = null) {
  const {
    profileId = "default",
    projectId = "unknown-project",
    projectDir = null,
    dimension,
    preferredValue,
    rejectedValue = null,
    contextTags = ["general"],
    origin = "user_feedback",
    explicit = true,
    note = ""
  } = opts;

  // Always allow Project-Scoped Memory if projectDir is provided
  if (projectDir && fs.existsSync(projectDir)) {
    const pmPath = path.join(projectDir, "project-memory.json");
    const pm = fs.existsSync(pmPath)
      ? JSON.parse(fs.readFileSync(pmPath, "utf8"))
      : { schema_version: "cif-project-memory/rc9", scope: "PROJECT_MEMORY", decisions: [] };
    pm.decisions.push({
      at: new Date().toISOString(),
      dimension,
      preferred_value: preferredValue,
      rejected_value: rejectedValue,
      origin,
      note
    });
    fs.writeFileSync(pmPath, JSON.stringify(pm, null, 2) + "\n", "utf8");
  }

  const prof = loadPersonalProfile(repoRoot, profileId, customRoot);
  if (!prof.learning_enabled) {
    return { recorded_personal: false, reason: "LEARNING_DISABLED_BY_USER", profile: prof };
  }

  const now = new Date().toISOString();
  const baseDelta = explicit ? 0.62 : 0.42;

  // Check existing records on the same dimension
  for (const rec of prof.preferences) {
    if (rec.dimension !== dimension) continue;
    if (rec.preferred_value === preferredValue) {
      rec.evidence.push({ project_id: projectId, signal: note || preferredValue, at: now });
      rec.confidence = Math.min(0.95, Math.round((rec.confidence + (explicit ? 0.2 : 0.14)) * 100) / 100);
      if (explicit) rec.explicit_or_inferred = "EXPLICIT";
      rec.status = "ACTIVE";
      rec.last_updated = now;
      for (const ct of contextTags) {
        if (!rec.context.includes(ct)) rec.context.push(ct);
      }
      prof.session_history.push({ at: now, project_id: projectId, action: "REINFORCE_PREFERENCE", dimension, value: preferredValue });
      savePersonalProfile(repoRoot, prof, customRoot);
      return { recorded_personal: true, action: "REINFORCED", record: rec, profile: prof };
    } else {
      // Contradictory evidence! Decay old preference instead of clinging to stale habits
      rec.contradictory_evidence.push({
        project_id: projectId,
        new_value: preferredValue,
        context: contextTags,
        at: now
      });
      rec.confidence = Math.max(0.15, Math.round((rec.confidence - (explicit ? 0.42 : 0.25)) * 100) / 100);
      if (rec.confidence < 0.45) {
        rec.status = "DECAYED_BY_NEW_FEEDBACK";
      }
      rec.last_updated = now;
    }
  }

  const newRec = {
    id: `pref-${dimension}-${prof.preferences.length + 1}`,
    scope: "PERSONAL_CREATIVE_MEMORY",
    dimension,
    preferred_value: preferredValue,
    rejected_values: rejectedValue ? [rejectedValue] : [],
    context: [...contextTags],
    evidence: [{ project_id: projectId, signal: note || preferredValue, at: now }],
    contradictory_evidence: [],
    confidence: baseDelta,
    origin,
    explicit_or_inferred: explicit ? "EXPLICIT" : "INFERRED",
    status: "ACTIVE",
    last_updated: now
  };
  prof.preferences.push(newRec);
  prof.session_history.push({ at: now, project_id: projectId, action: "ADD_PREFERENCE", dimension, value: preferredValue });
  savePersonalProfile(repoRoot, prof, customRoot);
  return { recorded_personal: true, action: "ADDED", record: newRec, profile: prof };
}

/**
 * Context-Aware Bounded Retrieval (Mandate §IV, §11.3 & §12.3)
 * Enforces: Explicit Current Brief > Active Scoped Personal Preference (filtered by Exploration Mode)
 */
export function retrieveCreativeContext(repoRoot, query = {}, customRoot = null) {
  const {
    topic = "",
    domains = [],
    modality = "",
    profileId = "default",
    explorationMode = null,
    explicitOverrides = {},
    projectDir = null,
    promotedStoreDir = null,
    maxRefs = 3,
    maxLessons = 3
  } = query;

  const prof = loadPersonalProfile(repoRoot, profileId, customRoot);
  const mode = explorationMode || prof.default_exploration_mode || "PROJECT_FIRST";

  // 1. Retrieve top matching external Creative Excellence References
  const refIdxPath = path.join(repoRoot, "design-knowledge", "reference-intelligence", "reference-index.json");
  const allRefs = fs.existsSync(refIdxPath) ? JSON.parse(fs.readFileSync(refIdxPath, "utf8")).references || [] : [];
  const searchBag = `${topic} ${domains.join(" ")} ${modality}`.toLowerCase();

  const scoredRefs = allRefs
    .map((r) => {
      let score = 0;
      for (const d of r.domains || []) {
        if (searchBag.includes(d.toLowerCase()) || domains.some((q) => q.toLowerCase() === d.toLowerCase())) score += 3;
      }
      for (const m of r.modalities || []) {
        if (searchBag.includes(m.toLowerCase())) score += 2;
      }
      return { ref: r, score };
    })
    .sort((a, b) => b.score - a.score);
  const selectedRefs = scoredRefs.slice(0, maxRefs).map((x) => x.ref);

  // 2. Retrieve matching Universal Core Lessons (bounded)
  const ulPath = path.join(repoRoot, "intelligence", "learning-loop", "universal-lessons.json");
  const allLessons = fs.existsSync(ulPath) ? JSON.parse(fs.readFileSync(ulPath, "utf8")).records || [] : [];
  const selectedLessons = allLessons
    .map((l) => {
      let score = (l.domains || []).includes("all") ? 1 : 0;
      for (const d of l.domains || []) {
        if (searchBag.includes(d.toLowerCase()) || domains.some((q) => q.toLowerCase() === d.toLowerCase())) score += 3;
      }
      return { lesson: l, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, maxLessons)
    .map((x) => x.lesson);

  // 3. Apply Scoped Personal Preferences according to Exploration Mode & Explicit Project Overrides
  let appliedPreferences = [];
  let creativeTwist = null;

  const activePrefs = prof.learning_enabled
    ? prof.preferences.filter((p) => p.status === "ACTIVE" && p.confidence >= 0.4)
    : [];

  if (!prof.learning_enabled || mode === "START_FRESH") {
    appliedPreferences = [];
    creativeTwist = mode === "START_FRESH"
      ? "START_FRESH active: Personal Creative Memory intentionally bypassed for clean-slate exploration."
      : "Learning disabled: Zero personal preference records read.";
  } else if (mode === "PROJECT_FIRST") {
    // Keep only workflow/control ergonomics; let subject matter dictate visual aesthetic!
    appliedPreferences = activePrefs.filter((p) =>
      ["presenter_control", "motion_tolerance", "working_style", "quality_speed_tradeoff"].includes(p.dimension) &&
      !(p.dimension in explicitOverrides)
    );
    creativeTwist = "PROJECT_FIRST: Visual style derived strictly from subject authenticity; personal ergonomics preserved.";
  } else if (mode === "SURPRISE_ME") {
    appliedPreferences = activePrefs.filter((p) =>
      ["presenter_control", "working_style"].includes(p.dimension) && !(p.dimension in explicitOverrides)
    );
    const prevPalette = activePrefs.find((p) => p.dimension === "color_polarity");
    const prevType = activePrefs.find((p) => p.dimension === "typography_style");
    creativeTwist = `SURPRISE_ME: Propose orthogonal visual direction contrasting past habits (${prevPalette ? "invert " + prevPalette.preferred_value : "fresh tonal polarity"}, ${prevType ? "contrast " + prevType.preferred_value : "fresh typographic voice"}) justified by '${topic || "current brief"}'.`;
  } else if (mode === "EXPAND_MY_STYLE") {
    appliedPreferences = activePrefs
      .filter((p) => !(p.dimension in explicitOverrides))
      .map((p) => ({
        dimension: p.dimension,
        preferred_value: p.preferred_value,
        confidence: p.confidence,
        guidance: p.dimension === "composition_density" || p.dimension === "presenter_control" || p.dimension === "motion_tolerance"
          ? "ANCHOR_KEEP"
          : "EXPAND_WITH_FRESH_VARIATION"
      }));
    creativeTwist = "EXPAND_MY_STYLE: Preserve user's core pacing, density, and control comfort while introducing at least 1 new visual/modality approach.";
  } else {
    // FOLLOW_MY_STYLE
    appliedPreferences = activePrefs
      .filter((p) => !(p.dimension in explicitOverrides))
      .map((p) => ({
        dimension: p.dimension,
        preferred_value: p.preferred_value,
        confidence: p.confidence,
        guidance: "APPLY_DIRECTLY"
      }));
    creativeTwist = "FOLLOW_MY_STYLE: Align closely with verified personal preferences unless overridden by explicit project requirements.";
  }

  // Record explicit project overrides taking precedence over past habits (11.1)
  const overriddenDimensions = Object.keys(explicitOverrides).map((dim) => ({
    dimension: dim,
    project_requirement: explicitOverrides[dim],
    precedence: "EXPLICIT_PROJECT_REQUIREMENT_OVERRIDES_PAST_MEMORY"
  }));

  // Read Project Memory if available
  let projectDecisions = [];
  if (projectDir && fs.existsSync(path.join(projectDir, "project-memory.json"))) {
    try {
      projectDecisions = JSON.parse(fs.readFileSync(path.join(projectDir, "project-memory.json"), "utf8")).decisions || [];
    } catch (_) {}
  }

  // Read 6-Layer Domain Laws, Failure Guards & Active Promoted Global Lessons (RC.12 unified retrieval)
  const guardsAndDomains = retrieveDomainAndFailureGuards(repoRoot, topic, domains, promotedStoreDir);

  return {
    schema_version: "cif-retrieved-creative-context/rc12",
    profile_id: profileId,
    learning_enabled: prof.learning_enabled,
    exploration_mode: mode,
    explicit_project_overrides: overriddenDimensions,
    applied_personal_preferences: appliedPreferences,
    creative_exploration_directive: creativeTwist,
    project_memory_decisions: projectDecisions.slice(-5),
    matched_references: selectedRefs,
    matched_universal_lessons: selectedLessons,
    matched_domain_laws: guardsAndDomains.matched_domain_laws,
    active_failure_guards: guardsAndDomains.active_failure_guards,
    promoted_global_lessons: guardsAndDomains.promoted_global_lessons
  };
}

// --------------------------------------------------------------------------
// 6. Sanitized Community Contribution Package Export (Mandate §XIII)
// --------------------------------------------------------------------------
export function exportContributionPackage(lessonsInput, outPath) {
  const rawList = Array.isArray(lessonsInput) ? lessonsInput : [lessonsInput];
  const sanitized = [];
  const rejected = [];

  for (const item of rawList) {
    const cls = item.classification || "";
    if (["PERSONAL_PREFERENCE", "USER_PREFERENCE", "PROJECT_SPECIFIC", "PROJECT_SPECIFIC_DECISION", "REJECTED_APPROACH"].includes(cls)) {
      rejected.push({ id: item.id || item.lesson_id || "unknown", reason: `Excluded non-generalizable class '${cls}'` });
      continue;
    }
    const cleanStr = (s) =>
      String(s || "")
        .replace(/[A-Za-z]:\\[^\s"']+/g, "<LOCAL_PATH_REDACTED>")
        .replace(/\/Users\/[^\s"']+/g, "<LOCAL_PATH_REDACTED>")
        .replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, "<EMAIL_REDACTED>");

    sanitized.push({
      id: cleanStr(item.id || item.lesson_id || `contrib-${sanitized.length + 1}`),
      classification: cls || "OBSERVED_PATTERN",
      generalized_principle: cleanStr(item.principle || item.applied_change || ""),
      minimal_reproduction: cleanStr(item.minimal_reproduction || item.observed_issue || ""),
      applicability: cleanStr(item.applicability_scope || "CONTEXTUAL"),
      limitations: cleanStr(item.limitations || "Requires maintainer verification before Level-C promotion.")
    });
  }

  const pkg = {
    schema_version: "cif-community-contribution/rc9",
    exported_at: new Date().toISOString(),
    contains_personal_preferences: false,
    contains_raw_transcripts: false,
    maintainer_review_required: true,
    included_count: sanitized.length,
    excluded_private_or_specific_count: rejected.length,
    excluded_summary: rejected,
    contributions: sanitized
  };

  if (outPath) {
    fs.mkdirSync(path.dirname(path.resolve(outPath)), { recursive: true });
    fs.writeFileSync(path.resolve(outPath), JSON.stringify(pkg, null, 2) + "\n", "utf8");
  }
  return pkg;
}
