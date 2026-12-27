---
title: "Golem"
description: "Kiểm thử hành vi trên server được kiểm soát bằng Golem."
category: technology
topics: [minecraft, bedrock, golem, testing]
translationKey: golem
order: 31
---

## Mô phỏng phía server

Golem có chế độ dùng thành phần PHP trên server thử nghiệm để điều khiển người chơi mô phỏng. Kịch bản mô tả thao tác và điều kiện cần kiểm tra.

## Đọc kết quả

Nhật ký cho biết thành phần mô phỏng đã quan sát hay thực hiện điều gì. Kết quả này hữu ích cho logic server và plugin, nhưng không chứng minh một client đồ họa đã hiển thị đúng.

## Chọn chế độ

Dùng [Golem Network](/wiki/minecraft/bedrock/golem-network/) khi câu hỏi liên quan đến kết nối giao thức thực. [Golem MCP](/wiki/minecraft/bedrock/golem-mcp/) cung cấp giao diện điều khiển cục bộ cho công cụ tương thích. Chỉ chạy trên môi trường được phép.

## Bài liên quan

[Golem và bài toán kiểm thử Minecraft bằng tác nhân tự động](/posts/golem-va-bai-toan-kiem-thu-minecraft/)

## Một kịch bản kiểm thử

Ví dụ, kịch bản có thể tạo người chơi mô phỏng, gửi một tin nhắn thử và kiểm tra nhật ký nhận được. Kết quả cần ghi rõ server và bản dựng đã chạy. Dùng server dùng riêng cho thử nghiệm vì thao tác có thể đổi trạng thái thế giới.

## Nguồn và phạm vi

Ghi chép dựa trên tài liệu BES tại revision đã ghim `ef2b772`. [golem.md](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/golem.md) - [research/golem-development-runtime.md](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/research/golem-development-runtime.md)
