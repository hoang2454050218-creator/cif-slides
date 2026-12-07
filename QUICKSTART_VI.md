# Hướng Dẫn Bắt Đầu Nhanh — CIF Slides (`v0.2.0-rc.5`)

> **Tài liệu liên quan:** [BAT_DAU_O_DAY.md](./BAT_DAU_O_DAY.md) · [README.vi.md](./README.vi.md) · [AGENTS.md](./AGENTS.md) · [docs/INSTALLATION.md](./docs/INSTALLATION.md) · [CAPABILITY_REGISTRY.md](./CAPABILITY_REGISTRY.md)

## 1. Cài Đặt Trong 2 Phút

- **Bắt buộc:** Node.js `>= 20.0.0` và trình duyệt hiện đại (Chrome / Edge / Safari / Firefox).
- **Tùy chọn (cho QA tự động & Pháp y hình ảnh):** Python `3.11+` + `playwright`, `pillow`, `numpy` (`python -m playwright install chromium`).
- **Không bắt buộc:** Blender, Unreal Engine 5, hay công cụ 3D nặng.

```bash
# Cài phụ thuộc từ bản clone hoặc gói cif-slides-v0.2.0-rc.5-portable.zip
npm ci

# Chạy kiểm thử tự động để xác nhận môi trường sạch
npm test

# Xem các năng lực đã kiểm chứng
node tools/cif.mjs registry --maturity STABLE_CORE
```

## 2. Tạo Bài Trình Chiếu Đầu Tiên Từ Tài Liệu Nguồn

```bash
# Profile FAST (nhanh gọn, rc12) hoặc STANDARD / INTERACTIVE / FLAGSHIP (chuẩn đầy đủ rc14)
node tools/cif.mjs init my-deck --from notes.md --profile INTERACTIVE --duration "10 phút"
```

Hệ thống tự động:
- Giữ nguyên dấu âm (`-0,5°C`, `-18°C`), khoảng số (`15–20 phút`), làm sạch ký tự Markdown (`**`, `` ` ``) và không bịa số liệu mới.
- Tách `source_constraints` (bất biến theo nguồn) khỏi `staging_suggestions` (tự do chọn bảng màu, kiểu chữ, mật độ nội dung, đồ thị/sơ đồ và cơ chế tương tác phù hợp nhất với chủ đề).
- Với profile `STANDARD` / `INTERACTIVE` / `FLAGSHIP`, sinh khung `creative-search.json` chuẩn `rc14` cùng 2 hướng nghiên cứu cảnh then chốt dưới `directions/`.

## 3. Xem Trước, Trình Bày & Kiểm Chứng Đa Nhịp

```bash
# Mở CIF Slide Studio (Audience sạch ?chrome=0 + Presenter + Bảng Diễn Giả 2 màn hình)
node tools/cif.mjs studio my-deck --port 4173

# Chạy QA trình duyệt đa nhịp (kiểm tra từng beat trung gian, tương phản WCAG/APCA, dấu tiếng Việt, gói offline)
node tools/cif.mjs qa my-deck

# Chạy Visual Forensics đa nhịp (5 nhóm lỗi hình ảnh, cắt chữ, chồng chéo, tài nguyên lỗi)
node tools/cif.mjs forensics my-deck --micro-strip --crops

# Kiểm tra cổng A–G và lưu bản first-pass bất biến
node tools/cif.mjs refine-log my-deck --stage first-pass
node tools/cif.mjs gate my-deck --gate all

# Đóng gói 1 file HTML ngoại tuyến chạy không cần Internet (dist/<slug>-offline.html)
node tools/cif.mjs build my-deck
```

## 4. Phím Tắt Khi Đứng Trình Bày

| Phím | Chức năng |
| :--- | :--- |
| `→` / `Space` | Sang nhịp / cảnh tiếp theo (luôn chờ diễn giả, không tự chạy vượt) |
| `←` | Lùi về nhịp trước sạch sẽ |
| `N` | Bật/tắt Ghi chú Diễn giả & xem trước nhịp kế tiếp |
| `G` | Mở lưới tổng quan các cảnh (Overview) |
| `H` | Ẩn toàn bộ thanh điều khiển (sân khấu sạch) |
| `F` | Toàn màn hình tự ẩn thanh công cụ |
| `Alt+R` / `Shift+R` | Diễn lại nhịp hiện tại / chạy lại cảnh từ nhịp đầu |
| `?` | Hiện bảng phím tắt |

## 5. Khóa Cảnh Đã Duyệt & Sửa Theo Phản Hồi

```bash
# Khóa cảnh 1 bằng SHA-256 để chỉnh cảnh 2 mà không ảnh hưởng cảnh 1
node tools/cif.mjs lock my-deck scn-01-opening --reason "Đã duyệt mở bài"
node tools/cif.mjs verify-locks my-deck
```
