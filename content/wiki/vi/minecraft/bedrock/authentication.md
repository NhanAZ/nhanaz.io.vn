---
title: "Xác thực phiên Bedrock"
description: "Phân biệt danh tính tài khoản, xác thực kết nối và nhãn hiển thị trong công cụ."
category: technology
topics: [minecraft, bedrock, security]
translationKey: bedrock-authentication
order: 28
---

## Các phía của kết nối

Một proxy có thể có kết nối tới client và kết nối tới server. Trạng thái xác thực ở một phía không tự động chứng minh danh tính đã được xác minh ở phía còn lại.

## Nhãn và bằng chứng

Tên hiển thị thuận tiện để đọc log nhưng không phải bằng chứng xác thực độc lập. Khi đánh giá phiên, cần biết thành phần nào xác minh thông tin và ở thời điểm nào.

## Dữ liệu nhạy cảm

Cache tài khoản và capture có thể chứa thông tin riêng tư. Giới hạn quyền truy cập, không đưa token hay định danh thật vào ví dụ công khai. Chỉ kiểm thử trên hệ thống được phép.

## Đọc log theo phía kết nối

Một proxy có thể ghi metadata riêng cho phía client và phía server. Khi hai nhãn khác nhau, kiểm tra trạng thái xác thực của từng phía và nguồn metadata trước khi kết luận về danh tính.

## Nguồn và phạm vi

Ghi chép dựa trên tài liệu BES tại revision đã ghim `ef2b772`. [authentication.md](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/authentication.md) - [research/session-auth-interfaces.md](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/research/session-auth-interfaces.md) - [legal-and-responsible-use.md](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/legal-and-responsible-use.md)
