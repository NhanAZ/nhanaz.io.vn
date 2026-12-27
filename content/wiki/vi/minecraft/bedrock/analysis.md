---
title: "Phân tích và xuất capture"
description: "Cách chọn dữ liệu để đọc, kiểm tra và lưu trữ sau phiên Bedrock."
category: technology
topics: [bedrock, capture, bes, programming]
translationKey: bedrock-analysis
order: 30
---

## Chọn đầu ra

Viewer phù hợp khi cần duyệt sự kiện. CLI hữu ích khi cần kết quả có thể xử lý bằng chương trình hoặc kiểm tra tính toàn vẹn. Giữ bản gốc nếu cần đối chiếu sau này.

## Lọc theo sự kiện

Bộ lọc hiển thị chọn các sự kiện khớp điều kiện. Trường vắng mặt không đồng nghĩa với giá trị bằng không. Khi so sánh kết quả giữa viewer và CLI, dùng cùng điều kiện và cùng capture.

## Bàn giao

Archive di động có thể chứa dữ liệu nhạy cảm. Sau khi giải nén, kiểm tra lại tính toàn vẹn và trạng thái phiên. Bản xuất không bổ sung phần dữ liệu chưa từng được ghi. Xem [cấu trúc capture](/wiki/minecraft/bedrock/capture/).

## Bài liên quan

[Một capture đáng tin cần lưu những gì?](/posts/mot-capture-dang-tin-can-luu-gi/)

## So sánh hai lần lọc

Khi viewer và CLI cho số kết quả khác nhau, kiểm tra capture, điều kiện và trường vắng mặt. Một sự kiện thiếu trường không tự thỏa điều kiện khác một giá trị. Kiểm tra cả phiên bản bộ giải mã khi so kết quả.

## Nguồn và phạm vi

Ghi chép dựa trên tài liệu BES tại revision đã ghim `ef2b772`. [analysis-and-export.md](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/analysis-and-export.md) - [research/display-filters.md](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/research/display-filters.md) - [archive-handoff.md](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/archive-handoff.md)
