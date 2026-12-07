# Temporal Design, Beat Lifecycle & Experience Control Intelligence (RC.8)

> **Founding Principle:** *Think in Space, Time, State, Agency, and Story.* Motion is optional; intention is mandatory (`SUP-02`). A Web Presentation must keep the audience stage clean, give the live presenter truthful control over semantic cues, and never hide weak static compositions behind gratuitous motion.

---

## 1. Authoritative Beat Lifecycle & Presenter Control Contract (`cif-runtime.js` v0.8)

Every scene beat (`step = 0..maxStep`) transitions through inspectable states (`CIFDeck.getBeatState()`):

| State | `canAdvance` | Mandatory Reveal | Ambient Loop | GPU / rAF | Presenter Meaning & Next (`→`) Behavior |
| :--- | :---: | :---: | :---: | :---: | :--- |
| **`READY`** | `true` | Initialized (`0ms`) | Idle | Idle | Ready to start / advance |
| **`PLAYING`** | `false` | Active (`< mandatoryMs`) | Optional | Active | Choreography revealing; early `→` snaps cleanly to settled takeaway (`snapComplete()`) under default `advancePolicy="snap"` |
| **`HOLDING`** | **`true`** | **Completed** | Active (non-blocking) | Light loop | **Complete — waiting for speaker**; ambient water/air/flow never blocks progression |
| **`COMPLETED`** | **`true`** | **Completed** | Off | **`0` frames (Sleep)** | **Complete — waiting for speaker**; intentional stillness at `0%` GPU draw |
| **`PAUSED`** | `true` | Frozen (`P`) | Frozen | **`0` frames** | Motion frozen (`P`, strictly decoupled from Reduced Motion `M`) |
| **`EXITING`** | `false` | Async handover | Handover | Active | `onBeforeNextScene` running; `←` cancels cleanly, 2nd `→` fast-cuts |
| **`FAILED`** | `true` | Safe fallback | Off | Stopped | Degraded asset/WebGL state disclosed honestly; never traps navigation |

- **Four Role Surfaces:** **Audience** (default clean stage, `hidden` + `inert` chrome, `0px` pad, zero hover ghosting) · **Presenter** (`?presenter=1` or `H`, compact status pill + remaining beats + split `Pause`/`Reduced-Motion`, plus synced Dual-Window Console `?role=presenter-console` / `W` via `BroadcastChannel`) · **Director Review** (`?mode=review` or `V`, scene/beat jump, entry/settled inspect, copyable `#scene=<id>&step=<k>&phase=settled`, and timeline scrubbing **only when `seekCapability: true`**) · **Auto-Play** (`?autoplay=1` opt-in only; live presenter modes NEVER auto-advance across beats or scenes).

---

## 2. Intentional Stillness, Zero-Motion Gate & Element Motion Intent (`SUP-02`)

> **Supersession Law:** Any instruction requiring "living motion on every element/scene" is **superseded**. Emotional intensity does NOT equal motion intensity (`EL-016, EL-017`).

1. **Zero-Motion Static Master Gate:** Design and inspect every key beat with motion off first. If a frame lacks focal gravity, optical mass, or active whitespace while still, fix composition before adding animation.
2. **Four Element Motion Intents (`motion_intent_register` in `experience.blueprint.json`):**
   - `STILL_ABSOLUTE`: Archival portraits, historical evidence, settled typography, solemn numeric monuments (`0` drift/zoom).
   - `REVEAL_THEN_STILL`: Diagrams, callouts, editorial spreads — reveal cleanly, then sleep at `COMPLETED` (`0` rAF frames).
   - `AMBIENT_SUBTLE`: Non-competing environmental context (flow pulses, subtle atmosphere) — settles beat to `HOLDING` (`canAdvance: true`).
   - `HERO_CHOREOGRAPHY`: Purposeful state/spatial transfer — settles cleanly into `HOLDING` or `COMPLETED`.
3. **Locked Reference Frame Rule (`[data-cif-lock-hold]` / `TMP-LOCK-001`):** When motion communicates relative flow across a map, globe, chart, or anatomy base, lock the reference frame (`data-cif-lock-hold`) during holds and animate only the information delta (`EL-019`).
4. **Deck-Level Contrast & Vietnamese Safety:** Decks `>= 5` scenes keep `>= 1` `static_intentional` scene, mix `>= 3` header grammars (`CMP-REP-001 <= 60%`), and never split Vietnamese words into per-character `<span>` wrappers (`--cif-lh-display >= 1.18`).

---

## 3. Ten Contextual Decision Cards & Feedback Diagnostic Dictionary (`EL-001..036`)

| Card | Trigger | Contextual Rule (Guide Judgment — Never Rigid Style Cloning) |
| :--- | :--- | :--- |
| `K-NARRATIVE-FIT` | New brief / topic | Lock *why this story for this audience*, exclusions, and Substitution Test (`EL-001..003`). |
| `K-SPOILER-FENCE` | Sequential story | Assign one job per scene + `do_not_reveal_yet` / `scene_forbidden_patterns` (`DAT-SRC-002`, `EL-005`). |
| `K-COMPOSITION-FIRST` | Photo swap / card reflex | Reject 3-photo slideshows & 2-card+footer boxes; use asymmetric spreads, cutaways, or plinths (`ex-08..16`). |
| `K-MEDIA-CHOICE` | 3D / CGI / diagram ask | Vector/GIS for mechanisms & routes; licensed photo for evidence; machined 3D ONLY for spatial CAD inspection; Unified Plate + RGB Mask for organic mood (`ASSET_PRODUCTION_INTELLIGENCE.md`). |
| `K-TRANSITION-PAIR` | Scene boundary | Use shared anchor (`data-cif-morph` or cancellable `onBeforeNextScene`) OR crisp intentional cut — never blurry camouflage (`EL-020..022`). |
| `K-DIAGNOSTIC-LOOP` | Subjective user critique | Translate *"chán"* → check thesis/focal mass before effects; *"nhựa"* → check medium/contact/light; *"mờ"* → check `PQC-01` scale & contrast; *"sượng"* → check anchor/pacing; *"tự chạy nhiều"* → check semantic cue boundaries (`EL-034`). If same defect repeats after **2 rounds (`STOP/RETHINK`)**, change mechanism instead of inflating prompts. |

---

## 4. Cross-Scene State Persistence (`window.CIFState`) & Genre Profiles

- Persist user choices (`CIFState.set/get`, `[data-cif-state-text]`) cleanly across scenes without leaking `"CIFState"` or `"CIFDeck"` into visible prose (`HYG-META-001`).
- Adapt motion & interaction to **genre** (`brand/history`, `technical process`, `executive data`, `educational interactive` where quizzes ARE welcome unless excluded by `brief.json`, `product pitch`, `self-running kiosk`), keeping `owner_preferences` strictly project-scoped (`EL-036`).
