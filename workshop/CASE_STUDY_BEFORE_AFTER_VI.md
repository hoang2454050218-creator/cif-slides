# Nghiên cứu Tình huống Trước / Sau (Case Study: Thư viện Mở 24/7 Mùa Thi)

Tài liệu này mổ xẻ quá trình cải tiến thực tế của dự án mẫu [`examples/vertical-slice-workshop/`](../examples/vertical-slice-workshop/) để minh họa cách **CIF Slides** kết hợp phản biện con người và kiểm định tự động.

---

## 1. Xuất phát điểm: Ghi chú thô 4 câu của sinh viên
Xem nguyên bản tại [`raw-notes.md`](../examples/vertical-slice-workshop/raw-notes.md): nhóm sinh viên có số khảo sát thực tế (`680` mẫu, `81%` học quán đêm, tốn `55.000 ₫/đêm`) và dự toán sơ bộ (`14,7 triệu ₫` cho 21 đêm nếu chỉ mở sảnh Tầng 1).

## 2. Hai vấn đề phát hiện ở Bản v1

1. **Phát hiện tự động bởi Browser QA Harness (`GATE 5`)**:
   - Trên Slide 1 (`scn-01-demand`), nhãn phụ dùng mã màu cam đất `#B4532A` trên nền giấy ấm `#EDE7D9` chỉ đạt tỷ lệ tương phản **WCAG `4,04:1`** (thấp hơn ngưỡng bắt buộc `4,5:1` cho chữ nhỏ trên máy chiếu sáng đèn). Harness lập tức chặn cổng (`HARD GATES BLOCKED`).
   - *Cách xử lý:* Điều chỉnh token `--cif-accent-secondary` sang `#943B16`, nâng độ tương phản lên `> 5,17:1`.

2. **Phát hiện thẩm mỹ & truyền đạt bởi Con người (`GATE 7` — Xem ảnh Trước tại `qa/before/scn-02-cost-safety-v1.png`)**:
   - Slide 2 bản v1 viết thành 2 đoạn văn xuôi dài hơn 110 chữ giống báo cáo Word. Người ngồi họp phải tự đọc dò mới tìm ra mức chênh lệch giữa `62,0 triệu ₫` (mở 5 tầng) và `14,7 triệu ₫` (khoanh vùng tầng 1).

## 3. Quy trình Chỉnh sửa Có Phạm vi (Scoped Revision)

1. Khóa cứng Slide 1 và Slide 3 đã được duyệt bằng SHA-256:
   ```bash
   node tools/cif.mjs lock examples/vertical-slice-workshop scn-01-demand
   node tools/cif.mjs lock examples/vertical-slice-workshop scn-03-pilot-rules
   ```
2. Xuất gói yêu cầu [`feedback/fb-001-slide2-clarity.json`](../examples/vertical-slice-workshop/feedback/fb-001-slide2-clarity.json).
3. Chỉnh sửa duy nhất file `scenes/scn-02-cost-safety.html`: tách thành biểu đồ thanh ngang trực quan (`62,0 tr ₫` vs `14,7 tr ₫ (−76%)`) bên trái và 3 chốt hạ tầng cô đọng bên phải.
4. Chạy `verify-locks` + `qa`: chứng minh Slide 1 & Slide 3 không xê dịch dù chỉ 1 byte, và toàn bộ 3 slide đạt `50/50` Technical Hard Gates (xem ảnh Sau tại [`scn-02-cost-safety.png`](../examples/vertical-slice-workshop/qa/screenshots/scn-02-cost-safety.png)).
