---
title: "Capture phiên Bedrock"
description: "Định dạng capture của BES, tính toàn vẹn và những gì phiên chưa chứng minh."
category: technology
topics: [minecraft, bedrock, capture, bes]
translationKey: bedrock-capture
order: 29
---

## Cấu trúc

Capture chuẩn của BES dùng thư mục gồm `manifest.json`, `events.jsonl` và các blob định danh bằng SHA-256. Manifest mô tả phiên, dòng sự kiện giữ thứ tự và blob lưu dữ liệu nhị phân được tham chiếu.

## Toàn vẹn và đầy đủ

Kiểm tra hash và tham chiếu giúp phát hiện dữ liệu hỏng hoặc thiếu trong những gì đã ghi. Một capture dừng sớm vẫn có thể vượt qua kiểm tra toàn vẹn. Đọc cả trạng thái kết thúc và các giới hạn được ghi trong manifest.

## Dữ liệu dẫn xuất

Ảnh, bản tóm tắt và bản xuất giúp đọc nhanh, nhưng cần giữ capture gốc để kiểm tra nguồn. Kiểm tra thông tin tài khoản và tài nguyên bên thứ ba trước khi chia sẻ. Xem [phân tích và xuất capture](/wiki/minecraft/bedrock/analysis/).

## Bài liên quan

[Một capture đáng tin cần lưu những gì?](/posts/mot-capture-dang-tin-can-luu-gi/)

## Các trường giúp truy vết

Sự kiện có ngữ cảnh phiên, kết nối, hướng và giai đoạn. Một sự kiện dẫn xuất có thể tham chiếu số thứ tự của sự kiện cha khi quan hệ được xác nhận. Cùng một blob có thể được nhiều sự kiện tham chiếu.

## Nguồn và phạm vi

Ghi chép dựa trên tài liệu BES tại revision đã ghim `ef2b772`. [capture-format.md](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/capture-format.md) - [session-artifacts.md](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/session-artifacts.md)
