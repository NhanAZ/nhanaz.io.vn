---
title: "Bedrock Engineering Suite"
description: "Tổng quan bộ công cụ nghiên cứu, ghi lại và kiểm tra phiên Bedrock."
category: technology
topics: [minecraft, bedrock, bes, open-source]
translationKey: bedrock-engineering-suite
order: 21
---

## Bộ công cụ giải quyết việc gì?

Bedrock Engineering Suite (BES) tập hợp proxy, bộ ghi phiên, trình xem packet và công cụ phân tích. Dữ liệu thu được có thể được đọc lại sau phiên mà không cần kết nối lại server.

## Các thành phần

- Proxy quan sát phiên kết nối được cho phép và ghi capture.
- CLI và viewer đọc capture để tìm sự kiện, kiểm tra và xuất dữ liệu.
- Golem phục vụ kiểm thử trên server được kiểm soát. Chế độ mạng và tích hợp MCP có phạm vi riêng.

## Giới hạn

Một phiên chỉ cho thấy dữ liệu đi qua điểm quan sát. Nó không chứng minh toàn bộ trạng thái server hay hình ảnh mà client thật đã hiển thị. Xem [capture](/wiki/minecraft/bedrock/capture/) và [kiểm thử](/wiki/minecraft/bedrock/validation/) để đọc kết quả đúng phạm vi.

## Bài liên quan

[Vì sao mình làm Bedrock Engineering Suite](/posts/vi-sao-minh-lam-bedrock-engineering-suite/)

## Chọn điểm bắt đầu

Nếu đã có capture, mở phần [analysis](/wiki/minecraft/bedrock/analysis/) để chọn đầu ra phù hợp. Nếu đang thiết kế phép thử cho plugin, xem [golem](/wiki/minecraft/bedrock/golem/). Hai quy trình có thể dùng cùng dữ liệu phiên khi chế độ ghi capture được bật.

## Nguồn và phạm vi

Ghi chép dựa trên tài liệu BES tại revision đã ghim `ef2b772`. [roadmap.md](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/roadmap.md) - [capture-format.md](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/capture-format.md) - [golem.md](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/golem.md)
