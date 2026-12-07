# CIF Slides — Framework Trình Chiếu Web Tích Hợp Trí Tuệ Sáng Tạo (`v0.2.0-rc.5`)

> **English:** [README.md](./README.md) · **Hướng dẫn nhanh:** [QUICKSTART_VI.md](./QUICKSTART_VI.md) · [BAT_DAU_O_DAY.md](./BAT_DAU_O_DAY.md) · **AI Agent:** [AGENTS.md](./AGENTS.md) · **Năng lực:** [CAPABILITY_REGISTRY.md](./CAPABILITY_REGISTRY.md)  
> **Phiên bản:** `v0.2.0-rc.5` (`rc14`) · **Trạng thái:** `AWAITING_OWNER_RELEASE_APPROVAL` · **Giấy phép:** `UNLICENSED` (Chờ Owner quyết định; 11 họ font Việt tích hợp theo chuẩn SIL OFL-1.1)

**CIF Slides** giúp cả người mới lẫn chuyên gia biến ghi chú hoặc tài liệu nguồn thành bài trình chiếu Web tương tác sắc nét, chuẩn dấu tiếng Việt, có bảng điều khiển diễn giả chuyên nghiệp và chạy hoàn toàn ngoại tuyến trong một file HTML duy nhất — **không yêu cầu cài Blender hay Unreal Engine** cho các dự án thông thường.

---

## Quy Trình 8 Bước Cho Người Dùng & AI Agent Mới

1. **Clone hoặc giải nén bản phát hành gọn (`cif-slides-v0.2.0-rc.5-portable.zip`)**
2. **Cài phụ thuộc Node.js `>= 20`:** `npm ci` (và tùy chọn Python Playwright Chromium để chạy QA tự động)
3. **Khám phá 43 năng lực đã kiểm chứng:** `node tools/cif.mjs registry --maturity STABLE_CORE`
4. **Khởi tạo dự án sạch từ tài liệu nguồn:** `node tools/cif.mjs init my-deck --from notes.md --profile INTERACTIVE` (giữ nguyên số âm như `-0,5°C`, `-18°C`, khoảng `15–20 phút`, tự làm sạch Markdown)
5. **Dựng cảnh theo `AGENTS.md` & `skills/cif-slides/SKILL.md`:** giữ nguyên `source_constraints`, không bịa số liệu, tự do chọn hệ nhận diện/kiểu chữ/mật độ/công nghệ đồ họa phù hợp đúng lĩnh vực (không sao chép khuôn mẫu một bài duy nhất)
6. **Chạy xem trước & bảng diễn giả (Studio):** `node tools/cif.mjs studio my-deck --port 4173`
7. **Kiểm chứng đa nhịp & pháp y hình ảnh:** `node tools/cif.mjs qa my-deck` và `node tools/cif.mjs forensics my-deck --micro-strip --crops`
8. **Đóng gói ngoại tuyến (`file:///`):** `node tools/cif.mjs build my-deck` → mang duy nhất file `dist/<slug>-offline.html` đi trình bày không cần mạng

---

## Kiểm Thử & Đóng Gói Phát Hành

```bash
npm test                # Chạy toàn bộ bộ kiểm thử tự động
npm run pack:release    # Tạo gói phân phối gọn sạch (loại bỏ dữ liệu riêng tư & video nghiên cứu)
npm run verify:release  # Xác minh checksum, không rò rỉ bí mật / dữ liệu khách hàng
```

## Giới Hạn Trung Thực Hiện Tại

- Chưa tuyên bố `v1.0.0` ổn định do cần tiếp tục kiểm chứng chuyển giao sáng tạo đa miền trên các agent độc lập và nghiệm thu trực tiếp của con người.
- QA tự động mô phỏng `1024×576` nhưng chưa thay thế mắt nhìn thực tế trên máy chiếu phòng họp (`UNVALIDATED_PHYSICAL_5M`).
- Mọi đánh giá AI đều mang nhãn `AI_ESTIMATED_REVIEW` / `UNVALIDATED_BY_HUMANS`; quyền duyệt cuối (`ACCEPTED`) và quyền quyết định giấy phép/publish thuộc duy nhất về Owner.
