---
title: "Golem MCP"
description: "Giao diện MCP cục bộ để điều khiển và truy vấn Golem."
category: technology
topics: [bedrock, golem, mcp, testing]
translationKey: golem-mcp
order: 33
---

## Vai trò

MCP cung cấp giao diện để công cụ tương thích gửi yêu cầu và đọc kết quả Golem. Khả năng thực tế phụ thuộc chế độ Golem đang chạy.

## Ranh giới truy cập

Tích hợp dùng luồng vào ra chuẩn trên máy cục bộ. Quyền truy cập tiến trình và dữ liệu của server thử nghiệm cần được quản lý như các công cụ cục bộ khác.

## Trước khi kiểm thử

Đọc khả năng được công bố, chọn môi trường thử nghiệm được phép và xác định điều kiện dừng. Xem [Golem](/wiki/minecraft/bedrock/golem/) và [Golem Network](/wiki/minecraft/bedrock/golem-network/) để hiểu hai phạm vi quan sát.

## Bài liên quan

[Golem và bài toán kiểm thử Minecraft bằng tác nhân tự động](/posts/golem-va-bai-toan-kiem-thu-minecraft/)

## Phạm vi mỗi tiến trình

Chế độ đọc capture truy vấn dữ liệu đã có. Chế độ mạng mở một kết nối theo cấu hình, còn chế độ mô phỏng dùng dữ liệu GolemAgent của server thử nghiệm. Cấu hình từng chế độ riêng và chỉ cho host đáng tin truy cập.

## Nguồn và phạm vi

Ghi chép dựa trên tài liệu BES tại revision đã ghim `ef2b772`. [golem-mcp.md](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/golem-mcp.md) - [decisions/0020-golem-mcp.md](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/decisions/0020-golem-mcp.md)
