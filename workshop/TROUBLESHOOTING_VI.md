# Xử Lý Sự Cố Thường Gặp (Troubleshooting cho Người Mới)

## 1. Mở file HTML trên điện thoại thấy chữ bị nhỏ?
- **Giải pháp:** Bấm nút **`Đọc`** ở thanh góc dưới bên phải (hoặc nhấn phím **`D`** trên bàn phím). Bài trình chiếu sẽ lập tức chuyển sang **Chế độ Đọc cuộn dọc (Reader Mode)** to rõ như bài báo điện tử!

## 2. Mang sang máy tính phòng học không có mạng Internet có bị lỗi font tiếng Việt không?
- **Giải pháp:** Hãy copy file nằm trong thư mục **`dist/<ten-bai>-offline.html`** (thay vì chỉ copy `index.html` rời). File `*-offline.html` đã được CIF Slides nhúng trực tiếp các tập tin font `Be Vietnam Pro`, `Lora`, `Noto Serif`, `JetBrains Mono` dạng nhị phân ngay bên trong — mở giữa phòng thi rớt mạng vẫn hiển thị chuẩn 100% dấu tiếng Việt và ký hiệu `₫`.

## 3. AI báo lỗi `Scene lock verification failed` khi chạy `build`?
- **Nguyên nhân (Tính năng bảo vệ!):** Điều này có nghĩa là một slide bạn đã bấm **Khóa bảo toàn (`LOCKED`)** vừa bị sửa nhầm mà chưa được mở khóa.
- **Giải pháp:**
  - Nếu bạn **không muốn** sửa slide đó: yêu cầu AI khôi phục lại đúng file `scenes/scn-XX.html` đã khóa (`git checkout -- ...`).
  - Nếu bạn **thực sự muốn** cho phép sửa lại slide đó: bấm nút **Mở khóa Slide** trong CIF Slide Studio hoặc chạy `node tools/cif.mjs unlock <thu-muc-du-an> <scene_id> --reason "Cho phép cập nhật số liệu mới"`.

## 4. Muốn xuất ra file PDF để nộp LMS / in phát tay thì làm thế nào?
- **Giải pháp:** Mở bài trình chiếu trên Chrome hoặc Microsoft Edge, nhấn **`Ctrl + P`** (hoặc `Cmd + P` trên Mac) → chọn **Save as PDF**, bật ô **Background graphics (Đồ họa nền)**. CSS in ấn `@media print` của CIF Slides đã tự động căn vừa khít từng slide thành 1 trang ngang 16:9 sắc nét và ẩn toàn bộ nút điều khiển!

## 5. Muốn xuất sang PowerPoint (`.pptx`) thì phần nào sửa được?
- Chạy `node tools/cif.mjs export-pptx <thu-muc-du-an>`. File `dist/*.pptx` giữ nguyên 100% bố cục thị giác và dấu tiếng Việt cùng toàn bộ **Ghi chú diễn giả (Speaker Notes) chỉnh sửa được trực tiếp trong PowerPoint**, tuy nhiên các thanh trượt tương tác trực tiếp sẽ giữ ở trạng thái tĩnh mặc định.
