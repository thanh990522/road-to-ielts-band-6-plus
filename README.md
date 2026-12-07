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
| 1 | `lessons/topic-01-people-identity-relationships/` |
| 2 | `lessons/topic-02-home-neighbourhood-city-life/` |
| 3 | `lessons/topic-03-work-study-the-changing-workplace/` |
| 4 | `lessons/topic-04-food-diet-daily-routine/` ✅ |

## Thêm một bài mới (ví dụ bài 1)

1. Đổi tên file bài thành `index.html` và đặt vào `lessons/topic-01-people-identity-relationships/`.
   Nếu bài có audio, đặt các file mp3 vào thư mục `audio/` bên cạnh (bài dùng đường dẫn `audio/lp1.mp3` …).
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
- Giới hạn hiện tại: dữ liệu nằm trong trình duyệt (localStorage, khoá `rti-v1`) của từng máy. Đổi máy, đổi trình duyệt hoặc xoá dữ liệu trình duyệt thì không còn. Giáo viên chưa xem được trực tiếp; cần phần admin bên dưới.

## Homework

Mỗi bài trong `data/lessons.js` có `"homework": { "status": "soon", "path": null }`.

| status | Hiển thị |
|---|---|
| `soon` | Sắp có (mặc định) |
| `open` | Đang mở; điền `path` tới trang bài tập, ví dụ `"lessons/topic-04-food-diet-daily-routine/homework/"` |
| `closed` | Đã đóng |

Hiện tại đóng/mở bằng cách sửa file này. Khi có tài khoản admin, việc đóng/mở sẽ chuyển sang dashboard.

## Kết nối tài khoản admin (giai đoạn sau)

GitHub Pages chỉ phục vụ file tĩnh, nên phần admin cần thêm một nơi lưu dữ liệu chung. Code đã chuẩn bị sẵn:

- Mỗi thao tác (đăng nhập tên, mở phần học, kết quả bài) được ghi vào hàng đợi `outbox` theo dạng
  `{ type, at, student, name, lesson, unit, kind, n, m, done, revealed }` (xem `RTI.outbox()` trong `assets/rti-core.js`).
  Khi có máy chủ, chỉ cần gửi hàng đợi này lên.
- Mỗi học viên có mã riêng (`student`), mỗi bài một `slug`, mỗi mục một mã cố định (`drill:lp1`, `test:rp2`, `review:0`…),
  nên dashboard admin có thể dựng bảng: học viên × bài × mục.

Các việc phần admin sẽ làm: đăng nhập admin, xem kết quả homework và bài học của từng học viên, đóng/mở bài và homework,
bảng tổng quan theo học viên.

## Xuất bản bằng GitHub Pages

Settings → Pages → *Build and deployment* → Source: **Deploy from a branch** → chọn nhánh chứa các file này và thư mục **/ (root)** → Save.
File `.nojekyll` giữ nguyên các file tĩnh, không qua Jekyll.
