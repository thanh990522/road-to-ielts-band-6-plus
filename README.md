# Road to IELTS 6.0+ · Thư viện bài dạy

Trang lưu trữ bài dạy IELTS lộ trình B1 → Band 6.0+, Phase 1 (24 chủ đề).
Mỗi bài là một buổi học hoàn chỉnh gồm Listening · Reading · Writing · Speaking · Review.

## Cấu trúc thư mục

```
index.html                 trang thư viện (danh sách 24 chủ đề, tìm kiếm, lọc)
assets/site.css            giao diện thư viện (cùng hệ màu, font với các bài học)
assets/site.js             vẽ danh sách từ data/lessons.js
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
3. (Tuỳ chọn) thêm nút về thư viện vào phần `<div class="tools">` của bài:
   `<a class="home" href="../../">← Thư viện</a>` (CSS mẫu có trong bài 4).

Trạng thái trong `data/lessons.js`: `published` = đã có · `coming` = sắp cập nhật · `planned` = trong lộ trình.

## Xuất bản bằng GitHub Pages

Settings → Pages → *Build and deployment* → Source: **Deploy from a branch** → chọn nhánh chứa các file này và thư mục **/ (root)** → Save.
File `.nojekyll` giữ nguyên các file tĩnh, không qua Jekyll.
