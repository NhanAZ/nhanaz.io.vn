---
title: "Golem và bài toán kiểm thử Minecraft bằng tác nhân tự động"
description: "Hai cách quan sát hành vi server và giới hạn của từng cách kiểm thử."
category: technology
topics: [minecraft, bedrock, golem, testing, mcp]
translationKey: golem-testing
path: /posts/golem-va-bai-toan-kiem-thu-minecraft/
date: "2026-12-27"
order: 25
---

## Người chơi mô phỏng

Golem có thể điều khiển người chơi mô phỏng trong server thử nghiệm qua thành phần PHP. Cách này phù hợp khi cần kiểm tra logic plugin và đọc nhật ký hành vi ngay trong server.

## Một kết nối thật

Golem Network dùng client Go đi qua kết nối Bedrock. Nó trả lời những câu hỏi về diễn tiến giao thức mà mô phỏng trong tiến trình server không tự kiểm tra được.

## Điều khiển có giới hạn

MCP cho công cụ tương thích gửi yêu cầu và đọc kết quả qua giao diện cục bộ. Khi thiết kế kịch bản, cần xác định môi trường được phép, điều kiện đạt và điều kiện dừng. Cả hai chế độ đều chưa thay thế việc nhìn client đồ họa.

Xem [Golem](/wiki/minecraft/bedrock/golem/) và [Golem MCP](/wiki/minecraft/bedrock/golem-mcp/) để chọn phạm vi kiểm thử.

## Chọn theo câu hỏi

Nếu cần biết plugin có ghi nhận một hành động trong server, nhật ký mô phỏng giúp kiểm tra logic đó. Nếu cần biết phiên mạng đi tới bước vào thế giới hay chưa, dùng client mạng và ghi các sự kiện phiên. Hai kết quả trả lời hai câu hỏi khác nhau.

## Nguồn và phạm vi

Ghi chép dựa trên tài liệu BES tại revision đã ghim `ef2b772`. [golem.md](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/golem.md) - [golem-network.md](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/golem-network.md) - [golem-mcp.md](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/golem-mcp.md) - [decisions/0017-go-network-client-golem.md](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/decisions/0017-go-network-client-golem.md)
