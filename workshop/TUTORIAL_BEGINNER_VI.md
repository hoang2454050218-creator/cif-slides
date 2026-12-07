# Cẩm nang Thực hành Từng bước cho Người Mới (`v0.1.0-rc.12`)

> Nếu bạn mới mở CIF Slides lần đầu, hãy đọc qua [BAT_DAU_O_DAY.md](../BAT_DAU_O_DAY.md) trong 1 phút trước khi thực hành.

## Bước 1: Đưa tài liệu có sẵn trước khi trả lời câu hỏi
Thay vì ra lệnh chung chung *"Làm 10 slide về..."*, hãy gửi thẳng ghi chú thô hoặc file `.md`/`.txt`/`.csv` và nói rõ bối cảnh:

> *"Đây là ghi chú của mình, giúp mình kể lại trong 5 phút cho giảng viên và lớp. Nếu còn thiếu số liệu nào cứ đánh dấu rõ, phần cách trình bày bạn tự chọn giúp mình."*

- Agent sẽ **đọc hết những gì bạn đưa trước**, chỉ hỏi khi câu trả lời làm thay đổi mục tiêu, người nghe, thời lượng hoặc mức sáng tạo.
- Khi bạn nói **"bạn tự chọn"**, agent tự chọn hình thức phù hợp (kể cả phương án tĩnh nếu chủ đề không cần chuyển động) và ghi rõ lý do.

## Bước 2: Xem thử trên bản thật (`1024×576`) thay vì đọc mô tả dài
Mở file preview hoặc chạy `npm run studio` (mở `http://127.0.0.1:4173`):
1. Bấm `→` qua từng nhịp: mỗi lần bấm có đúng **một tiêu điểm** không, nhãn nhịp cũ đã rút gọn chưa?
2. Bấm `M` (tắt chuyển động): ảnh tĩnh có còn đủ nghĩa không?
3. Mở ghi chú diễn giả (`N`): phần giải thích dài, số liệu phụ và nguồn đã nằm gọn trong ghi chú chưa?

## Bước 3: Khóa cảnh đã ưng & yêu cầu sửa đúng một cảnh
Khi Cảnh 1 đã đạt và bạn chỉ muốn chỉnh Cảnh 2, chỉ cần nói:

> *"Giữ nguyên cảnh 1 giúp mình (khóa lại), làm cảnh 2 bớt chữ và dễ hiểu hơn."*

CIF sẽ khóa cả mã HTML, ghi chú, số liệu ràng buộc và ảnh chuẩn của Cảnh 1 (`cif lock`), chỉ chỉnh Cảnh 2 rồi chạy `cif qa` xác nhận Cảnh 1 không hề bị thay đổi.

## Bước 4: Mang đi thuyết trình khi mất mạng
Chép **duy nhất 1 file** `dist/<ten-bai>-offline.html` sang USB hoặc máy tính phòng học. Nhấp đúp mở trình duyệt và bấm **`?`** nếu cần nhắc nhanh phím điều khiển khi đứng nói (`→`/`Space`, `←`, `N`, `M`, `H`).
