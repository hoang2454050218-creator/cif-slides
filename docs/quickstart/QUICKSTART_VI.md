# Hướng Dẫn Bắt Đầu Nhanh — CIF Slides (`v0.1.0-rc.12`)

> Xem bản tổng quan dành cho người mới chưa quen dòng lệnh tại [BAT_DAU_O_DAY.md](../../BAT_DAU_O_DAY.md).

## 1. Chọn đúng mức đầu tư cho bài của bạn

| Mức độ | Khi nào nên chọn | Bạn cần chuẩn bị | Điểm mạnh |
| :--- | :--- | :--- | :--- |
| **`FAST`** | Bài 5 phút, họp nhóm, lớp học, kể chuyện tĩnh trang nhã | 1 câu mô tả hoặc ghi chú thô | `0 KB` thư viện nặng, chữ tiếng Việt sắc nét, sửa từng cảnh nhanh, hợp cả bài tĩnh |
| **`STANDARD`** | Giải thích cơ chế, dữ liệu, so sánh kịch bản quyết định | Tài liệu hoặc số liệu nguồn | Biểu đồ chuẩn tiếng Việt (`2,6 kWh/m³`), tương tác đổi giả định, 2 phương án thử trước |
| **`FLAGSHIP`** | Bài trọng điểm cần không gian thu phóng & minh họa sâu | Tài liệu đầy đủ | Camera thu phóng có chốt tọa độ chính xác (`data-world-pin`), mô phỏng vật lý gắn chặt nội dung |

## 2. Khởi tạo & kiểm tra trong 3 lệnh

```bash
# 1. Tạo khung sạch đúng chủ đề từ ghi chú thô (.md/.txt/.json/.csv/.html)
node tools/cif.mjs init projects/bai-cua-toi --from ghi-chu.md --profile FAST

# 2. Dựng bài, kiểm tra hiển thị 1600×900 & 1024×576, nhịp chuyển động và xuất bản offline
node tools/cif.mjs qa projects/bai-cua-toi

# 3. Khóa cảnh đã ưng trước khi sửa riêng cảnh khác
node tools/cif.mjs lock projects/bai-cua-toi scn-01-opening
```

## 3. Phím tắt khi đứng thuyết trình (Hoạt động cả trên file `dist/*-offline.html` khi mất mạng)

| Phím | Tác dụng |
| :--- | :--- |
| `→` / `Space` | Mở nhịp tiếp theo hoặc sang cảnh kế (bấm sớm để hoàn tất ngay hiệu ứng) |
| `←` | Lùi lại nhịp/cảnh trước và hiện lại nhãn đã thu |
| `?` | Mở bảng hướng dẫn nhanh ngay trên màn hình khi đứng nói |
| `N` | Xem ghi chú diễn giả kèm dòng báo **bấm `→` tiếp theo sẽ hiện gì** |
| `M` | Tắt/bật chuyển động (giữ đủ thông tin tĩnh dễ đọc) |
| `G` / `F` | Mở bảng toàn cảnh để nhảy nhanh (`G`) hoặc bật toàn màn hình (`F`) |
| `H` | Ẩn toàn bộ thanh điều khiển để màn chiếu khán giả sạch hoàn toàn |
| `W` | Mở cửa sổ Console Diễn giả riêng khi dùng 2 màn hình |
