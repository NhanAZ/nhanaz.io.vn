---
title: "Resource Pack trong Bedrock"
description: "Vòng đời thương lượng gói tài nguyên và ý nghĩa của từng loại bằng chứng."
category: technology
topics: [minecraft, bedrock, protocol]
translationKey: bedrock-resource-packs
order: 25
---

## Từ lời chào đến bộ gói

Server thông báo các gói có thể dùng, client trao đổi trạng thái và nhận dữ liệu cần thiết. Danh sách gói được áp dụng còn có thứ tự. Vì vậy một tập ZIP riêng lẻ chưa mô tả đầy đủ bộ gói của phiên.

## Ghi nhận và kiểm tra

BES lưu gói và liên hệ chúng với sự kiện nguồn khi quan sát được. Có thể gặp gói được giao qua URL hoặc qua kết nối. Giữ metadata của lời chào để phân biệt hai đường giao nhận.

## Giới hạn

Lưu đủ archive chưa chứng minh client đã vào thế giới. Việc chia sẻ gói còn phụ thuộc quyền sử dụng. Xem [capture](/wiki/minecraft/bedrock/capture/) trước khi xuất dữ liệu ra ngoài.

## Đọc một phiên mẫu

Nếu có lời chào và archive nhưng thiếu sự kiện vào thế giới, chỉ kết luận được về phần tài nguyên đã quan sát. Danh sách thứ tự áp dụng gói giúp giải thích trường hợp nhiều gói cùng cung cấp tài nguyên trùng tên.

## Nguồn và phạm vi

Ghi chép dựa trên tài liệu BES tại revision đã ghim `ef2b772`. [resource-packs.md](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/resource-packs.md) - [research/resource-pack-negotiation.md](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/research/resource-pack-negotiation.md) - [archive-handoff.md](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/archive-handoff.md)
