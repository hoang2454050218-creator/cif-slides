/**
 * CIF Slides — Visual Forensics & Playback Hardening Test Suite (v0.2.0-rc.1)
 *
 * Covers:
 * 1. harness/visual_forensics.py on tests/fixtures/rc13-seeded-defects:
 *    - Source-to-Evidence SHA-256 lineage (disk === live HTTP bytes)
 *    - Hardware GPU vs SwiftShader renderer classification
 *    - All 5 defect families & all 7 distinct seeded defects detected
 *    - Scene 4 clean control: automated_defect_count === 0 AND requires_visual_review === true
 *    - Micro-strip (4x 0.25s non-overlapping header) & 1:1 native hero crop PNG artifacts
 *    - Valid --ownership-map pass + colliding/missing --ownership-map failure
 * 2. harness/record_playback.py:
 *    - py_compile syntax verification
 *    - Safe-Finish ArrowRight retry recovery (up to 3 retries) & loud RuntimeError on stuck scene (KB-FP-NK-10)
 *    - extract_verification_strip & backward-compatible CLI flags
 */

import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "..");
const FIXTURE_DIR = path.join(REPO_ROOT, "tests", "fixtures", "rc13-seeded-defects");
const VISUAL_FORENSICS_PY = path.join(REPO_ROOT, "harness", "visual_forensics.py");
const RECORD_PLAYBACK_PY = path.join(REPO_ROOT, "harness", "record_playback.py");

function sha256File(filePath) {
  return crypto.createHash("sha256").update(fs.readFileSync(filePath)).digest("hex");
}

function assertValidPng(filePath) {
  assert.ok(fs.existsSync(filePath), `Expected PNG to exist: ${filePath}`);
  const buf = fs.readFileSync(filePath);
  assert.ok(buf.length > 1500, `Expected PNG size > 1500 bytes, got ${buf.length}: ${filePath}`);
  const sig = buf.subarray(0, 8);
  assert.deepEqual(
    Array.from(sig),
    [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a],
    `Invalid PNG header in ${filePath}`
  );
}

test("1. Visual Forensics — Detects all 5 defect families & 7 seeded defects, preserves honest Scene 4 review boundary, lineage, GPU classification, strips, crops & valid ownership map", () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "cif-vf-test-"));
  try {
    const outReportPath = path.join(tmpDir, "forensics-report.json");
    const validOwnershipPath = path.join(tmpDir, "valid-ownership-map.json");
    fs.writeFileSync(
      validOwnershipPath,
      JSON.stringify(
        {
          schema_version: "cif-ownership-map/v1",
          owners: [
            {
              owner: "role-a-canvas-bleed",
              git_rev: "HEAD",
              scenes: [
                "scenes/scn-01-canvas-and-clipping.html",
                "scenes/scn-02-bleed-and-leak.html"
              ],
              assets: []
            },
            {
              owner: "role-b-stillness-control",
              git_rev: "HEAD",
              scenes: [
                "scenes/scn-03-stillness-overlaps-assets.html",
                "scenes/scn-04-clean-aesthetic-review.html"
              ],
              assets: []
            }
          ]
        },
        null,
        2
      ),
      "utf8"
    );

    execFileSync(
      "python",
      [
        VISUAL_FORENSICS_PY,
        FIXTURE_DIR,
        "--out",
        outReportPath,
        "--micro-strip",
        "--crops",
        "--ownership-map",
        validOwnershipPath
      ],
      { cwd: REPO_ROOT, encoding: "utf8", maxBuffer: 20 * 1024 * 1024 }
    );

    assert.ok(fs.existsSync(outReportPath), "Expected forensics JSON report to be written");
    const report = JSON.parse(fs.readFileSync(outReportPath, "utf8"));

    // Epistemic honesty tags
    assert.deepEqual(report.epistemic_tags, [
      "AUTOMATED_FORENSICS",
      "REQUIRES_VISUAL_REVIEW",
      "UNVALIDATED_BY_HUMANS"
    ]);
    assert.equal(report.summary.human_or_aesthetic_acceptance_granted, false);

    // Source-to-Evidence SHA-256 lineage (§27)
    assert.equal(report.lineage.manifest_sha256, sha256File(path.join(FIXTURE_DIR, "deck.manifest.json")));
    assert.equal(report.lineage.disk_index_sha256, sha256File(path.join(FIXTURE_DIR, "index.html")));
    assert.equal(report.lineage.served_index_sha256, report.lineage.disk_index_sha256);
    assert.equal(report.lineage.preview_matches_disk_exact, true);
    assert.ok(report.lineage.ephemeral_port > 0 && report.lineage.ephemeral_port !== 4185 && report.lineage.ephemeral_port !== 4186);

    const expectedScenes = [
      "scn-01-canvas-and-clipping",
      "scn-02-bleed-and-leak",
      "scn-03-stillness-overlaps-assets",
      "scn-04-clean-aesthetic-review"
    ];
    for (const sid of expectedScenes) {
      const sh = report.lineage.scene_hashes[sid];
      assert.ok(sh && sh.exists, `Missing scene hash entry for ${sid}`);
      assert.equal(sh.sha256, sha256File(path.join(FIXTURE_DIR, sh.file)));
    }

    // GPU vs SwiftShader classification
    assert.ok(
      ["HARDWARE_GPU", "SWIFTSHADER_SOFTWARE", "UNKNOWN"].includes(report.renderer.classification),
      `Unexpected renderer classification: ${report.renderer.classification}`
    );
    assert.ok(
      Boolean(report.renderer.unmasked_renderer || report.renderer.webgl_renderer),
      "Expected non-empty WebGL renderer string"
    );
    assert.ok(report.renderer.fps_reliability_note.length > 20);

    // All 5 defect families detected
    const requiredFamilies = [
      "CANVAS_CLIPPING_BOUNDING_BOX",
      "LABEL_BLEED_COLLISION",
      "SHADER_PERFORMANCE_STILLNESS_REGRESSION",
      "SPATIAL_COMPOSITION_OVERLAPS",
      "UNGROUNDED_OR_ORPHANED_ASSETS"
    ];
    for (const fam of requiredFamilies) {
      assert.ok(
        report.summary.defect_families_detected.includes(fam),
        `Expected defect family ${fam} to be detected`
      );
      assert.ok(report.summary.defect_family_counts[fam] >= 1);
    }
    assert.ok(
      report.summary.total_automated_findings >= 7,
      `Expected >= 7 seeded findings, got ${report.summary.total_automated_findings}`
    );

    // Verify all 7 distinct seeded defects explicitly
    const findings = report.automated_findings;
    const hasFinding = (sceneId, family, code) =>
      findings.some((f) => f.scene_id === sceneId && f.defect_family === family && f.code === code);

    // (1) sub-1600x900 hero canvas + CSS scale(1.25)
    assert.ok(hasFinding("scn-01-canvas-and-clipping", "CANVAS_CLIPPING_BOUNDING_BOX", "SUB_1600_HERO_CANVAS"));
    assert.ok(hasFinding("scn-01-canvas-and-clipping", "CANVAS_CLIPPING_BOUNDING_BOX", "CANVAS_CSS_RASTER_UPSCALE"));
    // (2) clipped display heading
    assert.ok(hasFinding("scn-01-canvas-and-clipping", "CANVAS_CLIPPING_BOUNDING_BOX", "CLIPPED_HEADING_BOX"));
    // (3) label bleeding outside x > 1600
    assert.ok(hasFinding("scn-02-bleed-and-leak", "LABEL_BLEED_COLLISION", "STAGE_BOUNDARY_LABEL_BLEED"));
    // (4) unscoped visibility: visible !important leak
    const leakFinding = findings.find(
      (f) => f.scene_id === "scn-02-bleed-and-leak" && f.code === "INACTIVE_SCENE_VISIBILITY_LEAK"
    );
    assert.ok(leakFinding, "Expected INACTIVE_SCENE_VISIBILITY_LEAK on scn-02-bleed-and-leak");
    assert.equal(leakFinding.evidence.live_bleed_confirmed, true);
    // (5) per-frame ctx.filter = 'blur(8px)' + active rAF mutation on data-still-scene="true"
    assert.ok(hasFinding("scn-03-stillness-overlaps-assets", "SHADER_PERFORMANCE_STILLNESS_REGRESSION", "PER_FRAME_CANVAS_BLUR_FILTER"));
    assert.ok(hasFinding("scn-03-stillness-overlaps-assets", "SHADER_PERFORMANCE_STILLNESS_REGRESSION", "STILL_SCENE_CONTINUOUS_REPAINT"));
    // (6) overlapping sibling text callout boxes
    assert.ok(hasFinding("scn-03-stillness-overlaps-assets", "SPATIAL_COMPOSITION_OVERLAPS", "SIBLING_CALLOUT_OVERLAP"));
    // (7) broken/missing <img src="assets/missing-evidence.png">
    assert.ok(hasFinding("scn-03-stillness-overlaps-assets", "UNGROUNDED_OR_ORPHANED_ASSETS", "BROKEN_IMAGE_ELEMENT"));
    assert.ok(hasFinding("scn-03-stillness-overlaps-assets", "UNGROUNDED_OR_ORPHANED_ASSETS", "MISSING_LOCAL_ASSET_FILE"));
    assert.ok(hasFinding("scn-03-stillness-overlaps-assets", "UNGROUNDED_OR_ORPHANED_ASSETS", "HTTP_ASSET_LOAD_FAILED"));

    // Scene 4 clean control MUST have 0 automated defects AND requires_visual_review === true
    const scn4 = report.scenes.find((s) => s.scene_id === "scn-04-clean-aesthetic-review");
    assert.ok(scn4, "Expected Scene 4 report entry");
    assert.equal(scn4.automated_defect_count, 0, `Expected Scene 4 to have 0 automated defects, got ${JSON.stringify(scn4.automated_findings)}`);
    assert.equal(scn4.automated_passed, true);
    assert.equal(scn4.requires_visual_review, true);
    assert.equal(scn4.human_validated, false);
    assert.equal(scn4.stillness_telemetry.canvas_mutated, false);
    assert.equal(scn4.stillness_telemetry.raf_callbacks, 0);

    assert.equal(report.requires_visual_review.required, true);
    const scn4Review = report.requires_visual_review.scenes.find((s) => s.scene_id === "scn-04-clean-aesthetic-review");
    assert.ok(scn4Review && scn4Review.requires_visual_review === true && scn4Review.automated_defect_count === 0);

    // Micro-strips & native hero crops created cleanly for all 4 scenes
    for (const sid of expectedScenes) {
      const stripMeta = report.artifacts.micro_strips[sid];
      assert.ok(stripMeta, `Missing micro-strip artifact metadata for ${sid}`);
      assert.equal(stripMeta.frames, 4);
      assert.ok(stripMeta.header_height_px >= 40);
      assertValidPng(path.join(FIXTURE_DIR, stripMeta.path));

      const cropMeta = report.artifacts.crops[sid];
      assert.ok(cropMeta, `Missing crop artifact metadata for ${sid}`);
      assert.equal(cropMeta.native_scale, 1.0);
      assertValidPng(path.join(FIXTURE_DIR, cropMeta.path));
    }

    // Valid ownership map passed cleanly
    assert.ok(report.ownership_audit);
    assert.equal(report.ownership_audit.passed, true);
    assert.equal(report.ownership_audit.owners_checked, 2);
    assert.equal(report.ownership_audit.paths_checked, 4);
    assert.equal(report.ownership_audit.duplicate_collisions.length, 0);
    assert.equal(report.ownership_audit.missing_paths.length, 0);
    assert.equal(report.ownership_audit.git_rev_checks.length, 2);
    assert.ok(report.ownership_audit.git_rev_checks.every((c) => c.exists === true));
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test("2. Ownership Map Audit & Renderer Classifier — Catches duplicate-owner collisions, missing paths, and classifies SwiftShader vs Hardware GPU accurately", () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "cif-own-test-"));
  try {
    const badMapPath = path.join(tmpDir, "colliding-ownership-map.json");
    fs.writeFileSync(
      badMapPath,
      JSON.stringify(
        {
          schema_version: "cif-ownership-map/v1",
          owners: [
            {
              owner: "branch-alpha",
              git_rev: "HEAD",
              scenes: [
                "scenes/scn-01-canvas-and-clipping.html",
                "scenes/scn-02-bleed-and-leak.html"
              ],
              assets: []
            },
            {
              owner: "branch-beta",
              git_rev: "HEAD",
              scenes: ["scenes/scn-02-bleed-and-leak.html"],
              assets: ["assets/nonexistent-shared-asset.png"]
            }
          ]
        },
        null,
        2
      ),
      "utf8"
    );

    const pyCode = `
import json, sys
from pathlib import Path
sys.path.insert(0, str(Path(${JSON.stringify(REPO_ROOT)}) / "harness"))
from visual_forensics import verify_ownership_map, classify_gpu_renderer

own = verify_ownership_map(Path(${JSON.stringify(FIXTURE_DIR)}), Path(${JSON.stringify(badMapPath)}))
gpu_hw = classify_gpu_renderer("ANGLE (Intel, Intel(R) UHD Graphics D3D11)")
gpu_sw = classify_gpu_renderer("ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero)))")
gpu_unk = classify_gpu_renderer("")
print(json.dumps({"own": own, "gpu_hw": gpu_hw, "gpu_sw": gpu_sw, "gpu_unk": gpu_unk}))
`;
    const out = execFileSync("python", ["-c", pyCode], { cwd: REPO_ROOT, encoding: "utf8" });
    const parsed = JSON.parse(out.trim());

    assert.equal(parsed.own.passed, false);
    assert.equal(parsed.own.duplicate_collisions.length, 1);
    assert.equal(parsed.own.duplicate_collisions[0].path, "scenes/scn-02-bleed-and-leak.html");
    assert.deepEqual(parsed.own.duplicate_collisions[0].owners, ["branch-alpha", "branch-beta"]);
    assert.equal(parsed.own.missing_paths.length, 1);
    assert.equal(parsed.own.missing_paths[0].path, "assets/nonexistent-shared-asset.png");

    assert.equal(parsed.gpu_hw.classification, "HARDWARE_GPU");
    assert.equal(parsed.gpu_sw.classification, "SWIFTSHADER_SOFTWARE");
    assert.equal(parsed.gpu_unk.classification, "UNKNOWN");
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test("3. Playback Recorder Hardening (KB-FP-NK-10) — Compiles cleanly, exposes Safe-Finish retry verification & loud failure, preserves CLI compatibility", () => {
  // 1. py_compile syntax check on both harness scripts
  execFileSync("python", ["-m", "py_compile", RECORD_PLAYBACK_PY, VISUAL_FORENSICS_PY], {
    cwd: REPO_ROOT,
    encoding: "utf8"
  });

  // 2. CLI --help check confirming backward compatibility + new flags
  const helpOut = execFileSync("python", [RECORD_PLAYBACK_PY, "--help"], {
    cwd: REPO_ROOT,
    encoding: "utf8"
  });
  for (const flag of [
    "--mode",
    "--resolution",
    "--scene",
    "--from",
    "--to",
    "--hold-sec",
    "--proof-strip",
    "--compare-before",
    "--compare-out",
    "--spot-check",
    "--max-advance-retries"
  ]) {
    assert.ok(helpOut.includes(flag), `Expected record_playback.py CLI flag ${flag} in --help output`);
  }

  // 3. Deterministic unit test of Safe-Finish retry recovery & loud RuntimeError on stuck scene
  const pyCheck = `
import json, sys
from pathlib import Path
sys.path.insert(0, str(Path(${JSON.stringify(REPO_ROOT)}) / "harness"))
import record_playback as rp

assert callable(rp.advance_to_scene_verified)
assert callable(rp.get_active_scene_info)
assert callable(rp.extract_verification_strip)

class FakeKeyboard:
    def __init__(self, page):
        self.page = page
        self.presses = 0
    def press(self, key):
        assert key == "ArrowRight"
        self.presses += 1
        self.page.on_press(self.presses)

class FakePage:
    def __init__(self, succeed_on_press):
        self.succeed_on_press = succeed_on_press
        self.active_index = 1
        self.active_sid = "scn-02"
        self.keyboard = FakeKeyboard(self)
    def on_press(self, n):
        if self.succeed_on_press is not None and n >= self.succeed_on_press:
            self.active_index = 2
            self.active_sid = "scn-03"
    def wait_for_timeout(self, ms):
        pass
    def evaluate(self, expr):
        return {
            "index": self.active_index,
            "domIndex": self.active_index,
            "sceneId": self.active_sid,
            "domSceneId": self.active_sid,
            "visible": True,
            "source": "CIFDeck"
        }

# Case A: Safe-Finish absorbs first 2 ArrowRight presses, 3rd press succeeds (2 retries)
p_recover = FakePage(succeed_on_press=3)
res_ok = rp.advance_to_scene_verified(p_recover, target_idx=2, target_scene_id="scn-03", max_retries=3)

# Case B: Scene remains stuck even after 1 initial + 3 retries -> loud RuntimeError
p_stuck = FakePage(succeed_on_press=None)
raised_msg = ""
try:
    rp.advance_to_scene_verified(p_stuck, target_idx=2, target_scene_id="scn-03", max_retries=3)
except RuntimeError as e:
    raised_msg = str(e)

print(json.dumps({
    "res_ok": res_ok,
    "recover_presses": p_recover.keyboard.presses,
    "stuck_presses": p_stuck.keyboard.presses,
    "raised_msg": raised_msg
}))
`;
  const pyOut = execFileSync("python", ["-c", pyCheck], { cwd: REPO_ROOT, encoding: "utf8" });
  const data = JSON.parse(pyOut.trim());

  assert.equal(data.res_ok.ok, true);
  assert.equal(data.res_ok.safe_finish_retries, 2);
  assert.equal(data.recover_presses, 3);
  assert.equal(data.stuck_presses, 4, "Expected 1 initial + 3 Safe-Finish retries = 4 total ArrowRight attempts");
  assert.match(data.raised_msg, /KB-FP-NK-10 SCENE_ADVANCE_FAILED/);
});
