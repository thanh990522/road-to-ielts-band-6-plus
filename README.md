# Road to IELTS 6.0+ · Thư viện bài dạy

Trang lưu trữ bài dạy IELTS lộ trình B1 → Band 6.0+, Phase 1 (24 chủ đề).
Mỗi bài là một buổi học hoàn chỉnh gồm Listening · Reading · Writing · Speaking · Review.

## Cấu trúc thư mục

```
index.html                 trang thư viện (danh sách 24 chủ đề, tìm kiếm, lọc)
assets/site.css            giao diện thư viện (cùng hệ màu, font với các bài học)
assets/site.js             vẽ danh sách từ data/lessons.js
assets/rti-core.js         học viên + lưu tiến độ (dùng chung mọi trang)
assets/rti-lesson.js       gắn vào trang bài: hỏi tên, ghi nhận kết quả, nút Homework, bảng Tiến độ
homework/index.html        trang Homework (hiện trạng thái từng bài)
admin/                     trang Admin (đọc kết quả từ Google Sheet)
apps-script/               mã Google Apps Script + hướng dẫn cài đặt
data/config.js             URL Web app của Apps Script
assets/favicon.svg
data/lessons.js            dữ liệu 24 buổi (lấy từ sheet Syllabus của file kế hoạch Phase 1)
lessons/
  topic-04-food-diet-daily-routine/
    index.html             bài 4 · Food, Diet & Daily Routine
    audio/lp1.mp3 … lp4.mp3  audio 4 part Listening
```

## Đặt tên bài

Mỗi bài nằm trong `lessons/topic-NN-<tên-chủ-đề>/index.html`. Tên đã chuẩn bị sẵn cho các bài sắp đưa lên:

| Buổi | Thư mục |
|---|---|
| 1 | `lessons/topic-01-people-identity-relationships/` ✅ |
| 2 | `lessons/topic-02-home-neighbourhood-city-life/` ✅ |
| 3 | `lessons/topic-03-work-study-the-changing-workplace/` ✅ |
| 4 | `lessons/topic-04-food-diet-daily-routine/` ✅ |

## Thêm một bài mới (ví dụ bài 1)

1. Đổi tên file bài thành `index.html` và đặt vào `lessons/topic-01-people-identity-relationships/`.
   Nếu bài có audio, đặt các file mp3 vào thư mục `audio/` bên cạnh (bài dùng đường dẫn `audio/lp1.mp3` …).
   Khi bài chưa có mp3 (`const HAS_MP3 = false;` trong file bài), trình duyệt đọc transcript bằng giọng máy (Web Speech API). Khi có mp3, đặt vào `audio/`, đổi thành `true` và thêm `"audio": "mp3"` vào mục của bài trong `data/lessons.js` (trang chủ dựa vào trường này để ghi “có audio mp3”).
2. Mở `data/lessons.js`, tìm mục `"n": 1`, sửa:
   ```js
   "status": "published",
   "path": "lessons/topic-01-people-identity-relationships/",
   "publishedAt": "YYYY-MM-DD",
   ```
   Bài có `publishedAt` mới nhất sẽ hiện ở mục “Bài mới nhất” trên trang chủ.
3. Thêm nút về thư viện vào phần `<div class="tools">` của bài:
   `<a class="home" href="../../">← Thư viện</a>` (CSS mẫu có trong bài 4).
4. Dán 3 dòng sau ngay trước `</body>` của bài để có hỏi tên, theo dõi tiến độ và nút Homework:
   ```html
   <script src="../../data/lessons.js"></script>
   <script src="../../data/config.js"></script>
   <script src="../../assets/rti-core.js"></script>
   <script src="../../assets/rti-lesson.js" data-root="../../"></script>
   ```

Trạng thái trong `data/lessons.js`: `published` = đã có · `coming` = sắp cập nhật · `planned` = trong lộ trình.

## Học viên & theo dõi tiến độ

- Lần đầu mở trang (thư viện, bài học hoặc Homework), học viên được hỏi họ tên. Có thể đổi học viên bằng nút tên ở góc trên.
- Trong bài học, một mục được tính **đã làm** khi học viên:
  - bấm **Check** ở bài điền từ của mỗi part (Listening, Reading, Writing, Speaking);
  - bấm **Submit** ở bài test (Listening 4 part, Reading 3 passage);
  - trả lời hết một bộ **Review**.
  Chỉ bấm “Show answers” thì không tính. Bài 4 có 21 mục: 12 bài điền từ, 7 bài test, 2 bộ Review.
- Điểm cao nhất, số lần làm, thời gian làm gần nhất và các tab đã mở đều được lưu.
- Trang chủ có mục **Tiến độ của tôi** (bảng tổng hợp theo bài) và nút **Sao chép báo cáo** để học viên gửi cho giáo viên.
- Dữ liệu luôn lưu trong trình duyệt (localStorage, khoá `rti-v1`); khi đã kết nối Google Sheets thì được gửi lên để giáo viên xem ở trang Admin.

## Homework

Mỗi bài trong `data/lessons.js` có `"homework": { "status": "soon", "path": null }`.

| status | Hiển thị |
|---|---|
| `soon` | Sắp có (mặc định) |
| `open` | Đang mở; điền `path` tới trang bài tập, ví dụ `"lessons/topic-04-food-diet-daily-routine/homework/"` |
| `closed` | Đã đóng |

Khi chưa kết nối Google Sheets, đóng/mở bằng cách sửa file này. Khi đã kết nối, dùng trang Admin.

## Admin & Google Sheets

- `apps-script/Code.gs`: máy chủ Google Apps Script (dán vào Google Sheet). Lưu học viên, kết quả, nhật ký thao tác, đóng/mở bài và homework.
- `data/config.js`: dán URL Web app vào `endpoint`. Để trống thì trang chạy như cũ, chỉ lưu trên máy học viên.
- `admin/`: trang Admin (đăng nhập bằng mật khẩu): tổng quan từng học viên, chi tiết từng mục, đóng/mở bài & homework, hoạt động gần đây, tải CSV.
- Hướng dẫn cài đặt từng bước: **[apps-script/HUONG-DAN.md](apps-script/HUONG-DAN.md)**.

Khi đã kết nối, trạng thái bài học và homework lấy từ sheet **Lessons** (trang Admin) thay cho `data/lessons.js`.

## Xuất bản bằng GitHub Pages

Settings → Pages → *Build and deployment* → Source: **Deploy from a branch** → chọn nhánh chứa các file này và thư mục **/ (root)** → Save.
File `.nojekyll` giữ nguyên các file tĩnh, không qua Jekyll.
