# Kết nối Google Sheets cho trang Admin

Làm một lần, khoảng 10 phút. Cần một tài khoản Google (nên dùng tài khoản của giáo viên).

## Bước 1 · Tạo Google Sheet

1. Vào https://sheets.new để tạo bảng tính mới.
2. Đặt tên, ví dụ **Road to IELTS · Kết quả học viên**.

## Bước 2 · Dán mã Apps Script

1. Trong Google Sheet: menu **Tiện ích mở rộng → Apps Script** (tiếng Anh: *Extensions → Apps Script*).
2. Xoá hết nội dung có sẵn trong file `Mã.gs` (`Code.gs`).
3. Mở file [`apps-script/Code.gs`](Code.gs) trong repo này, sao chép **toàn bộ** và dán vào.
4. Ở dòng đầu, đổi mật khẩu admin:
   ```js
   const ADMIN_PASSWORD = 'DOI-MAT-KHAU-NAY';
   ```
   thành mật khẩu của bạn (ít nhất 8 ký tự), ví dụ `const ADMIN_PASSWORD = 'ielts-co-lan-2026';`
5. Bấm biểu tượng **Lưu** (💾).

## Bước 3 · Chạy setup một lần

1. Ở thanh trên, chọn hàm **setup** trong ô danh sách hàm, bấm **Chạy** (*Run*).
2. Google hỏi quyền: **Xem xét quyền → chọn tài khoản → Nâng cao (Advanced) → Đi tới … (không an toàn) → Cho phép**.
   Cảnh báo này xuất hiện với mọi script tự viết chưa được Google duyệt; script chỉ đọc/ghi trong bảng tính này.
3. Khi chạy xong, quay lại Google Sheet sẽ thấy 4 sheet: **Students, Progress, Events, Lessons**.

## Bước 4 · Triển khai thành Web app

1. Bấm **Triển khai → Tùy chọn triển khai mới** (*Deploy → New deployment*).
2. Bấm biểu tượng bánh răng cạnh "Chọn loại", chọn **Ứng dụng web** (*Web app*).
3. Điền:
   - **Thực thi với tư cách** (*Execute as*): **Tôi** (*Me*)
   - **Người có quyền truy cập** (*Who has access*): **Bất kỳ ai** (*Anyone*)
4. Bấm **Triển khai**, rồi sao chép **URL ứng dụng web**. URL có dạng:
   `https://script.google.com/macros/s/AKfy..../exec`

> "Bất kỳ ai" là bắt buộc để trang của học viên gửi được kết quả mà không cần đăng nhập Google.
> Dữ liệu admin vẫn được bảo vệ bằng mật khẩu ở Bước 2.

## Bước 5 · Dán URL vào trang web

Mở file `data/config.js` trong repo và dán URL vào:

```js
window.RTI_CONFIG = {
  endpoint: "https://script.google.com/macros/s/AKfy..../exec"
};
```

Hoặc gửi URL cho Claude để cập nhật giúp. Sau khi đẩy lên GitHub, đợi 1–2 phút để GitHub Pages cập nhật.

## Bước 6 · Kiểm tra

1. Mở trang thư viện, nhập một tên thử, vào bài 4, làm một bài điền từ và bấm **Check**.
2. Trong mục **Tiến độ của tôi** ở trang chủ sẽ thấy dòng "Đã đồng bộ với giáo viên".
3. Mở Google Sheet → sheet **Students** và **Progress** sẽ có dữ liệu.
4. Mở trang Admin: `https://<tên-github>.github.io/road-to-ielts-band-6-plus/admin/`, đăng nhập bằng mật khẩu ở Bước 2.

## Dùng trang Admin

| Khu vực | Làm gì |
|---|---|
| Ô số liệu | Số học viên, số người hoạt động trong 7 ngày, % hoàn thành trung bình, số bài test đã nộp, điểm test trung bình |
| Tổng quan học viên | Mỗi học viên một dòng: % từng bài, tổng %, điểm test, lần hoạt động cuối. Bấm tiêu đề cột để sắp xếp, bấm tên để xem chi tiết từng mục |
| Đóng / mở bài & homework | Bật/tắt bài học; chọn homework Sắp có / Đang mở / Đã đóng và dán link homework (trang trong repo hoặc link Google Form). Bấm **Lưu** |
| Hoạt động gần đây | 40 thao tác mới nhất của học viên |
| Tải CSV | Xuất bảng tổng quan để mở bằng Excel / Google Sheets |

Có thể sửa trực tiếp sheet **Lessons** trong Google Sheet: cột `lesson_open` (TRUE/FALSE), `homework_status` (soon/open/closed), `homework_path`.

## Khi sửa mã Apps Script sau này

Sửa xong, vào **Triển khai → Quản lý các lần triển khai → ✏️ Chỉnh sửa → Phiên bản: Phiên bản mới → Triển khai**.
Làm như vậy URL giữ nguyên, không phải sửa `data/config.js`.

Đổi mật khẩu admin: sửa `ADMIN_PASSWORD` rồi chạy lại hàm `setup`.

## Cần biết

- **Nhận diện học viên bằng tên.** Học viên học trên nhiều máy, chỉ cần gõ đúng họ tên (không phân biệt hoa thường) là được gộp làm một. Hai học viên trùng tên sẽ bị gộp, nên dặn học viên nhập đầy đủ họ tên.
- **Không có mật khẩu cho học viên.** Ai biết tên người khác vẫn có thể gõ tên đó. Phù hợp cho lớp học; nếu cần đăng nhập thật thì phải chuyển sang Firebase/Supabase.
- **Khoá bài là khoá trên giao diện.** File bài vẫn nằm công khai trên GitHub Pages; người rành kỹ thuật vẫn mở được. Đủ dùng để điều phối lớp, không phải bảo mật nội dung.
- **Mất mạng không mất dữ liệu.** Kết quả luôn lưu trên máy học viên trước, và được gửi lại khi có mạng.
- **Giới hạn của Google:** Apps Script miễn phí đủ cho lớp vài chục học viên. Mỗi lần học viên làm bài là một yêu cầu nhỏ, được gom lại trước khi gửi.
