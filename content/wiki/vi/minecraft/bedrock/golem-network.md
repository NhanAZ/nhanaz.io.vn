---
title: "Golem Network"
description: "Chế độ kết nối Bedrock thực và phạm vi kiểm thử của nó."
category: technology
topics: [minecraft, bedrock, golem, networking, testing]
translationKey: golem-network
order: 32
---

## Kết nối qua giao thức

Golem Network dùng client Go để kết nối tới server Bedrock. Khác với mô phỏng trong tiến trình server, chế độ này đi qua đường kết nối mạng.

## Kịch bản và quan sát

Có thể điều khiển bằng yêu cầu JSON Lines hoặc kịch bản. Sự kiện mạng hỗ trợ kiểm tra diễn tiến của phiên và có thể được ghi vào capture.

## Giới hạn

Một client dòng lệnh không thay thế việc kiểm tra hình ảnh hay thao tác trên client thật. Ghi phiên bản và điều kiện kết nối khi báo cáo. Xem [các mức kiểm thử](/wiki/minecraft/bedrock/validation/).

## Bài liên quan

[Golem và bài toán kiểm thử Minecraft bằng tác nhân tự động](/posts/golem-va-bai-toan-kiem-thu-minecraft/)

## Ghi kết quả theo giai đoạn

Một phép thử có thể phân biệt kết nối, thương lượng tài nguyên và vào thế giới. Nếu dừng ở thương lượng, báo cáo giai đoạn đó cùng sự kiện quan sát được. Capture giúp xem lại diễn tiến sau khi kết nối đóng.

## Nguồn và phạm vi

Ghi chép dựa trên tài liệu BES tại revision đã ghim `ef2b772`. [golem-network.md](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/golem-network.md) - [decisions/0017-go-network-client-golem.md](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/decisions/0017-go-network-client-golem.md)
