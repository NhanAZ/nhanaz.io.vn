---
title: "Giao thức Minecraft Bedrock"
description: "Các lớp giao tiếp và cách đọc thông tin phiên bản của giao thức Bedrock."
category: technology
topics: [minecraft, bedrock, protocol, networking]
translationKey: bedrock-protocol
order: 22
---

## Các lớp giao tiếp

Bedrock trao đổi packet ứng dụng trên một kết nối có các lớp vận chuyển và xử lý dữ liệu bên dưới. Một datagram mạng và một packet Bedrock không nhất thiết tương ứng một đối một.

## Phiên bản game và phiên bản giao thức

Khi ghi nhận tương thích, cần lưu cả phiên bản game lẫn số giao thức. Tài liệu BES về 1.26.70 ghi số 2259. Đây là mốc đối chiếu của nghiên cứu đó, không phải khẳng định về bản mới nhất.

## Đọc thay đổi

So sánh schema, codec và kết quả kiểm thử của đúng phiên bản. Một tên packet giống nhau chưa bảo đảm mọi trường giữ nguyên. Đọc tiếp [cấu trúc packet](/wiki/minecraft/bedrock/packet/) và [RakNet](/wiki/minecraft/bedrock/raknet/).

## Bài liên quan

[Khi một bản cập nhật Bedrock thay đổi giao thức](/posts/khi-mot-ban-cap-nhat-bedrock-thay-doi-giao-thuc/)

## Ví dụ đọc một mốc

Bản đối chiếu 1.26.70 chuyển từ 1.26.66, tương ứng từ 2225 sang 2259. Nghiên cứu tách bản ổn định khỏi bản thử nghiệm và đối chiếu schema với các codec độc lập. Khi đọc báo cáo cũ, giữ nguyên mốc phiên bản của báo cáo.

## Nguồn và phạm vi

Ghi chép dựa trên tài liệu BES tại revision đã ghim `ef2b772`. [protocol-updates.md](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/protocol-updates.md) - [research/bedrock-ecosystem.md](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/research/bedrock-ecosystem.md) - [research/protocol-1.26.70.md](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/research/protocol-1.26.70.md)
