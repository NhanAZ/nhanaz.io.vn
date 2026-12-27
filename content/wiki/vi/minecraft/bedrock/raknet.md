---
title: "RakNet trong Bedrock"
description: "Vai trò của lớp vận chuyển và giới hạn khi quan sát packet Bedrock."
category: technology
topics: [minecraft, bedrock, networking, protocol]
translationKey: bedrock-raknet
order: 24
---

## Lớp vận chuyển

RakNet đảm nhiệm phần vận chuyển bên dưới thông điệp Bedrock. Dữ liệu có thể được chia, ghép và xử lý trước khi bộ giải mã ứng dụng nhìn thấy nó.

## Hai điểm quan sát

Capture ở mức packet ứng dụng có thể chứa payload sau giải nén và giải mã. Nó không tự động chứa nguyên datagram UDP đã đến socket. Bằng chứng ở mức transport cần được ghi tại ranh giới riêng.

## Khi so sánh dữ liệu

Ghi rõ đang so byte ở socket, thông điệp đã ghép hay packet ứng dụng. Nếu thiếu ranh giới này, số lượng và kích thước rất dễ bị diễn giải sai. Xem [cấu trúc packet](/wiki/minecraft/bedrock/packet/).

## Bài liên quan

[Một packet đi qua những lớp nào trong Minecraft Bedrock?](/posts/mot-packet-bedrock-di-qua-nhung-lop-nao/)

## Khi đếm dữ liệu

Một bản ghi ở mức transport và một bản ghi ở mức ứng dụng có thể cùng mô tả dữ liệu của một phiên. Chọn một ranh giới khi tính tổng byte để tránh cộng hai lần. Ghi rõ hướng truyền và kết nối đi kèm.

## Nguồn và phạm vi

Ghi chép dựa trên tài liệu BES tại revision đã ghim `ef2b772`. [decisions/0023-raknet-datagrams.md](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/decisions/0023-raknet-datagrams.md) - [research/capture-observability.md](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/research/capture-observability.md)
