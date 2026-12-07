#!/usr/bin/env node
/**
 * CIF Slides — Portable Release Package Verifier (v0.2.0-rc.5)
 *
 * Verifies checksum parity, required canonical framework files,
 * ZERO secret/PII/private-customer/Owner-profile leaks, and size discipline.
 */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, "..");

const FORBIDDEN_PATH_PATTERNS = [
  /^research\//i,
  /^projects\//i,
  /^exemplars\//i,
  /^design-knowledge\/owner-profile\//i,
  /^node_modules\//i,
  /^\.cif-local\//i,
  /(nexquote|vylt|maersk)/i,
  /\.(webm|mp4|blend|blend1|pem|key)$/i,
  /(^|\/)\.env($|\.)/i
];

const SECRET_CONTENT_PATTERNS = [
  /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/,
  /AKIA[0-9A-Z]{16}/,
  /ghp_[0-9A-Za-z]{36}/,
  /sk-[A-Za-z0-9]{32,}/
];

const REQUIRED_PATHS = [
  "AGENTS.md",
  "package.json",
  "package-lock.json",
  "LICENSE",
  "README.md",
  "README.vi.md",
  "QUICKSTART_VI.md",
  "BAT_DAU_O_DAY.md",
  "CHANGELOG.md",
  "CONTRIBUTING.md",
  "SECURITY.md",
  "CAPABILITY_REGISTRY.md",
  "RELEASE_MANIFEST.json",
  "docs/ARCHITECTURE.md",
  "docs/INSTALLATION.md",
  "docs/MIGRATION.md",
  "docs/TROUBLESHOOTING.md",
  "runtime/cif-runtime.js",
  "runtime/cif-runtime.css",
  "runtime/cif-interact.js",
  "tools/cif.mjs",
  "intelligence/capability-registry.json",
  "skills/cif-slides/SKILL.md",
  ".agents/skills/cif-slides/SKILL.md",
  "tests/cif-portable-core.test.mjs",
  "tests/cif-interactive-intelligence.test.mjs",
  "tests/cif-visual-forensics.test.mjs",
  "tests/cif-v0-2-0-rc5-release.test.mjs",
  "third_party/NOTICES.md",
  ".github/workflows/cif-ci.yml"
];

function main() {
  const relDir = path.join(REPO_ROOT, "releases");
  const manifestPath = path.join(relDir, "RELEASE_PACKAGE_MANIFEST.json");
  if (!fs.existsSync(manifestPath)) {
    console.error("FAIL: Missing releases/RELEASE_PACKAGE_MANIFEST.json (run npm run pack:release first).");
    process.exit(1);
  }

  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  const violations = [];

  const zipPath = path.join(relDir, manifest.archive.file);
  if (!fs.existsSync(zipPath)) {
    violations.push(`Missing archive file: ${manifest.archive.file}`);
  } else {
    const actualZipSha = crypto.createHash("sha256").update(fs.readFileSync(zipPath)).digest("hex");
    if (actualZipSha !== manifest.archive.sha256) {
      violations.push(`ZIP SHA-256 mismatch: expected ${manifest.archive.sha256}, got ${actualZipSha}`);
    }
    if (manifest.archive.mb > 35) {
      violations.push(`Portable archive exceeds 35 MB lean budget: ${manifest.archive.mb} MB`);
    }
  }

  const included = new Set(manifest.files.map((f) => f.posix_path));
  for (const req of REQUIRED_PATHS) {
    if (!included.has(req)) violations.push(`Missing required framework file in release package: ${req}`);
  }

  for (const f of manifest.files) {
    for (const rx of FORBIDDEN_PATH_PATTERNS) {
      if (rx.test(f.posix_path)) {
        violations.push(`Forbidden path leaked into release package: ${f.posix_path}`);
      }
    }
    // Check text files for accidental secret exposure
    if (/\.(js|mjs|json|md|yml|yaml|html|css|py|txt)$/i.test(f.posix_path) && f.bytes < 500_000) {
      const abs = path.join(REPO_ROOT, ...f.posix_path.split("/"));
      if (fs.existsSync(abs)) {
        const txt = fs.readFileSync(abs, "utf8");
        for (const srx of SECRET_CONTENT_PATTERNS) {
          if (srx.test(txt)) {
            violations.push(`Secret pattern detected in packaged file: ${f.posix_path}`);
          }
        }
      }
    }
  }

  const pkgJson = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, "package.json"), "utf8"));
  if (pkgJson.private !== true) violations.push("package.json must remain private: true until Owner release approval.");
  if (pkgJson.license !== "UNLICENSED") violations.push("package.json license must remain UNLICENSED until Owner selects a licence.");

  const summary = {
    verified: violations.length === 0,
    version: manifest.version,
    archive: manifest.archive.file,
    archive_mb: manifest.archive.mb,
    file_count: manifest.files.length,
    violations
  };
  console.log(JSON.stringify(summary, null, 2));
  if (!summary.verified) process.exit(1);
}

main();
