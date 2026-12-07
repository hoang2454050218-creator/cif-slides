# Bắt Đầu Ở Đây — CIF Slides `v0.2.0-rc.5`

> Tài liệu khởi hành 30 giây bằng tiếng Việt cho người dùng mới và AI coding agent. Chi tiết đầy đủ: [QUICKSTART_VI.md](./QUICKSTART_VI.md) · [README.vi.md](./README.vi.md) · [AGENTS.md](./AGENTS.md) · [docs/INSTALLATION.md](./docs/INSTALLATION.md).

## 1. Yêu Cầu Tối Thiểu
- **Node.js `>= 20`** (`npm ci`).
- **Python 3.11 + Playwright Chromium** (chỉ cần để chạy `cif qa` và `cif forensics` tự động).
- **Không bắt buộc cài Blender, Unreal Engine hay phần mềm 3D nặng** cho bài trình chiếu thông thường (`FAST`, `STANDARD`, `INTERACTIVE`, `FLAGSHIP` Web).

## 2. Lệnh Thực Tế Dùng Ngay
```bash
# Xem danh sách 43 năng lực thực tế
node tools/cif.mjs registry

# Khởi tạo bài mới từ ghi chú thật (không còn số liệu mẫu)
node tools/cif.mjs init bai-trinh-bay --from ghi-chu.md --profile STANDARD

# Mở CIF Slide Studio xem trực tiếp + bảng diễn giả hai màn hình
node tools/cif.mjs studio bai-trinh-bay --port 4173

# Chạy kiểm định trình duyệt (50/50 + Temporal QA) và pháp y hình ảnh
node tools/cif.mjs qa bai-trinh-bay
node tools/cif.mjs forensics bai-trinh-bay --micro-strip --crops

# Đóng gói 1 file HTML ngoại tuyến duy nhất mang sang máy khác không cần Internet
node tools/cif.mjs build bai-trinh-bay
```

## 3. Phím Tắt Khi Đứng Trình Bày
- `→` / `Space`: Qua nhịp tiếp theo (không bao giờ tự chạy vượt diễn giả)
- `←`: Lùi nhịp sạch sẽ
- `N`: Mở ghi chú diễn giả & xem trước nhịp kế tiếp
- `H`: Ẩn toàn bộ thanh điều khiển (sân khấu sạch `?chrome=0`)
- `F`: Toàn màn hình tự ẩn thanh công cụ
- `Alt+R` / `Shift+R`: Diễn lại nhịp hiện tại / chạy lại cảnh từ đầu
- `?`: Bật bảng phím tắt nhanh

## 4. Tích Hợp Với AI Coding Agent
Chỉ cần trỏ agent đọc **`AGENTS.md`** và **`skills/cif-slides/SKILL.md`** rồi đưa tài liệu nguồn. Hệ thống sẽ tự tách dữ liệu nguồn bất biến (`source_constraints`) khỏi dàn dựng linh hoạt theo lĩnh vực (`staging_suggestions`), không bao giờ tự đặt trạng thái `"ACCEPTED"`.
