---
title: Cách viết bài bằng Markdown
description: Thêm trang Wiki, Docs hoặc Blog bằng file Markdown trong repository.
category: technology
topics: [web]
translationKey: writing
order: 10
---
## Chọn thư mục

Đặt file trong `content/wiki/vi/`, `content/docs/vi/` hoặc `content/blog/vi/`. Tên file trở thành một phần của URL. Dùng `index.md` để tạo trang đầu của một thư mục.

## Thêm thông tin đầu file

Mỗi file bắt đầu bằng phần thông tin giữa hai dòng `---`.

```yaml
---
title: Tên trang
description: Một câu mô tả trang.
translationKey: ten-trang
category: technology
topics: [web]
order: 20
---
```

## Viết và dịch

Viết nội dung bên dưới phần thông tin. Dùng `##` và `###` cho đề mục. Bản tiếng Anh nằm trong thư mục `en` tương ứng và dùng cùng `translationKey` để nối hai trang.

## Chọn danh mục và chủ đề

Mỗi trang có một mã `category` và có thể có nhiều mã `topics`. Danh sách mã nằm trong `lib/taxonomy.js`. Dùng cùng mã cho cả hai bản ngôn ngữ để bộ lọc hoạt động nhất quán.

Với bài HTML cũ, danh mục được khai báo trong `lib/content-catalog.js`. Khi thêm bài HTML, cập nhật bảng `blogTaxonomy` theo slug tiếng Việt.

## Xem trên máy

Chạy `npm run dev` từ thư mục dự án. Khi thêm file mới, khởi động lại máy chủ nếu trang chưa xuất hiện.
