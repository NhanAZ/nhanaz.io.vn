---
title: "Cấu trúc packet Bedrock"
description: "Phân biệt packet, trường dữ liệu và bằng chứng về vị trí byte trên đường truyền."
category: technology
topics: [minecraft, bedrock, protocol, capture]
translationKey: bedrock-packet
order: 23
---

## Packet và trường dữ liệu

Packet là đơn vị thông điệp mà bộ giải mã nhận biết. Các trường bên trong có thể là số, chuỗi, danh sách hoặc cấu trúc lồng nhau. Cách đọc phụ thuộc loại packet và phiên bản giao thức.

## Vị trí byte có nghĩa gì?

Muốn gắn một trường với byte gốc, cần biết bộ đọc đã tiêu thụ những byte nào. Mã hóa lại một giá trị đã giải mã có thể tạo biểu diễn khác, nên không đủ để chứng minh vị trí ban đầu.

## Phần chưa giải mã

Giữ byte chưa hiểu cùng ngữ cảnh nguồn. Không tự đặt tên cho trường chỉ vì giá trị trông quen. [Capture](/wiki/minecraft/bedrock/capture/) giúp giữ dấu vết để đối chiếu khi bộ giải mã thay đổi.

## Bài liên quan

[Một packet đi qua những lớp nào trong Minecraft Bedrock?](/posts/mot-packet-bedrock-di-qua-nhung-lop-nao/)

## Ví dụ về ranh giới trường

Một chuỗi có thể có phần độ dài và phần nội dung. Muốn chỉ ra đoạn byte của nội dung, bộ đọc cần ghi vị trí trước và sau khi đọc nó. Nếu bộ đọc chỉ trả chuỗi, vị trí ban đầu chưa được xác nhận.

## Nguồn và phạm vi

Ghi chép dựa trên tài liệu BES tại revision đã ghim `ef2b772`. [research/wire-fields.md](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/research/wire-fields.md) - [research/capture-observability.md](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/research/capture-observability.md)
