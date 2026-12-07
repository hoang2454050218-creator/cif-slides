# Installation Guide — CIF Slides (`v0.2.0-rc.5`)

## 1. Prerequisites
- **Required (Core Authoring, Build, Studio, Offline HTML, Unit Tests):**
  - **Node.js `>= 20.0.0`** (includes `npm`).
  - Any modern Chromium/WebKit/Firefox browser for viewing presentations.
- **Required Only for Automated Headless Browser QA & Forensics (`cif qa`, `cif forensics`):**
  - **Python 3.11+** with `playwright`, `pillow`, and `numpy`, plus Playwright Chromium (`python -m playwright install chromium`) or system Google Chrome / Microsoft Edge.
- **Optional (Video Capture Only):**
  - `ffmpeg` / `ffprobe` on `PATH` when recording `1920×1080` review videos.
- **NOT Required for Normal Decks:**
  - **Blender, Unreal Engine 5, CUDA SDK, and C++ toolchains are NOT required** to install, run, build, or test CIF Slides (`FAST`, `STANDARD`, `INTERACTIVE`, or `FLAGSHIP` Web decks).

## 2. Installing from Git (Private Repository)
```bash
git clone <approved-private-repo-url> cif-slides
cd cif-slides
npm ci
node tools/cif.mjs registry --maturity STABLE_CORE
```

## 3. Installing from the Portable Release Archive (`cif-slides-v0.2.0-rc.5-portable.zip`)
```bash
# Verify SHA-256 checksum against releases/SHA256SUMS.txt first
unzip cif-slides-v0.2.0-rc.5-portable.zip -d cif-slides
cd cif-slides/cif-slides-v0.2.0-rc.5
npm ci
npm test
```

## 4. Optional Python Playwright Setup (for `cif qa` & `cif forensics`)
```bash
python -m pip install playwright pillow numpy
python -m playwright install chromium
```

## 5. Verifying Your Installation
```bash
node tools/cif.mjs registry --json > /dev/null
node tools/cif.mjs qa examples/vertical-slice-workshop
```
Expected result: `hard_gates_passed=true | technical_score=50/50`.
