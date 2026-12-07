# Information Hierarchy & Number Intelligence (`NUM-*`)

## 1. Text Hierarchy Rules (`INF-001`..`INF-004`)

- **`INF-001` Action Headlines Over Topic Labels (`STRONG_DEFAULT`)**:
  - *Bad:* `"Doanh thu và Chi phí Quý 3"` (forces viewer to do the cognitive work).
  - *Good:* `"Chi phí chuỗi lạnh giảm 18,4% nhờ gộp tuyến trung chuyển Cần Thơ"`.
  - *Valid Exception:* `Full-bleed opening` cover slides and intentional `Chapter divider` pauses.
- **`INF-002` Six-Level Semantic Distinction (`STRONG_DEFAULT`)**:
  - Maintain clear size/weight/contrast separation across: `Eyebrow` (14–15px mono) → `Heading` (`46–64px` bold) → `Lead` (`22–24px` regular) → `Body` (`18–20px`) → `Annotation/Label` (`14–16px`) → `Source Footnote` (`13–14px` muted).
- **`INF-003` Selective Emphasis Budget (`STRONG_DEFAULT`)**:
  - Bold or accent-highlight **at most 10–15%** of words on a slide. If everything is bold or accent-colored, nothing stands out.

---

## 2. Ten Quantitative Roles (`NUM-001`..`NUM-008`)

Before styling any number, classify its epistemic role:
1. **Hero Metric**: The single decisive figure of a scene (`1,8 giây`, `−1,85 °C`, `28,4% IRR`).
2. **Supporting Metric**: Contextualizes scale (`n = 1.420 điểm đo`, `36 nhà máy`).
3. **Comparison Metric**: Alternative option or peer benchmark (`Phương án A: 42 tỷ ₫` vs `Phương án B: 29 tỷ ₫`).
4. **Change / Delta Metric**: Absolute or relative movement (`+49 điểm %`, `−14,8% YoY`).
5. **Baseline**: Starting state prior to intervention (`Hiện trạng: 22%`).
6. **Target / Threshold**: Success gate (`Ngưỡng nghiệm thu ≥ 65%`).
7. **Forecast**: Modeled future trajectory (`Dự phóng 2027–2029`).
8. **Explicit Assumption**: Input parameter driving a forecast (`Giả định công suất lấp đầy 75%`).
9. **Uncertainty / Range**: Confidence interval or min–max sensitivity (`95% CI: −2,10 đến −1,60 °C`).
10. **Source Reference**: Empirical origin + timeframe.

### Mandatory Number Rules

- **`NUM-001` Zero Decorative Fabricated Metrics (`HARD_RULE`)**: Never invent numbers to make a slide look "analytical."
- **`NUM-002` Complete Hero Metric Anatomy (`STRONG_DEFAULT`)**: Every Hero Metric block must display: (a) Value, (b) Unit, (c) Concrete Context, (d) Baseline or Delta when comparative, and (e) Source or Assumption tag.
- **`NUM-003` Bar Chart Zero-Baseline Integrity (`HARD_RULE`)**: Bar and column lengths encode magnitude proportionally and **must start at `0`**. If showing narrow oscillations (e.g., `37,0 °C` to `39,5 °C`), use a dot plot, line chart, or explicit delta bar (`−1,85 °C` from `0`)—never a truncated bar chart that makes a 4% difference look like 300%!
- **`NUM-004` Percentage (`%`) vs. Percentage Points (`điểm %` / `pp`) (`HARD_RULE`)**:
  - Moving from `20%` to `30%` is **`+10 điểm phần trăm` (`+10 pp`)** or **`tăng 50% tương đối`**—never write *"tăng 10%"* ambiguously when referring to rate shifts!
- **`NUM-005` Polarity-Aware Semantic Color (`STRONG_DEFAULT`)**:
  - Never blindly color every `+` green and every `−` red! In an urban heat island study or defect-rate report, **`−1,85 °C` (cooling) or `−42% lỗi` is POSITIVE (`--cif-positive`)**, whereas **`+2,4 °C` warming is NEGATIVE (`--cif-negative`)**.
- **`NUM-006` Shared Unit & Scale in Comparisons (`HARD_RULE`)**: Compare options in identical units and timeframes (`tỷ ₫ / năm`, not mixing `triệu ₫ / tháng` against `USD / năm`).
