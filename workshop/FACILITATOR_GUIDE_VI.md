# Hướng dẫn Dành cho Giảng viên & Điều phối viên Workshop (Facilitator Guide)

## 1. Mục tiêu Sư phạm

Workshop nhập môn **CIF Slides (Thời lượng mục tiêu: 45–60 phút)** giúp sinh viên các ngành (Kinh tế, Xã hội, Sư phạm, Kỹ thuật, Thiết kế) vượt qua tư duy *"bấm 1 nút ra slide đại trà"* để rèn luyện 4 năng lực cốt lõi thời đại AI:
1. **Tư duy biên tập thông tin**: Phân biệt điều nói bằng miệng (Speaker Notes) với điều chiếu lên màn hình.
2. **Chỉ đạo nghệ thuật có chủ đích**: Biết chọn bảng màu và kiểu chữ phù hợp bối cảnh phòng chiếu và chủ đề.
3. **Phản biện số liệu & thẩm mỹ**: Nhận diện biểu đồ cắt trục sai lệch, nhầm lẫn `%` với `điểm %`, và lỗi cắt dấu tiếng Việt.
4. **Cải tiến có kiểm soát (Scoped Refinement)**: Khóa phần đã tốt, yêu cầu sửa đúng điểm yếu và đòi hỏi bằng chứng kiểm chứng.

> **Lưu ý trung thực về chỉ tiêu thời gian:** Mục tiêu hoàn thành bài 3 slide + 1 vòng cải tiến trong **30–45 phút** đã được kiểm chứng kỹ thuật trên môi trường máy sạch, nhưng cần được bấm giờ thực nghiệm với nhóm sinh viên thật tại lớp học để hiệu chỉnh tốc độ mạng và thao tác làm quen lần đầu.

---

## 2. Kịch bản Điều phối 45 Phút trên Lớp

| Phút | Hoạt động | Vai trò Giảng viên | Đầu ra của Sinh viên |
| :--- | :--- | :--- | :--- |
| **00–07'** | Mở màn: Chiếu so sánh Slide v1 (chữ dày + lỗi tương phản) và Slide v2 trong `examples/vertical-slice-workshop` | Chỉ ra vì sao slide AI thông thường trông hào nhoáng nhưng rỗng thông tin | Hiểu quy tắc 3 giây và sự tách biệt Slide vs. Notes |
| **07–15'** | Thực hành Discovery & Chọn hướng (Bài tập 3 slide) | Hướng dẫn sinh viên chọn 1 trong 3 đề bài tại `EXERCISES_3_SLIDE_VI.md` và trả lời 4 câu hỏi của AI | Có `brief.json`, Storyboard 3 cảnh và chốt 1 trong 3 Creative Directions |
| **15–25'** | Dựng bản nháp đầu tiên (Build v1) | Quan sát, nhắc sinh viên không tự bịa số liệu trang trí | Mở được bài trình chiếu 3 slide chạy thật trên trình duyệt |
| **25–37'** | Phản biện chéo & Chỉnh sửa có khóa (Review & Refine) | Hai bạn ngồi cạnh đổi máy xem slide của nhau trong 2 phút, tìm **1 điểm khó đọc nhất**, khóa 2 slide còn lại và yêu cầu AI sửa | Có bản sửa v2 bảo toàn nguyên vẹn 2 slide đã khóa |
| **37–45'** | Kiểm chứng & Trình chiếu nhanh (Verify & Showcase) | Mời 2 nhóm mở file `*-offline.html` chiếu lên máy chiếu lớp học, bấm phím `N` xem Speaker Notes | Nắm vững quy trình `IDEA → BUILD → REVIEW → REFINE → VERIFY` |

---

## 3. Hai Phương án Hạ tầng Phòng Máy

- **Phương án A (Phòng máy có Coding Agent — Antigravity / Claude Code / Codex + Node 20+):** Giải nén sẵn thư mục `cif-slides` (đã kèm sẵn bộ font tiếng Việt offline trong `runtime/fonts/` — không cần tải font lúc học).
- **Phương án B (Giảng đường phổ thông sinh viên chỉ có Laptop cá nhân & AI Chat miễn phí):** Phát file `workshop/CHAT_ONLY_LITE_SKILL_VI.md` để sinh viên dán vào ChatGPT/Gemini/Claude Web, lưu đoạn mã HTML ra Desktop thành `bai-nhom.html` và nhấp đúp mở trình duyệt.
