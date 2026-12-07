# CIF Slides — Unified Presentation Quality Contract (`v0.1.0-rc.6`)

> **Single Source of Truth Across Director, Craft, QA, and Critic:** This contract replaces fragmented `rc.2–rc.5` typography floors and conflicting skill defaults. No scene or deck passes Critic or enters Owner review under a separate rulebook. All rules explicitly separate **Hard Gates** (machine-checkable binaries), **Heuristic Warnings** (metric flags needing context), and **Visual Review Standards** (human/vision judgment—never faked with synthetic numeric scores).

---

## A. Conditional `1600×900` Projection-First Typography Scale (Mandate §V)

**RC.5 `≥ 15px` "5m projection floor" is formally abolished.** On `1600×900`, conditional defaults by semantic role (`data-cif-role`) are:

| Role Token (`data-cif-role`) | `1600×900` Default Range | `1280×720` (`0.80×`) Effective | `1024×576` Classroom (`0.64×`) Effective | Exception Allowed? |
| :--- | :---: | :---: | :---: | :--- |
| `hero-metric` | **`88–180px`** | `70.4–144px` | `56.3–115.2px` | Only for secondary comparison rows (`44–72px`) |
| `opening-headline` | **`64–96px`** | `51.2–76.8px` | `41.0–61.4px` | Long proper-noun titles down to `58px` with `data-cif-exception` |
| `standard-headline` | **`44–64px`** | `35.2–51.2px` | `28.2–41.0px` | Dense bipartite split down to `42px` |
| `analytical-headline` | **`36–48px`** | `28.8–38.4px` | `23.0–30.7px` | Only on high-density evidence matrices |
| `body` | **`26–34px`** | `20.8–27.2px` | `16.6–21.8px` | Multi-card compact takeaways down to `22px` with reason |
| `chart-label` *(primary data/axis/3D)* | **`22–28px`** | `17.6–22.4px` | `14.1–17.9px` | Micro-ticks on continuous grid down to `18px` if hero peak is `24px+` |
| `annotation` *(secondary callout)* | **`18–22px`** | `14.4–17.6px` | `11.5–14.1px` | Interactive control helper captions |
| `metadata` *(source / simulation note)* | **`14–18px`** | `11.2–14.4px` | `9.0–11.5px` | Must remain WCAG AA (`≥ 4.5:1`) |

> **Honesty Boundary:** Automated scaling checks measure `1600×900`, `1280×720`, `1024×576` Classroom Simulation, `1920×1080`, and `390×844` Reader Mode. Passing `1024×576` mathematical scaling is flagged **`physical_5m_verified: false` (`UNVALIDATED_PHYSICAL_5M`)** until physically tested in a live projector room.

---

## B. Four-Bucket Pre-Layout Content Editing Protocol (Mandate §VII)

Before opening HTML/CSS, every scene MUST triage raw facts into 4 explicit buckets (`content-editing.json`):
1. **`visible_on_slide`**: Maximum 1 clear thesis + 1 primary visual mass + essential numerical scope/conditions (`1–2` tight phrases, never shrunken below scale defaults to cram copy).
2. **`speaker_notes`**: Explanations, methodological derivations, secondary comparisons, and narrative transitions spoken aloud.
3. **`interactive_layer`**: Sub-views (`5 Quận`, `CapEx`), sensitivity ranges, and Beat 2–4 hardware details revealed cleanly on demand without cluttering Beat 1.
4. **`appendix_detail`**: Raw assumptions tables, full formula proofs, and reference citations.

---

## C. Nine Headline Types & Six-Part Anatomical Separation (Mandate §IV)

Never collapse every headline into a 20-word report sentence. Draft **2–3 candidates** (`headline-candidates.json`) choosing the exact type matching the scene's dramatic role:
1. **Opening hook** · 2. **Key insight** · 3. **Analytical finding** · 4. **Question** · 5. **Contrast** · 6. **Strategic decision** · 7. **Emotional statement** · 8. **Chapter transition** · 9. **Conclusion**.

Separate information cleanly across 6 distinct visual slots:
**`Eyebrow` (context/scope) → `Main Headline` (6–12 crisp words, zero filler) → `Supporting Statement` (1 concise scope/causal bridge) → `Hero Number` (88–180px) → `Evidence` (full-mass chart/diagram/object) → `Speaker Notes`**.
*Constraint:* Shortening headlines MUST preserve scope qualifiers (`4 trạm` vs `18 trạm`) and conditions via `Eyebrow` / `Supporting Statement` / `scoped_metric_guards`.

---

## D. Unified 14-Standard Presentation Quality Contract (`PQC-01` .. `PQC-14`)

### `PQC-01` — Presentation Readability & Effective Scaled Size
- **Điều kiện áp dụng:** Toàn bộ chữ hiển thị trên canvas `1600×900` (HTML + SVG + 3D labels).
- **Default:** Tuân thủ bảng tỷ lệ Conditional Scale (Section A); mọi chữ chính/nhãn quan trọng đạt `≥ 11.5px` quy đổi hiệu dụng khi thu về `1024×576` (`0.64×`).
- **Ngoại lệ:** Nguồn trích dẫn/miễn trừ trách nhiệm không thiết yếu (`metadata`) được phép `14–18px` với tương phản ≥ 4.5:1; ngoại lệ khác bắt buộc khai báo `data-cif-exception` để Reviewer kiểm tra trực quan.
- **Ví dụ Tốt & Xấu:** Tốt: Chú thích biểu đồ chính `22–26px`, body `28px`, hiệu dụng `14–18px` ở `1024×576`. Xấu (RC.5): Chú thích SVG `12.5–15px` (chỉ còn `8–9.6px` trên máy chiếu lớp học `1024×576`).
- **Phương pháp kiểm tra:** `Hard Gate` (`TYP-ROLE-001`, `TYP-SCALE-001`, WCAG/APCA trên HTML + SVG) + Visual Review ở `1600×900`, `1280×720`, `1024×576`.
- **Mức độ nghiêm trọng:** `HARD_GATE` (khi `quality_contract: "rc6"`).
- **Quy tắc xử lý khi không đạt:** Chặn vượt qua QA (`hard_gates_passed = false`), biên tập giảm chữ theo 4-bucket thay vì thu nhỏ font để nhét thêm văn bản.

### `PQC-02` — Headline Intelligence & Scope Preservation
- **Điều kiện áp dụng:** Mọi `h1`, `h2` và headline chính trên slide.
- **Default:** Chọn đúng 1 trong 9 loại headline; `Main Headline` cô đọng (`6–12` từ cho Opening/Key Insight, tối đa `2` dòng cân đối); tách rõ `Eyebrow`, `Main Headline`, `Supporting Statement`, `Hero Number`, `Speaker Notes`. Phải giữ nguyên điều kiện phạm vi (`4 trạm` vs `18 trạm`) trong ngữ cảnh nhìn thấy được.
- **Ngoại lệ:** Tiêu đề phân tích có điều kiện bắt buộc dài tới `14` từ có thể giữ 2 dòng nếu chữ vẫn đạt `36–48px` và không tạo từ mồ côi.
- **Ví dụ Tốt & Xấu:** Tốt: `"Quá tải chỉ 3,2 giờ chiều. Đừng đào đường 18 tháng."` + Eyebrow `"CỤM 4 TRẠM"`. Xấu (RC.5): `"18 trạm biến áp nội đô chỉ quá tải trong 3,2 giờ mỗi chiều — không cần đào 42,0 tỷ ₫ cáp ngầm."` (gộp cả 18 trạm với 42 tỷ của cụm 4 trạm vào một câu báo cáo 22 từ).
- **Phương pháp kiểm tra:** `Hard Gate` (`TYP-WRAP-001` từ mồ côi / ngắt số-đơn vị, `DAT-SRC-001` kiểm phạm vi) + `Heuristic Warning` (`>14` từ hoặc `>2` dòng) + Reviewer đối chiếu 2–3 `headline-candidates`.
- **Mức độ nghiêm trọng:** `HARD_GATE` (orphan/ngắt đơn vị/sai phạm vi) & `CRITICAL_REVIEW` (tiêu đề nặng tính báo cáo).
- **Quy tắc xử lý khi không đạt:** Tách mệnh đề phụ sang `Supporting Statement` hoặc `Speaker Notes` và chọn ứng viên tiêu đề sắc bén hơn.

### `PQC-03` — Typography Hierarchy & Vietnamese Glyph Craft
- **Điều kiện áp dụng:** Mọi cặp phân cấp chữ tiếng Việt và con số trên slide.
- **Default:** Tỷ lệ tương phản rõ ràng: `Hero Metric` (`88–180px`) ≥ `1.6×` `Headline`, `Headline` ≥ `1.8×` `Body` (tối thiểu ≥ `1.5×` trên Analytical), `Body` ≥ `1.3×` `Annotation`. Kiểm tra dấu kép (`Ẫ, Ệ, Ử, Ổ, ₫`), `line-height ≥ 1.18` (Heading), `1.45–1.60` (Body), dùng `.cif-num` và dấu phẩy thập phân tiếng Việt (`96,4%`). Không tách từ ghép (`quá tải`) hoặc tách số khỏi đơn vị (`42,0` / `tỷ ₫`).
- **Ngoại lệ:** Biểu đồ hoặc slide Pause một câu lớn có thể giản lược tầng `Body`.
- **Ví dụ Tốt & Xấu:** Tốt: `72px` serif cân đối kết hợp `28px` body và `88px` số trụ cột. Xấu: H1 `38px`, KPI `32px`, body `18px`, label `14px` khiến mọi phần cùng âm lượng thị giác.
- **Phương pháp kiểm tra:** `Hard Gate` (`VI-TYP-001/002`, `TYP-WRAP-001`) + Visual Check dấu kép ở đủ weight `400/500/600`.
- **Mức độ nghiêm trọng:** `HARD_GATE` (cắt dấu/orphan/tách đơn vị) & `CRITICAL_REVIEW` (tỷ lệ phẳng).
- **Quy tắc xử lý khi không đạt:** Tăng chênh lệch kích thước/weight hoặc lược bỏ cấp chữ trung gian dư thừa.

### `PQC-04` — Semantic Emphasis Restraint
- **Điều kiện áp dụng:** Mọi nhấn mạnh màu sắc, in nghiêng, in đậm hoặc thẻ màu.
- **Default:** Tối đa 1–2 cụm ý nghĩa được nhấn mạnh màu ngữ nghĩa trên một vùng đọc (ví dụ: cam đồng = quá tải/chi phí cáp, xanh rừng = an toàn/tiết kiệm); không dùng in đậm `700` tràn lan mọi dòng.
- **Ngoại lệ:** Bảng ma trận so sánh đa trạng thái theo cột quy chuẩn.
- **Ví dụ Tốt & Xấu:** Tốt: Chỉ tô màu nút đỉnh `96,4%` và vùng cắt phẳng `−21,6 điểm %`. Xấu: Tô đậm 5 cụm và gạch chân/badge 4 màu cạnh tranh nhau trên cùng 1 đoạn văn.
- **Phương pháp kiểm tra:** `Visual Review Standard` (Semantic Clarity).
- **Mức độ nghiêm trọng:** `MAJOR_REVIEW`.
- **Quy tắc xử lý khi không đạt:** Gỡ nhấn mạnh trang trí, chỉ giữ điểm nhấn phục vụ đúng luận điểm chính của scene.

### `PQC-05` — Visual Mass & Focal Point First
- **Điều kiện áp dụng:** Toàn bộ bố cục `1600×900`.
- **Default:** Trước khi code, chia rõ 6 lớp thành phần: `Primary visual mass` (chiếm `≥ 50–65%` sức nặng thị giác trên slide dữ liệu/3D/hình ảnh), `Supporting content`, `Background`, `Intentional negative space`, `Navigation`, `Metadata`. Mắt người xem phải định vị được `1` trọng tâm duy nhất trong `< 200ms–1s`.
- **Ngoại lệ:** Slide *Typographic Pause* cho phép `55%+` không gian âm có chủ đích để làm nổi bật 1 câu/con số khổng lồ (`88–180px`).
- **Ví dụ Tốt & Xấu:** Tốt: Biểu đồ 24h chiếm ~620px chiều cao & 94% bề ngang với vùng cắt đỉnh tô bóng nổi bật; vật thể 3D phóng gần chiếm nửa sân khấu tối. Xấu (RC.5): Mô hình 3D nhỏ lọt thỏm ở giữa với hàng trăm pixel nền trống trên/dưới.
- **Phương pháp kiểm tra:** `Visual Review Standard` (Focal Point & Canvas Occupancy Audit trên ảnh `1600×900` và `1024×576`).
- **Mức độ nghiêm trọng:** `CRITICAL_REVIEW` (Critic phải từ chối dù QA đạt `50/50`).
- **Quy tắc xử lý khi không đạt:** Loại bỏ `.cif-scene` `justify-content: space-between` thụ động, phóng đại vật thể/đồ thị và tinh gọn văn bản phụ.

### `PQC-06` — Non-Formulaic Composition & Anti-Repetition
- **Điều kiện áp dụng:** Chuỗi cảnh trong cùng một bài và giữa các domain khác nhau.
- **Default:** `0` lần lặp nguyên bộ khung bố cục trên 2 cảnh liền kề; không ép mọi cảnh phải có cùng dải header + đường kẻ + footer. Khoảng trắng lớn chỉ hợp lệ khi tạo áp lực thị giác lên trọng tâm.
- **Ngoại lệ:** Hệ tiêu đề chương nhất quán trong phụ lục bảng tham chiếu.
- **Ví dụ Tốt & Xấu:** Tốt: Cảnh mở bài full-bleed bất đối xứng không cần footer tiêu chuẩn → Cảnh dữ liệu toàn khung → Sân khấu 3D không khung hộp. Xấu: 5/8 slide dùng chung hộp header+rule+footer ép `space-between`.
- **Phương pháp kiểm tra:** `Visual Review Standard` + Contact-sheet & full-size sequence audit.
- **Mức độ nghiêm trọng:** `MAJOR_REVIEW`.
- **Quy tắc xử lý khi không đạt:** Tái cấu trúc lưới CSS chuyên biệt cho từng scene.

### `PQC-07` — Information Density & Pre-Layout Content Triage
- **Điều kiện áp dụng:** Khối lượng chữ, KPI và chú thích trên mỗi slide.
- **Default:** Mọi slide tuân thủ biên tập 4 giỏ (Section B). Thà chia sang cảnh mới hoặc đưa xuống `speaker_notes` thay vì hạ font chữ dưới mức Default để nhồi nhét.
- **Ngoại lệ:** Bảng phụ lục tra cứu có nhãn `PHỤ LỤC`.
- **Ví dụ Tốt & Xấu:** Tốt: Scene 1 chỉ giữ 3 neo quyết định lớn (`16,4 tỷ ₫` · `−25,6 tỷ ₫` · `6 tuần`) và chuyển tính toán IRR sang Scene 7 + notes. Xấu: Nhồi cả 18 trạm, 4 trạm, 42 tỷ, 16,4 tỷ, −17°C, 6 tuần, 3,7 năm, 23,7%, 96,4%, 74,8% cùng bản vẽ mặt đứng + mặt bằng vào 1 slide mở đầu.
- **Phương pháp kiểm tra:** `Visual Review Standard` + kiểm tra tồn tại `content-editing.json`.
- **Mức độ nghiêm trọng:** `CRITICAL_REVIEW`.
- **Quy tắc xử lý khi không đạt:** Cắt bớt 30–50% chi tiết thứ cấp khỏi vùng nhìn thấy, giữ trọng tâm sắc bén.

### `PQC-08` — Optical Alignment & Zero Geometric Collisions
- **Điều kiện áp dụng:** Tất cả `<svg>`, ECharts, `.cif-3d-labels`, nút bấm và dòng văn bản.
- **Default:** `0` chữ đè lên đường vẽ/lưới/đường cong; `0` hai nhãn chồng lên nhau; `0` chữ tràn khung SVG/viewport; `0` nút bị `.cif-dock` (góc dưới phải) che khuất; `0` nút điều khiển rớt xuống 2 dòng; biên lề quang học cân đối.
- **Ngoại lệ:** Nhãn có nền đặc (solid badge background matching canvas) cố ý đặt trên đường lưới phải có khoảng đệm rõ ràng, không chạm mép đường dữ liệu chính.
- **Ví dụ Tốt & Xấu:** Tốt: Đường dẫn leader 3D chiếu thẳng từ tọa độ `Vector3` vào đúng bộ phận không cắt qua chữ khác. Xấu (RC.5 R1): Đường cong cắt ngang hộp nhãn (`Domain C/D scn-03`), dấu chấm `2026` đặt sai tọa độ (`Domain E scn-02`), nhãn 3D chỉ vào khoảng không (`Beat 3`).
- **Phương pháp kiểm tra:** `Hard Gate` (`GEO-SVG-001`, `GEO-OVL-001`, `TYP-WRAP-001`, `browser_qa.py` layout/interaction) + kiểm tra ảnh full-size mọi trạng thái tương tác.
- **Mức độ nghiêm trọng:** `HARD_GATE`.
- **Quy tắc xử lý khi không đạt:** Dời neo tọa độ hoặc thu gọn số nhãn hiển thị đồng thời theo từng beat.

### `PQC-09` — Structural Visual Identity & Hygiene
- **Điều kiện áp dụng:** Kiến trúc thẩm mỹ theo ngôn ngữ thiết kế và vệ sinh nội dung hiển thị.
- **Default:** Bản sắc thiết kế thể hiện qua tỷ trọng hình khối, cấu trúc lưới và chất liệu vật lý — không chỉ thay màu hex và tên font; tuyệt đối **không** rò rỉ tên font CSS, tên archetype, mã enum kỹ thuật (`ILLUSTRATIVE_ENGINEERING_MODEL`) hoặc tên thư viện JS vào chữ hiển thị.
- **Ngoại lệ:** Ghi chú nguồn trích dẫn ảnh/dữ liệu hợp lệ theo chuẩn khoa học (`Wikimedia Commons · CC BY-SA 3.0`).
- **Ví dụ Tốt & Xấu:** Tốt: Chân trang ghi phạm vi phân tích & minh bạch mô hình tự nhiên bằng tiếng Việt. Xấu (RC.5 R1): Chân trang in `"Clinical Atlas · Noto Sans & IBM Plex Sans"`.
- **Phương pháp kiểm tra:** `Hard Gate` (`HYG-META-001` trong `cif lint`) + `Visual Review`.
- **Mức độ nghiêm trọng:** `HARD_GATE` (rò rỉ metadata kỹ thuật) & `MAJOR_REVIEW` (bản sắc nông).
- **Quy tắc xử lý khi không đạt:** Xóa sạch chuỗi developer khỏi DOM hiển thị; tái thiết kế kết cấu lưới theo domain.

### `PQC-10` — Narrative Coherence & Causal Arc
- **Điều kiện áp dụng:** Toàn bộ bộ bài và chuyển tiếp giữa các cảnh.
- **Default:** Mỗi cảnh trả lời một câu hỏi rõ ràng của mạch truyện (`Nghịch lý vốn → Chứng minh thực nghiệm → Giải phẫu cơ chế`) thay vì ghép các trang rời rạc; phạm vi so sánh đồng nhất xuyên suốt.
- **Ngoại lệ:** Slide phụ lục độc lập.
- **Ví dụ Tốt & Xấu:** Tốt: Mốc đỉnh `96,4% → 74,8%` (`−21,6 điểm %`) và phạm vi `cụm 4 trạm (16,4 vs 42,0 tỷ ₫)` nhất quán tuyệt đối từ Cảnh 1 qua Cảnh 2 và Cảnh 3. Xấu: Slide 1 nói `18 trạm`, Slide 2 dùng số liệu `4 trạm` không giải thích cầu nối.
- **Phương pháp kiểm tra:** `Hard Gate` (`verify-data` + `DAT-SRC-001`) + `Visual Review`.
- **Mức độ nghiêm trọng:** `HARD_GATE` (lệch phạm vi/số liệu) & `MAJOR_REVIEW` (đứt mạch truyện).
- **Quy tắc xử lý khi không đạt:** Bổ sung cầu nối phạm vi tường minh và thống nhất nguồn `canonical-data.json`.

### `PQC-11` — Topic, Audience & Physical Context Appropriateness
- **Điều kiện áp dụng:** Lựa chọn ngôn ngữ, sắc độ, mức độ thuật ngữ và tỷ lệ tương tác theo bối cảnh phòng họp.
- **Default:** Phù hợp người ra quyết định (Hội đồng Kỹ thuật – Đầu tư Điện lực, phòng họp sáng/tối); mô hình minh họa hoặc mô phỏng **bắt buộc** giữ nhãn minh bạch trung thực (`DAT-SRC-001`).
- **Ngoại lệ:** Bài trình chiếu nghệ thuật không chứa số liệu kỹ thuật không cần chú thích mô phỏng.
- **Ví dụ Tốt & Xấu:** Tốt: Giữ chú thích tự nhiên *"Mô hình minh họa 22/0,4 kV — không thay thế bản vẽ chế tạo"* ở mức `15–16px` rõ nét. Xấu: Xóa chú thích minh họa cho đẹp mắt hoặc in chuỗi enum thô.
- **Phương pháp kiểm tra:** `Hard Gate` (`DAT-SRC-001`) + `Visual Review`.
- **Mức độ nghiêm trọng:** `HARD_GATE` (thiếu minh bạch mô phỏng).
- **Quy tắc xử lý khi không đạt:** Khôi phục câu minh bạch tiếng Việt tự nhiên đúng vai trò.

### `PQC-12` — Motion & Interaction Purpose
- **Điều kiện áp dụng:** Mọi điều khiển 3D, tab chuyển cảnh đồ thị, thanh trượt và chuyển động.
- **Default:** Chỉ dùng tương tác/chuyển động khi làm rõ cơ chế hoặc kiểm chứng biến thiên dữ liệu; mọi slide tương tác phải trình bày tốt ở trạng thái tĩnh mặc định và hỗ trợ chuyển nhịp bàn phím (`1–4` / `→`). Không có ghosting khi chuyển cảnh.
- **Ngoại lệ:** Bộ bài `FAST` `0 KB` JS nặng dùng bố cục tĩnh/CSS thuần khi tương tác không cần thiết.
- **Ví dụ Tốt & Xấu:** Tốt: 4 nhịp 3D (`1–4`) chỉ hiện 3–4 nhãn trọng tâm đúng bộ phận của nhịp đó thay vì 6 nhãn chen chúc; nút bấm cao thoáng `18–20px`. Xấu: Dán nhãn `Rê chuột...` hoặc nhồi mọi chú thích vào cùng lúc làm rối mắt.
- **Phương pháp kiểm tra:** `Hard Gate` (`INT-001`, interaction state checks, `reducedMotion` support) + kiểm tra video playback `file://`.
- **Mức độ nghiêm trọng:** `HARD_GATE` (nút chết/ghosting) & `MAJOR_REVIEW` (rối nhịp tương tác).
- **Quy tắc xử lý khi không đạt:** Gắn tiêu điểm chọn lọc theo từng beat và xác minh lại bằng playback `file://`.

### `PQC-13` — Data Chart Integrity & Visual Asset Quality
- **Điều kiện áp dụng:** Mọi biểu đồ (ECharts/SVG), mô hình 3D và hình ảnh.
- **Default:** Trục biểu đồ phải tuyến tính/đều bước (hoặc có ký hiệu ngắt trục `//` minh bạch), không bóp méo thời gian hay tỷ lệ; công thức toán học & bảo toàn năng lượng khớp 100% `canonical-data.json`; 3D dùng vật liệu/ánh sáng có chiều sâu và cắt lớp sạch mọi góc nhìn.
- **Ngoại lệ:** Biểu đồ logarit phải ghi chú rõ `thang logarit`.
- **Ví dụ Tốt & Xấu:** Tốt: Trục X tuyến tính `00:00 → 24:00` (`step 4h`) cho thấy đúng độ nhọn 3,2h của đỉnh chiều; đường nét `4–5px`. Xấu (RC.5 R1): Trục category dãn rộng khúc 13:30–16:30 lên gấp đôi thực tế; cụm sứ cách điện lơ lửng ngoài tủ khi cắt lớp Beat 3.
- **Phương pháp kiểm tra:** `Hard Gate` (`DAT-AXIS-001`, `verify-data` formula checks) + full-size & multi-state asset inspection.
- **Mức độ nghiêm trọng:** `HARD_GATE` (lệch trục/sai toán) & `CRITICAL_REVIEW` (3D thô/gãy hình học).
- **Quy tắc xử lý khi không đạt:** Chuẩn hóa dữ liệu tọa độ `(x, y)` tuyến tính và sửa hình học cắt lớp trực tiếp trên engine dựng hình.

### `PQC-14` — Human Experience & Validation Honesty
- **Điều kiện áp dụng:** Quy trình đánh giá, gắn nhãn trạng thái và bàn giao nghiệm thu.
- **Default:** Tách biệt tuyệt đối **Technical QA (`hard_gates_passed`)** — **Critic Assessment (`AI_ESTIMATED_REVIEW` / `UNVALIDATED_BY_HUMANS`)** — **Physical Room Check (`physical_5m_verified: false` nếu chưa thử thực địa)** — **Human Owner Acceptance (`AWAITING_OWNER_ACCEPTANCE`)**. Không gán điểm số giả chính xác cho tiêu chí thẩm mỹ chủ quan.
- **Ngoại lệ:** Chỉ chuyển `ACCEPTED` khi có tệp ký nhận `owner-acceptance.json` từ con người.
- **Ví dụ Tốt & Xấu:** Tốt: Báo cáo ghi rõ giới hạn còn lại, mô phỏng `1024×576`, và chờ chủ sở hữu duyệt 3 prototype trước khi nhân rộng. Xấu: Dùng `50/50` kỹ thuật hoặc nhãn `EXCELLENT` của AI làm bằng chứng sản phẩm đã hoàn hảo ở khoảng cách 5 mét.
- **Phương pháp kiểm tra:** `Hard Gate` (`GOV-001`) + kiểm tra trường `validation_state` trong báo cáo Critic & `technical-report.json`.
- **Mức độ nghiêm trọng:** `HARD_GATE`.
- **Quy tắc xử lý khi không đạt:** Hủy nhãn đánh giá phóng đại, khôi phục trạng thái `UNVALIDATED_BY_HUMANS` / `AWAITING_OWNER_ACCEPTANCE`.
