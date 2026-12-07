import test from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import vm from "node:vm";
import { spawnSync, execFileSync } from "node:child_process";
import {
  REPO_ROOT,
  ingestSourceDocument,
  stripInlineMarkdown,
  initProject,
  loadManifest,
  saveManifest,
  buildDeck,
  captureRefinementSnapshot,
  evaluateCreativeGates
} from "../tools/cif.mjs";

const HAS_RESEARCH_ARCHIVE = fs.existsSync(path.join(REPO_ROOT, "research", "final-masterpiece-closure"));

function mkTmp(prefix) {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix));
}

function sha256File(fp) {
  return crypto.createHash("sha256").update(fs.readFileSync(fp)).digest("hex");
}

test("RC5 Blocker 1: ingestSourceDocument preserves negative signs (-0,5°C, -18°C), ranges (15–20 phút) and strips Markdown", () => {
  const posPath = path.join(REPO_ROOT, "tests", "fixtures", "rc15-source-extraction", "positive-cold-chain.md");
  const negPath = path.join(REPO_ROOT, "tests", "fixtures", "rc15-source-extraction", "negative-no-metrics-markdown.md");

  const pos = ingestSourceDocument(posPath);
  assert.equal(pos.title, "Chuỗi lạnh thực phẩm vùng đồng bằng");
  assert.ok(!pos.title.includes("**"), "Markdown bold leaked into title");
  const vals = pos.numeric_facts.map((f) => f.value);
  assert.ok(vals.includes("-0,5°C"), `Missing -0,5°C in ${JSON.stringify(vals)}`);
  assert.ok(vals.includes("-18°C"), `Missing -18°C in ${JSON.stringify(vals)}`);
  assert.ok(vals.includes("15–20 phút"), `Missing 15–20 phút in ${JSON.stringify(vals)}`);
  assert.ok(vals.includes("-0,5°C đến +2,0°C"), `Missing range -0,5°C đến +2,0°C in ${JSON.stringify(vals)}`);
  assert.ok(vals.includes("−12,4%"), `Missing signed −12,4% in ${JSON.stringify(vals)}`);

  for (const c of pos.claims) {
    assert.equal(/\*\*|`|\[[^\]]+\]\([^)]+\)/.test(c), false, `Markdown marker leaked into claim: ${c}`);
  }

  const neg = ingestSourceDocument(negPath);
  assert.equal(neg.title, "Ghi chú buổi họp nhóm dự án");
  assert.equal(neg.numeric_facts.length, 0, `Expected 0 numeric facts in negative fixture, got ${JSON.stringify(neg.numeric_facts)}`);
  for (const m of neg.missing_inputs) {
    assert.equal(/\*\*|`|\*/.test(m), false, `Markdown leaked into missing_inputs: ${m}`);
  }

  assert.equal(stripInlineMarkdown("> **Giá trị:** `-18°C` xem [tài liệu](https://example.org)"), "Giá trị: -18°C xem tài liệu");

  // End-to-end initProject verifies no Markdown leaks into brief.json, canonical-data.json, or scene HTML
  const tmp = mkTmp("cif-rc5-blk1-");
  try {
    initProject(tmp, { from: posPath, profile: "FAST", duration: "6 phút" });
    const canon = JSON.parse(fs.readFileSync(path.join(tmp, "canonical-data.json"), "utf8"));
    assert.equal(canon.tokens.primary_metric, "-0,5°C");
    const scn1 = fs.readFileSync(path.join(tmp, "scenes", "scn-01-opening.html"), "utf8");
    const scn2 = fs.readFileSync(path.join(tmp, "scenes", "scn-02-evidence.html"), "utf8");
    assert.equal(scn1.includes("**"), false);
    assert.equal(scn2.includes("**"), false);
    assert.ok(scn2.includes("-0,5°C"));
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test("RC5 Blocker 2: Multi-cue browser_qa.py & visual_forensics.py inspect intermediate semantic beats and catch Beat 1 defects", () => {
  const tmp = mkTmp("cif-rc5-blk2-");
  try {
    initProject(tmp, { slug: "multi-cue-check", profile: "INTERACTIVE", duration: "6 phút" });
    const { manifest, manifestPath } = loadManifest(tmp);
    manifest.scenes = [
      {
        scene_id: "scn-01-multicue",
        file: "scenes/scn-01-multicue.html",
        chapter: "01 · Multi-Cue Test",
        title: "Kiểm tra nhịp trung gian",
        narrative_role: "Evidence",
        duration_sec: 120,
        main_message: "Phát hiện lỗi ẩn ở nhịp trung gian",
        modality: "Interactive",
        pattern: "multi_cue_stage",
        transition: "cut",
        locked: false,
        speaker_notes: "Kiểm thử tự động 3 nhịp liên tiếp trên một sân khấu."
      }
    ];
    saveManifest(manifestPath, manifest);

    // 1. Clean 3-cue scene with Beat-1-only interactive toggle
    const cleanScene = `<section class="cif-scene is-bleed" data-scene-id="scn-01-multicue" data-bg-scrim="light" data-intentional-stillness="true" style="background:#F7F5F0;color:#14191F;padding:72px 84px;display:flex;flex-direction:column;justify-content:space-between;">
  <div id="beat-0" style="display:block;">
    <h1 style="font-family:var(--cif-font-display);font-size:62px;line-height:1.24;margin:0;color:#14191F;" data-cif-role="opening-headline">Nhịp mở đầu sạch hoàn toàn</h1>
    <p style="font-size:28px;line-height:1.48;color:#3B4652;margin-top:24px;" data-cif-role="body">Khung mở màn đạt chuẩn tương phản và độ thoáng.</p>
  </div>
  <div id="beat-1" style="display:none;">
    <h2 style="font-family:var(--cif-font-display);font-size:48px;line-height:1.24;margin:0;color:#14191F;" data-cif-role="standard-headline">Nhịp trung gian kiểm chứng điều khiển</h2>
    <p id="b1-status" style="font-size:28px;line-height:1.48;color:#14191F;margin-top:20px;" data-cif-role="body">Chế độ mặc định A trên nhịp trung gian</p>
    <div style="display:flex;gap:16px;margin-top:24px;">
      <button type="button" data-mode="a" class="is-active" style="padding:12px 20px;font-size:22px;background:#0F5C58;color:#FFFFFF;border:1px solid #0F5C58;">Phương án A</button>
      <button type="button" data-mode="b" style="padding:12px 20px;font-size:22px;background:#FFFFFF;color:#14191F;border:1px solid #14191F;">Phương án B</button>
    </div>
  </div>
  <div id="beat-2" style="display:none;">
    <h2 style="font-family:var(--cif-font-display);font-size:48px;line-height:1.24;margin:0;color:#14191F;" data-cif-role="standard-headline">Nhịp kết thúc ổn định</h2>
    <p style="font-size:28px;line-height:1.48;color:#3B4652;margin-top:24px;" data-cif-role="body">Sân khấu dừng tĩnh sạch sẽ chờ diễn giả.</p>
  </div>
  <div style="height:280px;"></div>
  <script>
  (function () {
    const root = document.querySelector('[data-scene-id="scn-01-multicue"]');
    const panels = [root.querySelector('#beat-0'), root.querySelector('#beat-1'), root.querySelector('#beat-2')];
    const st = root.querySelector('#b1-status');
    const btns = Array.from(root.querySelectorAll('button[data-mode]'));
    btns.forEach((b) => b.addEventListener('click', () => {
      btns.forEach((x) => x.classList.toggle('is-active', x === b));
      st.textContent = b.getAttribute('data-mode') === 'b' ? 'Chế độ đối chứng B đã kích hoạt' : 'Chế độ mặc định A trên nhịp trung gian';
    }));
    const spec = {
      cues: [
        { cueId: 'cue-0-open', title: 'Nhịp 0', mandatoryMs: 0, settleMode: 'still' },
        { cueId: 'cue-1-mid', title: 'Nhịp 1 trung gian', mandatoryMs: 0, settleMode: 'still' },
        { cueId: 'cue-2-close', title: 'Nhịp 2 kết', mandatoryMs: 0, settleMode: 'still' }
      ],
      enterCue(ctx) {
        const idx = Math.max(0, Math.min(2, Number(ctx && ctx.cueIndex) || 0));
        panels.forEach((p, i) => { p.style.display = i === idx ? 'block' : 'none'; });
      },
      finishReveal(ctx) { this.enterCue(ctx); },
      replayCue(ctx) { this.enterCue(ctx); }
    };
    if (window.CIFDeck && window.CIFDeck.registerScene) window.CIFDeck.registerScene('scn-01-multicue', spec);
    else (window.__CIF_PREBOOT__ = window.__CIF_PREBOOT__ || []).push(['scn-01-multicue', spec]);
  })();
  </script>
</section>`;
    fs.writeFileSync(path.join(tmp, "scenes", "scn-01-multicue.html"), cleanScene, "utf8");
    buildDeck(tmp);

    const qaClean = spawnSync("python", [path.join(REPO_ROOT, "harness", "browser_qa.py"), tmp], { encoding: "utf8" });
    assert.equal(qaClean.status, 0, qaClean.stderr || qaClean.stdout);
    const techClean = JSON.parse(fs.readFileSync(path.join(tmp, "qa", "technical-report.json"), "utf8"));
    assert.equal(techClean.scenes[0].cues_inspected, 3);
    assert.equal(techClean.scenes[0].cue_inspections.length, 3);
    assert.ok(techClean.interactions_summary.tested >= 1, "Beat-1-only interactive button was not tested!");
    assert.equal(techClean.interactions_summary.passed, techClean.interactions_summary.tested);

    const foClean = spawnSync("python", [path.join(REPO_ROOT, "harness", "visual_forensics.py"), tmp, "--fail-on-defects"], { encoding: "utf8" });
    assert.equal(foClean.status, 0, foClean.stderr || foClean.stdout);
    const repFoClean = JSON.parse(fs.readFileSync(path.join(tmp, "qa", "forensics-report.json"), "utf8"));
    assert.equal(repFoClean.summary.total_cues_inspected, 3);
    assert.equal(repFoClean.scenes[0].cues_inspected, 3);
    assert.equal(repFoClean.summary.total_automated_findings, 0);

    // 2. Seed defect ONLY on intermediate Beat 1 (Beat 0 and Beat 2 remain clean!)
    const seededScene = cleanScene.replace(
      '<p id="b1-status" style="font-size:28px;line-height:1.48;color:#14191F;margin-top:20px;" data-cif-role="body">Chế độ mặc định A trên nhịp trung gian</p>',
      '<div style="position:relative;height:120px;margin-top:20px;"><p id="b1-status" style="position:absolute;left:0;top:0;width:480px;font-size:28px;line-height:1.48;color:#E7E4DC;background:#F7F5F0;margin:0;" data-cif-role="body">Chữ mờ thiếu tương phản ở nhịp trung gian</p><div class="cif-callout" style="position:absolute;left:20px;top:6px;width:460px;height:64px;font-size:24px;color:#14191F;">Hộp chú thích đè trực tiếp lên văn bản</div></div>'
    );
    fs.writeFileSync(path.join(tmp, "scenes", "scn-01-multicue.html"), seededScene, "utf8");
    buildDeck(tmp);

    const qaSeeded = spawnSync("python", [path.join(REPO_ROOT, "harness", "browser_qa.py"), tmp], { encoding: "utf8" });
    assert.notEqual(qaSeeded.status, 0, "browser_qa.py must FAIL on Beat-1 contrast defect!");
    const techSeeded = JSON.parse(fs.readFileSync(path.join(tmp, "qa", "technical-report.json"), "utf8"));
    assert.ok(
      techSeeded.scenes[0].contrast_failures.some((cf) => cf.cue_index === 1),
      `Expected contrast failure tagged cue_index=1, got ${JSON.stringify(techSeeded.scenes[0].contrast_failures)}`
    );

    const foSeeded = spawnSync("python", [path.join(REPO_ROOT, "harness", "visual_forensics.py"), tmp, "--fail-on-defects"], { encoding: "utf8" });
    assert.notEqual(foSeeded.status, 0, "visual_forensics.py must FAIL on Beat-1 overlap defect!");
    const repFoSeeded = JSON.parse(fs.readFileSync(path.join(tmp, "qa", "forensics-report.json"), "utf8"));
    assert.ok(
      repFoSeeded.automated_findings.some((f) => f.defect_family === "SPATIAL_COMPOSITION_OVERLAPS" && f.cue_index === 1),
      `Expected SPATIAL_COMPOSITION_OVERLAPS tagged cue_index=1, got ${JSON.stringify(repFoSeeded.automated_findings)}`
    );
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test("RC5 Blocker 3: cif init --profile INTERACTIVE/STANDARD/FLAGSHIP scaffolds RC14 creative-search & refine-log materializes first-pass", () => {
  const posPath = path.join(REPO_ROOT, "tests", "fixtures", "rc15-source-extraction", "positive-cold-chain.md");
  for (const prof of ["INTERACTIVE", "STANDARD", "FLAGSHIP"]) {
    const tmp = mkTmp(`cif-rc5-blk3-${prof.toLowerCase()}-`);
    try {
      initProject(tmp, { from: posPath, profile: prof, duration: "10 phút" });
      const { manifest } = loadManifest(tmp);
      assert.equal(manifest.quality_contract, "rc14");
      assert.equal(manifest.profile, prof);

      const cs = JSON.parse(fs.readFileSync(path.join(tmp, "creative-search.json"), "utf8"));
      assert.equal(cs.schema_version, "cif-creative-search/rc14");
      assert.ok(cs.decision_point && cs.decision_point.target_scene_id === "scn-02-evidence");
      assert.ok(Array.isArray(cs.concept_options) && cs.concept_options.length >= 2);
      assert.equal(cs.direction_decision.owner_direction_approved, false);

      const repA = evaluateCreativeGates(tmp, manifest, "A");
      const repB = evaluateCreativeGates(tmp, manifest, "B");
      const repC = evaluateCreativeGates(tmp, manifest, "C");
      assert.equal(repA.all_gates_passed, true, `${prof} Gate A failed: ${JSON.stringify(repA.gates)}`);
      assert.equal(repB.all_gates_passed, true, `${prof} Gate B failed: ${JSON.stringify(repB.gates)}`);
      assert.equal(repC.all_gates_passed, true, `${prof} Gate C failed: ${JSON.stringify(repC.gates)}`);

      if (prof === "INTERACTIVE") {
        const snap = captureRefinementSnapshot(tmp, "first-pass");
        assert.equal(snap.first_pass_archived, true);
        assert.ok(fs.existsSync(path.join(tmp, "first-pass", "first-pass-offline.html")));
      }
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  }
});

test("RC5 Blocker 4: Executable CIFInteract.createStateController snippet in INTERACTION_AND_SPATIAL_CONTRACTS.md runs cleanly", () => {
  const docPath = path.join(REPO_ROOT, "design-knowledge", "interaction-spatial", "INTERACTION_AND_SPATIAL_CONTRACTS.md");
  const md = fs.readFileSync(docPath, "utf8");
  const m = md.match(/<!--\s*cif-executable-example:\s*createStateController\s*-->\s*```js\s*([\s\S]*?)```/);
  assert.ok(m && m[1], "Missing marked executable createStateController JS example in INTERACTION_AND_SPATIAL_CONTRACTS.md");

  const interactSrc = fs.readFileSync(path.join(REPO_ROOT, "runtime", "cif-interact.js"), "utf8");
  const registered = new Map();
  const sandbox = {
    window: {},
    performance: { now: () => 100 },
    Math, Date, Number, Object, Array, Set, Map, JSON, String, Boolean, URLSearchParams, console,
    CIFDeck: {
      registerScene(id, spec) { registered.set(id, spec); }
    }
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  vm.runInNewContext(interactSrc, sandbox, { filename: "cif-interact.js" });
  const { ctrl, interactionAdapter } = vm.runInNewContext(m[1], sandbox, { filename: "createStateController-example.js" });

  assert.ok(registered.has("scn-02-interactive"), "Example did not register scene adapter with CIFDeck");
  assert.equal(interactionAdapter.isDirty(), false);

  // Guarded precondition rejects out-of-range loadPct
  const bad = interactionAdapter.dispatch("SET_REGIME", { regime: "STRESS_TEST", loadPct: 140 });
  assert.equal(bad.accepted, false);
  assert.equal(bad.feedback.reasonCode, "OUT_OF_RANGE");
  assert.equal(interactionAdapter.isDirty(), false);

  // Valid transition updates state & marks dirty
  const ok = interactionAdapter.dispatch("SET_REGIME", { regime: "STRESS_TEST", loadPct: 90 });
  assert.equal(ok.accepted, true);
  assert.equal(ok.nextState, "STRESS_TEST");
  assert.equal(ok.params.loadPct, 90);
  assert.equal(interactionAdapter.isDirty(), true);

  // Snapshot -> reset -> restore round-trip
  const snap = interactionAdapter.getState();
  interactionAdapter.reset();
  assert.equal(ctrl.snapshot().state, "BASELINE");
  assert.equal(interactionAdapter.isDirty(), false);
  assert.equal(interactionAdapter.restore(snap), true);
  assert.equal(ctrl.snapshot().state, "STRESS_TEST");
  assert.equal(ctrl.snapshot().params.loadPct, 90);
});

test("RC5 Section 03: Anti-overfitting framing keeps RC4 aesthetic choices contextual across skills & design-knowledge", () => {
  const skillMain = fs.readFileSync(path.join(REPO_ROOT, "skills", "cif-slides", "SKILL.md"), "utf8");
  const skillDir = fs.readFileSync(path.join(REPO_ROOT, "skills", "cif-slides-director", "SKILL.md"), "utf8");
  const typoDoc = fs.readFileSync(path.join(REPO_ROOT, "design-knowledge", "typography-vi", "vietnamese-typography-rules.md"), "utf8");
  const artDoc = fs.readFileSync(path.join(REPO_ROOT, "design-knowledge", "reference-intelligence", "ART_DIRECTION_ENGINE.md"), "utf8");
  const stageDoc = fs.readFileSync(path.join(REPO_ROOT, "design-knowledge", "creative-cinematic", "STAGE_CHOREOGRAPHY_AND_CUE_CRAFT.md"), "utf8");

  assert.match(skillMain, /contextual/i);
  assert.match(skillDir, /contextual patterns/i);
  assert.match(typoDoc, /Contextual Choice/i);
  assert.match(artDoc, /Anti-Overfitting Rule/i);
  assert.match(stageDoc, /Contextual Scope/i);
});

test("RC5 Monorepo Freeze Integrity: v0.2.0-rc.4 tag, RC4 flagship HTML, and 90.97s WebM evidence remain untouched", { skip: !HAS_RESEARCH_ARCHIVE }, () => {
  const rc4Sha = execFileSync("git", ["rev-parse", "v0.2.0-rc.4^{commit}"], { cwd: REPO_ROOT, encoding: "utf8" }).trim();
  assert.equal(rc4Sha, "9da621fb31315f28a8bd9d1c1be6d0ebf7298868");

  const rc3Sha = execFileSync("git", ["rev-parse", "checkpoint/pre-final-mastering-rc3^{commit}"], { cwd: REPO_ROOT, encoding: "utf8" }).trim();
  assert.equal(rc3Sha, "43a8c10030b7a3f18463efcfd20b4a28e07fc93f");

  const videoPath = path.join(REPO_ROOT, "research", "final-masterpiece-closure", "evidence", "01-CIF-FINAL-MASTERPIECE-FULL-EXPERIENCE.webm");
  assert.ok(fs.existsSync(videoPath));
  assert.equal(sha256File(videoPath), "45fb335216aff06c178ad7e1b600c8fceb66940bc793b1bd0fab98a2f7136f3f");
});
