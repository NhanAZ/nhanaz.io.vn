---
title: "Khi một bản cập nhật Bedrock thay đổi giao thức"
description: "Đợt đối chiếu 1.26.70 cho thấy vì sao cần theo dõi schema, codec và kiểm thử cùng nhau."
category: technology
topics: [minecraft, bedrock, protocol, testing]
translationKey: protocol-update
path: /posts/khi-mot-ban-cap-nhat-bedrock-thay-doi-giao-thuc/
date: "2026-12-27"
order: 24
---

## Chốt mốc trước khi so

Nghiên cứu 1.26.70 của BES ghi phiên bản giao thức 2259 và đối chiếu với mốc trước đó. Gắn số phiên bản vào kết quả giúp người đọc biết kết luận áp dụng cho lần cập nhật nào.

## Từ schema đến bộ đọc

Schema cho biết cấu trúc được công bố. Codec cho biết công cụ đang đọc và ghi những gì. Khi hai bên lệch nhau, cần kiểm tra trường nào thay đổi và dữ liệu nào đã được quan sát thực tế.

## Kiểm tra hồi quy

Một thay đổi có thể ảnh hưởng nhiều đường xử lý. Giữ ví dụ có nguồn, kiểm tra dữ liệu cũ và mới, rồi ghi lại phần chưa xác minh. Số 2259 ở đây là mốc nghiên cứu, không phải lời khẳng định về bản mới nhất.

Đọc [giao thức Minecraft Bedrock](/wiki/minecraft/bedrock/protocol/) để phân biệt phiên bản game và giao thức.

## Một thay đổi cụ thể

Bản đối chiếu 1.26.70 ghi 35 mục packet thay đổi, gồm 7 thêm, 2 bỏ và 26 sửa. Chẳng hạn NetworkSettings có thêm một trường một byte ở cuối. Bộ đọc và bộ ghi đều cần kiểm tra trường mới, cùng với các mẫu dữ liệu của phiên bản tương ứng.

## Nguồn và phạm vi

Ghi chép dựa trên tài liệu BES tại revision đã ghim `ef2b772`. [protocol-updates.md](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/protocol-updates.md) - [research/protocol-1.26.70.md](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/research/protocol-1.26.70.md)
