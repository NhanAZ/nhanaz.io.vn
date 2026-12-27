---
title: "NBT trong Bedrock"
description: "Kiểu dữ liệu NBT và lý do biểu diễn trên mạng khác dữ liệu lưu trên đĩa."
category: technology
topics: [minecraft, bedrock, nbt]
translationKey: bedrock-nbt
order: 27
---

## Dữ liệu có kiểu

NBT lưu dữ liệu bằng các tag có kiểu, gồm số, chuỗi, danh sách và compound. Kiểu của phần tử vẫn có ý nghĩa ngay cả khi danh sách rỗng.

## Mạng và đĩa

Biến thể NBT dùng trong packet và dạng lưu trên đĩa có quy ước mã hóa khác nhau. Không nên lấy một cấu trúc map không giữ kiểu rồi coi kết quả mã hóa lại là bản gốc.

## Khi chuyển đổi

Giữ kiểu tag, giới hạn độ sâu và kích thước đầu vào. Nếu gặp phần chưa hiểu, lưu nguồn để kiểm tra lại. [Chunk và subchunk](/wiki/minecraft/bedrock/chunks/) có thể đi kèm dữ liệu block actor dùng NBT.

## Bài liên quan

[Từ dữ liệu phiên kết nối đến một thế giới Minecraft](/posts/tu-du-lieu-phien-den-mot-the-gioi-minecraft/)

## Danh sách rỗng vẫn có kiểu

Một danh sách rỗng có thể mang kiểu phần tử khác nhau. Nếu chuyển cả hai thành một mảng rỗng không kiểu, lần ghi lại không còn đủ thông tin để phân biệt chúng. Giữ metadata kiểu cùng giá trị.

## Nguồn và phạm vi

Ghi chép dựa trên tài liệu BES tại revision đã ghim `ef2b772`. [research/world-save.md](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/research/world-save.md) - [research/world-items-and-permutations.md](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/research/world-items-and-permutations.md)
