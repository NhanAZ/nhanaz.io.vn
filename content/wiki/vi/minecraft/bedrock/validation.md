---
title: "Kiểm thử tương thích Bedrock"
description: "Phân biệt kiểm thử tự động, phiên thực và bằng chứng hỗ trợ server."
category: technology
topics: [minecraft, bedrock, testing, bes]
translationKey: bedrock-validation
order: 34
---

## Các mức bằng chứng

Kiểm thử tự động xác nhận hành vi trong điều kiện đã mô phỏng. Phiên kết nối thực bổ sung bằng chứng về tương tác với server cụ thể. Hai mức này có thể cùng cần thiết.

## Ma trận tương thích

Ghi phiên bản client, server, bản dựng công cụ và kết quả từng bước. Server cùng số phiên bản có thể khác cách triển khai. Một lần kết nối thành công không chứng minh mọi tính năng đều hoạt động.

## Khi phát hành

Đối chiếu kết quả với đúng bản dựng đang phát hành. Kiểm thử client không đồ họa chưa xác nhận những gì người chơi nhìn thấy trên màn hình. Xem [Golem Network](/wiki/minecraft/bedrock/golem-network/).

## Bài liên quan

[Vì sao hai server cùng phiên bản Bedrock vẫn có thể hoạt động khác nhau?](/posts/vi-sao-server-cung-phien-ban-bedrock-van-khac-nhau/)

## Ghi một kết quả có thể đối chiếu

Một dòng ma trận nên gồm bản dựng công cụ, phiên bản giao thức, server, bước cuối đã đạt và phần chưa kiểm tra. Khi công cụ thay đổi, kết quả cũ vẫn mô tả bản dựng cũ. Kiểm tra lại các bước bị ảnh hưởng.

## Nguồn và phạm vi

Ghi chép dựa trên tài liệu BES tại revision đã ghim `ef2b772`. [validation.md](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/validation.md) - [server-targets.md](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/server-targets.md) - [releasing.md](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/releasing.md)
