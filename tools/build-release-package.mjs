#!/usr/bin/env node
/**
 * CIF Slides — Deterministic Clean Portable Release Packager (v0.2.0-rc.5)
 *
 * Packages ONLY canonical framework Tiers 1-8 + portable regression tests into a
 * clean, reproducible portable ZIP archive (releases/cif-slides-v0.2.0-rc.5-portable.zip)
 * with SHA-256 checksums and source-research Git lineage.
 *
 * STRICTLY EXCLUDES:
 *   - research/, projects/, exemplars/, design-knowledge/owner-profile/
 *   - Customer/commercial assets (*nexquote*, *vylt*, Maersk worlds)
 *   - Large binary recordings (*.webm, *.mp4), Blender/UE5 caches, node_modules, secrets
 */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, "..");

const pkg = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, "package.json"), "utf8"));
const VERSION = pkg.version || "0.2.0-rc.5";

const INCLUDE_ROOTS = [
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
  "CIF_LEARNING_JOURNEY_AND_CAPABILITY_GUIDE.md",
  "MIGRATION_RC12_TO_V0_2.md",
  ".gitignore",
  ".npmignore",
  ".gitattributes",
  ".github/workflows/cif-ci.yml",
  "docs",
  "runtime",
  "tools",
  "harness",
  "intelligence",
  "schemas",
  "skills",
  ".agents/skills",
  "studio",
  "starter",
  "patterns",
  "adapters",
  "workshop",
  "third_party",
  "design-knowledge",
  "examples/vertical-slice-workshop",
  "tests/cif-portable-core.test.mjs",
  "tests/cif-interactive-intelligence.test.mjs",
  "tests/cif-visual-forensics.test.mjs",
  "tests/cif-v0-2-0-rc5-release.test.mjs",
  "tests/fixtures"
];

const EXCLUDE_PATTERNS = [
  /^research\//i,
  /^projects\//i,
  /^exemplars\//i,
  /^node_modules\//i,
  /^\.cif-local\//i,
  /^design-knowledge\/owner-profile\//i,
  /\/__pycache__\//i,
  /\.pyc$/i,
  /\.(webm|mp4|mov|mkv|blend|blend1|blend2|exr)$/i,
  /(nexquote|vylt|maersk)/i,
  /(^|\/)\.env($|\.)/i,
  /\.(pem|key)$/i,
  /credentials.*\.json$/i,
  /\/qa\/screenshots\//i,
  /\/qa\/forensics\//i,
  /\/qa\/contact-sheet\.png$/i
];

function isExcluded(relPosix) {
  return EXCLUDE_PATTERNS.some((rx) => rx.test(relPosix));
}

function walkCollect(rootRel, out) {
  const abs = path.join(REPO_ROOT, ...rootRel.split("/"));
  if (!fs.existsSync(abs)) return;
  const st = fs.statSync(abs);
  if (st.isFile()) {
    if (!isExcluded(rootRel)) out.push(rootRel);
    return;
  }
  const entries = fs.readdirSync(abs, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name));
  for (const e of entries) {
    const childRel = `${rootRel}/${e.name}`;
    if (isExcluded(childRel)) continue;
    if (e.isDirectory()) walkCollect(childRel, out);
    else if (e.isFile()) out.push(childRel);
  }
}

// Standard CRC32 table for RFC-1951 ZIP creation
const CRC_TABLE = new Uint32Array(256);
for (let i = 0; i < 256; i++) {
  let c = i;
  for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
  CRC_TABLE[i] = c >>> 0;
}
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function writeDeterministicZip(outZipPath, files) {
  const chunks = [];
  const central = [];
  let offset = 0;
  // Fixed DOS timestamp: 2026-12-07 00:00:00 for deterministic reproducible builds
  const dosTime = 0;
  const dosDate = ((2026 - 1980) << 9) | (12 << 5) | 7;

  for (const { rel, buf } of files) {
    const nameBuf = Buffer.from(rel, "utf8");
    const crc = crc32(buf);
    const comp = zlib.deflateRawSync(buf, { level: 6 });

    const lfh = Buffer.alloc(30);
    lfh.writeUInt32LE(0x04034b50, 0);
    lfh.writeUInt16LE(20, 4);
    lfh.writeUInt16LE(0x0800, 6); // UTF-8 filename flag
    lfh.writeUInt16LE(8, 8); // Deflate
    lfh.writeUInt16LE(dosTime, 10);
    lfh.writeUInt16LE(dosDate, 12);
    lfh.writeUInt32LE(crc, 14);
    lfh.writeUInt32LE(comp.length, 18);
    lfh.writeUInt32LE(buf.length, 22);
    lfh.writeUInt16LE(nameBuf.length, 26);
    lfh.writeUInt16LE(0, 28);

    chunks.push(lfh, nameBuf, comp);

    const cdh = Buffer.alloc(46);
    cdh.writeUInt32LE(0x02014b50, 0);
    cdh.writeUInt16LE(20, 4);
    cdh.writeUInt16LE(20, 6);
    cdh.writeUInt16LE(0x0800, 8);
    cdh.writeUInt16LE(8, 10);
    cdh.writeUInt16LE(dosTime, 12);
    cdh.writeUInt16LE(dosDate, 14);
    cdh.writeUInt32LE(crc, 16);
    cdh.writeUInt32LE(comp.length, 20);
    cdh.writeUInt32LE(buf.length, 24);
    cdh.writeUInt16LE(nameBuf.length, 28);
    cdh.writeUInt16LE(0, 30);
    cdh.writeUInt16LE(0, 32);
    cdh.writeUInt16LE(0, 34);
    cdh.writeUInt16LE(0, 36);
    cdh.writeUInt32LE(0, 38);
    cdh.writeUInt32LE(offset, 42);

    central.push(cdh, nameBuf);
    offset += lfh.length + nameBuf.length + comp.length;
  }

  const centralBuf = Buffer.concat(central);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(files.length, 8);
  eocd.writeUInt16LE(files.length, 10);
  eocd.writeUInt32LE(centralBuf.length, 12);
  eocd.writeUInt32LE(offset, 16);
  eocd.writeUInt16LE(0, 20);

  fs.writeFileSync(outZipPath, Buffer.concat([...chunks, centralBuf, eocd]));
}

function gitHeadInfo() {
  try {
    const sha = execFileSync("git", ["rev-parse", "HEAD"], { cwd: REPO_ROOT, encoding: "utf8" }).trim();
    const branch = execFileSync("git", ["branch", "--show-current"], { cwd: REPO_ROOT, encoding: "utf8" }).trim();
    return { sha, branch };
  } catch {
    return { sha: "UNKNOWN_NO_GIT", branch: "UNKNOWN" };
  }
}

function main() {
  const args = process.argv.slice(2);
  const outIdx = args.indexOf("--out-dir");
  const outDir = path.resolve(REPO_ROOT, outIdx >= 0 && args[outIdx + 1] ? args[outIdx + 1] : "releases");
  fs.mkdirSync(outDir, { recursive: true });

  const relSet = new Set();
  for (const r of INCLUDE_ROOTS) {
    const found = [];
    walkCollect(r, found);
    for (const f of found) relSet.add(f);
  }
  const sortedRels = [...relSet].sort();

  const fileRecords = [];
  const zipEntries = [];
  let totalUncompressed = 0;

  for (const rel of sortedRels) {
    const abs = path.join(REPO_ROOT, ...rel.split("/"));
    const buf = fs.readFileSync(abs);
    totalUncompressed += buf.length;
    const sha256 = crypto.createHash("sha256").update(buf).digest("hex");
    fileRecords.push({ posix_path: rel, bytes: buf.length, sha256 });
    zipEntries.push({ rel: `cif-slides-v${VERSION}/${rel}`, buf });
  }

  const zipName = `cif-slides-v${VERSION}-portable.zip`;
  const zipPath = path.join(outDir, zipName);
  writeDeterministicZip(zipPath, zipEntries);
  const zipBytes = fs.statSync(zipPath).size;
  const zipSha256 = crypto.createHash("sha256").update(fs.readFileSync(zipPath)).digest("hex");

  const gitInfo = gitHeadInfo();
  const manifest = {
    schema_version: "cif-release-package/v0.2",
    framework_name: "cif-slides",
    version: VERSION,
    licence_status: "UNLICENSED_PENDING_OWNER_DECISION",
    source_lineage: {
      branch: gitInfo.branch,
      commit_sha: gitInfo.sha,
      preserved_rollback_tag: "v0.2.0-rc.4"
    },
    archive: {
      file: zipName,
      bytes: zipBytes,
      mb: Number((zipBytes / 1048576).toFixed(2)),
      sha256: zipSha256,
      uncompressed_bytes: totalUncompressed,
      file_count: fileRecords.length
    },
    excluded_private_and_research_guards: [
      "research/**",
      "projects/**",
      "exemplars/**",
      "design-knowledge/owner-profile/**",
      "*nexquote*",
      "*vylt*",
      "*maersk*",
      "*.webm",
      "*.mp4",
      ".env*",
      "*.pem",
      "*.key",
      "node_modules/**"
    ],
    files: fileRecords
  };

  const manifestPath = path.join(outDir, "RELEASE_PACKAGE_MANIFEST.json");
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + "\n", "utf8");

  const sumsLines = [
    `${zipSha256}  ${zipName}`,
    `${crypto.createHash("sha256").update(fs.readFileSync(manifestPath)).digest("hex")}  RELEASE_PACKAGE_MANIFEST.json`
  ];
  fs.writeFileSync(path.join(outDir, "SHA256SUMS.txt"), sumsLines.join("\n") + "\n", "utf8");

  console.log(
    `PACKED ${zipName}: files=${fileRecords.length} | compressed=${manifest.archive.mb} MB | uncompressed=${(totalUncompressed / 1048576).toFixed(2)} MB | sha256=${zipSha256.slice(0, 16)}...`
  );
}

main();
