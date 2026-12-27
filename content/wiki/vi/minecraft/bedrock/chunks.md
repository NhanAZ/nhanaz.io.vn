---
title: "Chunk và subchunk trong Bedrock"
description: "Cách đọc phần địa hình đã quan sát, palette và giới hạn của bản dựng thế giới."
category: technology
topics: [minecraft, bedrock, nbt]
translationKey: bedrock-chunks
order: 26
---

## Chia vùng địa hình

Chunk biểu diễn một vùng theo mặt phẳng ngang. Subchunk chia vùng đó theo chiều cao thành các phần nhỏ hơn. Dữ liệu block có thể dùng palette để ánh xạ chỉ số sang trạng thái block.

## Dữ liệu client nhìn thấy

Client chỉ nhận các phần cần cho phiên hiện tại. Cập nhật block, dữ liệu block actor và thông tin thực thể có thể đến ở các sự kiện riêng. Cần giữ thứ tự và nguồn của chúng khi dựng lại.

## Giới hạn khi xuất thế giới

Palette không phải lúc nào cũng đủ để suy ra tên block. Vùng chưa quan sát không thể được khẳng định là trống. Khi ghép nhiều phiên, phải xác định rõ nguồn và xử lý xung đột. Xem [NBT](/wiki/minecraft/bedrock/nbt/).

## Bài liên quan

[Từ dữ liệu phiên kết nối đến một thế giới Minecraft](/posts/tu-du-lieu-phien-den-mot-the-gioi-minecraft/)

## Ghép các quan sát

Một bản ghi cột đầy đủ có thể được theo sau bởi cập nhật block riêng lẻ. Khi dựng lại, áp dụng cập nhật theo thứ tự của nguồn đó. Với nhiều phiên, cần chỉ định thứ tự ghép và kiểm tra định danh trước khi dùng dữ liệu.

## Nguồn và phạm vi

Ghi chép dựa trên tài liệu BES tại revision đã ghim `ef2b772`. [research/world-sections.md](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/research/world-sections.md) - [research/world-save.md](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/research/world-save.md) - [decisions/0025-world-composition.md](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/decisions/0025-world-composition.md)
