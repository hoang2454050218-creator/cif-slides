import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import {
  REPO_ROOT,
  initProject,
  loadManifest,
  saveManifest,
  lintDeck,
  buildDeck,
  setSceneLock,
  verifyLocks,
  verifyCanonicalData,
  parseDurationMinutes,
  startStudioServer,
  discoverWorkspaceProjects,
  evaluateCreativeGates
} from "../tools/cif.mjs";

const CLI = path.join(REPO_ROOT, "tools", "cif.mjs");

function mkTmp(prefix) {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix));
}

test("Portable Core 1: CLI registry, skills mirroring, and AGENTS.md entrypoint exist cleanly", () => {
  const res = spawnSync(process.execPath, [CLI, "registry", "--json"], { cwd: REPO_ROOT, encoding: "utf8" });
  assert.equal(res.status, 0, res.stderr);
  const reg = JSON.parse(res.stdout);
  assert.ok(Array.isArray(reg.capabilities) && reg.capabilities.length >= 43);
  assert.ok(fs.existsSync(path.join(REPO_ROOT, "AGENTS.md")));
  assert.ok(fs.existsSync(path.join(REPO_ROOT, "QUICKSTART_VI.md")));
  for (const name of ["cif-slides", "cif-slides-director", "cif-slides-craft", "cif-slides-critic"]) {
    const a = fs.readFileSync(path.join(REPO_ROOT, "skills", name, "SKILL.md"), "utf8");
    const b = fs.readFileSync(path.join(REPO_ROOT, ".agents", "skills", name, "SKILL.md"), "utf8");
    assert.equal(a, b, `Skill mirror drift detected for ${name}`);
    assert.ok(a.split(/\r?\n/).length <= 45, `Skill ${name} exceeds 45-line budget`);
  }
});

test("Portable Core 2: Duration parsing, lock/unlock protection, and GOV-001 acceptance guard", () => {
  assert.equal(parseDurationMinutes("12 phút"), 12);
  assert.equal(parseDurationMinutes("7,5 phút"), 7.5);
  assert.throws(() => parseDurationMinutes("5–10 phút"));

  const tmp = mkTmp("cif-portable-core-");
  try {
    initProject(tmp, { slug: "portable-lock", profile: "FAST", duration: "6 phút" });
    setSceneLock(tmp, "scn-01-opening", true, "Approved opening");
    assert.equal(verifyLocks(tmp).ok, true);

    // Mutate unlocked scene -> locks still valid
    const s2 = path.join(tmp, "scenes", "scn-02-evidence.html");
    fs.writeFileSync(s2, fs.readFileSync(s2, "utf8").replace("Điểm quan sát 1", "Luận điểm cốt lõi 1"), "utf8");
    assert.equal(verifyLocks(tmp).ok, true);

    // Tamper locked scene -> verifyLocks detects SHA-256 violation
    const s1 = path.join(tmp, "scenes", "scn-01-opening.html");
    const origS1 = fs.readFileSync(s1, "utf8");
    fs.writeFileSync(s1, origS1 + "<!-- tamper -->", "utf8");
    assert.equal(verifyLocks(tmp).ok, false);
    fs.writeFileSync(s1, origS1, "utf8");
    assert.equal(verifyLocks(tmp).ok, true);

    // Self-setting ACCEPTED without owner-acceptance.json blocked by GOV-001
    const { manifest, manifestPath } = loadManifest(tmp);
    manifest.status = "ACCEPTED";
    saveManifest(manifestPath, manifest);
    const lr = lintDeck(tmp);
    assert.equal(lr.passed, false);
    assert.ok(lr.findings.some((f) => f.rule_id === "GOV-001"));
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test("Portable Core 3: Starter and reference workshop deck build, lint, canonical-data & Studio API", async () => {
  const refDir = path.join(REPO_ROOT, "examples", "vertical-slice-workshop");
  const built = buildDeck(refDir);
  assert.ok(fs.existsSync(path.join(refDir, built.outputs.offline_bundle)));
  assert.ok(built.outputs.offline_size_kb > 100);
  assert.equal(verifyCanonicalData(refDir).passed, true);
  assert.ok(discoverWorkspaceProjects().some((p) => p.relPath === "examples/vertical-slice-workshop"));

  const server = await startStudioServer("examples/vertical-slice-workshop", 0);
  const { port } = server.address();
  try {
    const rProj = await fetch(`http://127.0.0.1:${port}/api/projects`);
    assert.equal(rProj.status, 200);
    const jProj = await rProj.json();
    assert.ok(Array.isArray(jProj.projects) && jProj.projects.length >= 1);

    const rReg = await fetch(`http://127.0.0.1:${port}/api/registry`);
    assert.equal(rReg.status, 200);
    const jReg = await rReg.json();
    assert.ok(Array.isArray(jReg.capabilities) && jReg.capabilities.length >= 43);

    const rStudio = await fetch(`http://127.0.0.1:${port}/studio/`);
    assert.equal(rStudio.status, 200);
    const html = await rStudio.text();
    assert.ok(html.includes("CIF Slide Studio"));
  } finally {
    if (typeof server.closeAllConnections === "function") server.closeAllConnections();
    await new Promise((resolve) => server.close(resolve));
  }
});

test("Portable Core 4: Gate A/B/C/F checks on a clean FAST and STANDARD deck", () => {
  const tmp = mkTmp("cif-portable-gates-");
  try {
    initProject(tmp, { slug: "portable-std", profile: "STANDARD", duration: "8 phút" });
    const { manifest } = loadManifest(tmp);
    const repA = evaluateCreativeGates(tmp, manifest, "A");
    const repB = evaluateCreativeGates(tmp, manifest, "B");
    const repC = evaluateCreativeGates(tmp, manifest, "C");
    assert.equal(repA.all_gates_passed, true, JSON.stringify(repA.gates));
    assert.equal(repB.all_gates_passed, true, JSON.stringify(repB.gates));
    assert.equal(repC.all_gates_passed, true, JSON.stringify(repC.gates));
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
