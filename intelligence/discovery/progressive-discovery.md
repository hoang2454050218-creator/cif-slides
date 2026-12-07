# Brief Intelligence, Progressive Discovery & Content Intelligence

## 1. Golden Rule of Discovery (`DISC-001` — HARD_RULE)

1. **Read Before Asking**: Inspect all user-supplied notes, Markdown/PDF/text files, tables, and workspace context *before* asking a single discovery question. Never re-ask facts already present in source material.
2. **Propose Defaults**: Every question must include plain-language choices, a concrete AI-recommended option based on the topic, and explicit permission to answer *"Để AI quyết định"* (Delegate to AI).
3. **Adaptive Depth**: Match discovery depth to user sophistication and production profile (`FAST`, `STANDARD`, `FLAGSHIP`). Never dump a 20-question enterprise intake form on a student making a 5-minute class talk.

---

## 2. Progressive Discovery Tiers

### Tier 1: Quick Discovery (Default for Beginners & `FAST` Profile — 4 to 6 Questions Max)

Ask only the missing items among these six core anchors:

| # | Question (Vietnamese Prompt) | Plain Explanation | Built-in Choices & AI Default Strategy |
| :--- | :--- | :--- | :--- |
| **Q1** | **Chủ đề & cốt lõi:** Bài trình bày này giải quyết vấn đề gì hoặc kể câu chuyện gì? | Giúp xác định trọng tâm thay vì liệt kê lan man. | Tóm tắt lại 1 câu từ tài liệu người dùng gửi để xác nhận (nếu đã có tài liệu, không hỏi mở lại). |
| **Q2** | **Người xem:** Ai sẽ ngồi nghe bài này? | Sinh viên, giảng viên, ban giám đốc hay nhà đầu tư cần ngôn ngữ rất khác nhau. | A. Giảng viên & sinh viên · B. Lãnh đạo / Quản lý ra quyết định · C. Khách hàng / Nhà đầu tư · D. Công chúng rộng rãi. |
| **Q3** | **Mục tiêu đầu ra:** Sau khi xem xong, bạn muốn họ *nhớ*, *hiểu* hay *quyết định* điều gì? | Phân biệt bài giảng giải thích với bài đề xuất xin phê duyệt. | A. Hiểu rõ kiến thức/quy trình · B. Phê duyệt đề xuất/ngân sách · C. Thuyết phục hợp tác/đầu tư · D. Truyền cảm hứng/kể chuyện. |
| **Q4** | **Thời lượng trình bày:** Bạn có bao nhiêu phút nói? | Quy định số lượng slide hợp lý (thường 1–1,5 phút/slide có nội dung). | A. Ngắn gọn 3–5 phút (3–5 slide) · B. Tiêu chuẩn 8–12 phút (6–9 slide, *Khuyến nghị*) · C. Chuyên sâu 15–20 phút (10–14 slide). |
| **Q5** | **Phong cách thị giác:** Bạn thích cảm giác thiết kế nào, hay muốn AI đề xuất 2–3 hướng? | Không cần biết thuật ngữ thiết kế. | A. Để AI đề xuất 3 hướng khác nhau (*Khuyến nghị*) · B. Sáng sủa, học thuật, dễ đọc · C. Sắc sảo, chiến lược kinh doanh · D. Giàu cảm xúc, biên tập nghệ thuật. |
| **Q6** | **Môi trường trình chiếu:** Bạn sẽ mở bài này ở đâu? | Máy chiếu lớp học cần chữ lớn và độ tương phản cao hơn màn hình laptop. | A. Máy chiếu phòng học/phòng họp (*Mặc định an toàn*) · B. Chia sẻ màn hình online (Zoom/Meet) · C. Gửi file cho người xem tự đọc. |

### Tier 2: Professional Discovery (Triggered for `STANDARD` / Business, Pitch, Research)

Ask selectively when relevant to the brief:
- **Brand & Visual Constraints**: Existing brand colors, prohibited tones, or institutional tone of voice.
- **Data Verification Rigor**: Which metrics are audited facts vs. working forecasts/assumptions?
- **Interaction Purpose**: Would an interactive calculator, scenario toggle, or sensitivity slider genuinely aid live Q&A?
- **Language Mode**: Pure Vietnamese (`vi`), pure English (`en`), or bilingual executive headers (`vi-en`).
- **Output Needs**: Live web deck + offline HTML bundle (default), Speaker Notes handout, PDF print, or visual PPTX export.

### Tier 3: Advanced Discovery (Strictly Opt-in for `FLAGSHIP` Spatial / Cinematic Decks)

Triggered **only** when the user explicitly requests cinematic video, 3D spatial views, or complex simulations:
- Spatial explanation target (exploded hardware view, architectural walkthrough, geographic terrain).
- Target playback hardware & GPU budget; mandatory static/2D fallback strategy.
- Pre-rendered video codec/loop lifecycle vs. real-time WebGL necessity.

---

## 3. Content Intelligence Protocol (`CNT-001`..`CNT-004`)

Before drafting any narrative or HTML scene, extract a structured **Facts & Claims Inventory** (`brief.json -> facts_inventory`):

1. **Provenance Tagging (`CNT-001` — HARD_RULE)**:
   - `VERIFIED_SOURCE`: Explicitly backed by user-provided document or cited primary source (preserve exact figures, units, time periods, and sample sizes `n`).
   - `USER_PROVIDED`: Stated by user in prompt without external citation (keep intact; attribute as internal/project data).
   - `EXPLICIT_ASSUMPTION`: Modeled estimate or illustrative benchmark. **Must** be visibly labeled *"Giả định mô hình"* / *"Assumption"* on the slide or footer—never disguised as empirical fact.
   - **Zero Hallucinated Decorative Numbers**: Never invent "+340% efficiency" or "99.2% accuracy" to fill metric boxes. If quantitative data does not exist, switch scene modality from `Hero number` / `Chart` to `Process flow`, `Comparison`, or `Statement`.

2. **Slide vs. Report Separation (`CNT-002` — STRONG_DEFAULT)**:
   - Never copy-paste multi-sentence Word paragraphs onto a presentation canvas.
   - Distill each slide into:
     - **Action Title** (1–2 lines stating the *conclusion*, not a vague topic label like "Tổng quan thị trường").
     - **Visual Anchor** (chart, structured comparison, diagram, or crisp typographic focal hierarchy).
     - **Speaker Notes (`speaker_notes`)**: Move nuanced qualifiers, oral storytelling anecdotes, methodology caveats, and Q&A defense points into `speaker_notes` so nothing important is lost when decluttering the canvas!


---

## 4. Versioned Brief Precedence & Configurable Owner Profile (`EL-003`, `EL-036`)

1. **Constraint Precedence (`EL-003`):** Resolve evolving inputs deterministically: **Latest explicit Owner constraint > Approved `brief.json` / `canonical-data.json` > Earlier draft outlines > AI suggestions** (with `CNT-001` factual integrity and open licensing always enforced). Record exclusions (`exclusions: ["no quiz"]` or `no_quiz: true`) in `brief.json` so `DAT-SRC-002` blocks stale elements automatically.
2. **Configurable `owner_preferences` Isolation (`EL-036`, `FR-16`):** Persist recurring user preferences (`handoff_style`, `advance_policy`, `require_reference_scene_lock`, `preferred_genre_profile`) in `deck.manifest.json -> owner_preferences` so they survive context compaction without mutating global CIF defaults.
