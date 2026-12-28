---
kind: blog
title: "Một packet đi qua những lớp nào trong Minecraft Bedrock?"
description: "Từ datagram mạng đến trường dữ liệu, mỗi điểm quan sát trả lời một câu hỏi khác nhau."
category: technology
topics: [minecraft, bedrock, protocol, networking, capture]
translationKey: packet-layers
path: /posts/mot-packet-bedrock-di-qua-nhung-lop-nao/
date: "2026-12-27"
order: 21
---

## Một con số byte có thể thuộc nhiều lớp

Giả sử một dòng báo cáo ghi packet dài 25 byte. Người đọc hỏi ngay 25 byte ấy có tính header, phần nén hay toàn bộ datagram không. Nếu báo cáo không nói ranh giới, con số gần như không giúp được gì. Trong Bedrock Engineering Suite, cùng một nội dung có thể được quan sát ở ranh giới socket, ranh giới transport của thư viện, ranh giới packet và cây trường đã giải mã. Mỗi ranh giới mất hoặc thêm ngữ cảnh theo cách khác nhau.

Mình thường bắt đầu bằng việc hỏi hàm nào đã trả các byte này. Tên packet chỉ hữu ích sau khi biết byte đi qua bước ghép, giải nén và giải mã nào. [Hợp đồng capture](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/capture-format.md) ghi cụ thể các biểu diễn và các trường dùng để nhận diện chúng.

## Đường đi ở chiều đọc

Với một đường RakNet, datagram đến socket có header của giao thức vận chuyển. Các mảnh của một thông điệp có thể đến riêng lẻ. Sau khi lớp transport ghép dữ liệu, thư viện Bedrock xử lý batch và các bước mã hóa, nén theo trạng thái của kết nối. Ở ranh giới packet, adapter cung cấp header packet cùng payload. Cuối cùng codec đọc payload thành cấu trúc trường.

Đây là sơ đồ khái niệm. Thứ tự chi tiết phụ thuộc trạng thái kết nối và implementation đang dùng. Không lấy sơ đồ để đoán một buffer cụ thể. Hãy đối chiếu tên representation và stage trong sự kiện với tài liệu adapter. Một phiên chưa thương lượng xong có thể khác phiên đã bật các bước xử lý tiếp theo.

## Chiều ghi không phải phép đảo đơn giản

Khi gửi, một cấu trúc có thể được serialize thành packet rồi được đóng vào batch. Nhiều packet có thể chung một batch. Transport có thể chia dữ liệu thành nhiều datagram. Bởi vậy một lần ghi packet không nhất thiết tương ứng một lần ghi socket.

Nếu bridge giữ byte raw ở đường cùng giao thức, nó có thể tránh serialize lại cây decoded. Khi cần sửa nội dung, đường typed có thể tạo byte mới. Tìm write_mode trong quan sát phù hợp và giữ riêng chiều gửi. Một sự kiện sau hàm ghi chứng minh hàm đã đi tới điểm ghi được quan sát, chưa chứng minh ứng dụng phía bên kia đã áp dụng nội dung.

## Ghép đúng hai phía của proxy

Proxy kết thúc hai kết nối độc lập. Phía downstream là client với proxy, phía upstream là proxy với server. Dữ liệu có thể được đọc ở phía này và ghi ở phía kia sau một khoảng chờ. Mỗi phía có trạng thái transport riêng. Dùng connection ID, hop và direction để phân biệt, rồi đọc liên kết parent nếu được ghi.

Một sự kiện decoded ở bridge và một sự kiện raw ở upstream có thể mô tả cùng nội dung logic. Cộng cả hai vào tổng packet sẽ đếm hai lần. Ngược lại, nếu chỉ nhìn upstream, bạn có thể bỏ qua lỗi lúc đọc downstream. [Quyết định proxy](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/decisions/0001-capture-first-terminating-proxy.md) giải thích vì sao mô hình lưu cả hai phía.

## Header và payload có ranh giới riêng

Header packet không phải header UDP. Nó thuộc lớp packet Bedrock và mang thông tin cần thiết để chọn loại packet hoặc ngữ cảnh xử lý. Khi đọc file nhập ngoại tuyến, header có thể nằm trong metadata riêng, còn blob chỉ là body. Trong đường ghi khác, blob có thể chứa cả header và payload.

Trước khi tính offset, đọc representation và nguồn nhập. Nếu giả định byte đầu của mọi blob là packet ID, bạn sẽ đọc sai một body không có header. Nếu muốn so hai blob, chuẩn hóa về cùng ranh giới bằng cách tách header theo codec phù hợp. Giữ nguyên file gốc và ghi rõ phép biến đổi đã làm.

## Vì sao độ dài sau giải nén khác độ dài trên dây

Nén thay đổi kích thước và có thể gộp nhiều dữ liệu. Mã hóa thêm chi phí theo cơ chế của kết nối. Fragmentation lại chia một khối thành nhiều phần có header vận chuyển. Vì vậy không thể lấy tổng kích thước cây JSON rồi suy ra băng thông UDP.

Muốn đo ở lớp nào, chọn sự kiện của lớp đó và ghi đơn vị. Tổng byte payload packet trả lời câu hỏi về nội dung ở ranh giới packet. Tổng byte ở socket trả lời câu hỏi khác và có thể gồm lần ghi lặp. Nếu capture chỉ có transport payload của thư viện, báo cáo phải nói rõ vị trí sau ghép hoặc trước chia. [Quyết định quan sát datagram](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/decisions/0023-raknet-datagrams.md) mô tả chế độ riêng có chủ đích.

## Đọc một chuỗi minh họa

Giả sử sequence 40 ghi một packet raw, 41 ghi lỗi decode, 42 ghi bản unknown và 43 ghi thời gian chuyển tiếp raw. Đây là chuỗi giả định để luyện đọc, không phải log thật. Nếu cùng connection và có liên kết phù hợp, ta có thể nói bản xem decoded lỗi trong khi đường chuyển tiếp raw đã được ghi nhận. Ta chưa biết server đã xử lý packet.

Nếu sequence 43 thuộc connection khác, kết luận trên không đứng vững. Nếu không có parent, cần kiểm tra các trường ngữ cảnh và ghi rõ mức suy luận. Nếu sự kiện chuyển tiếp không xuất hiện, cũng chưa đủ để nói packet bị drop. Có thể phiên kết thúc, writer lỗi hoặc cấu hình không ghi loại sự kiện đó.

## Byte dư là bằng chứng gì

Một codec cũ có thể đọc đủ các trường nó biết rồi để dư byte. Việc trả về một đối tượng không chứng minh toàn bộ payload đã được hiểu. So sánh số byte đã tiêu thụ với chiều dài body giúp phát hiện vùng chưa giải thích. Tuy nhiên byte dư cũng có thể do chọn sai codec hoặc sai ranh giới header.

Trong nghiên cứu wire fields, một mẫu SubChunk 25 byte ban đầu chỉ gắn được 14 byte với trường có tên. Những phần còn lại liên quan đến phần tử được cấp phát khi đọc và cấu trúc Optional. [Nghiên cứu vị trí byte](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/research/wire-fields.md) phân biệt thiếu độ phủ của bộ theo dõi với thiếu dữ liệu. Muốn biết byte nào thuộc trường nào, quan sát vị trí reader trước và sau thao tác đọc thay vì tìm giá trị trong chuỗi hex.

## Thứ tự và đồng hồ

Sequence là thứ tự bộ ghi cam kết trong capture. Thời gian UTC hữu ích khi đối chiếu log ngoài, còn elapsed monotonic giúp đo khoảng thời gian trong tiến trình. Nanosecond được lưu dạng chuỗi thập phân để tránh mất độ chính xác khi qua những môi trường dùng số thực giới hạn.

Không sắp xếp lại toàn bộ sự kiện chỉ bằng timestamp. Hai sự kiện có thể có cùng thời gian hoặc đồng hồ hệ thống có thể điều chỉnh. Khi đo độ trễ qua hai máy, cần biết điều kiện đồng bộ đồng hồ. Nếu không có, chỉ so khoảng thời gian trong cùng miền đồng hồ và nêu giới hạn.

## Khi có datagram tùy chọn

Quan sát socket RakNet là một chế độ riêng. Nó có thể ghi byte trả về từ socket và byte được thử ghi. Với split, cần ngữ cảnh kết nối, hướng, order channel, order index và split ID để xem xét ghép. Một ID đơn lẻ có thể lặp lại. Không ghép các mảnh chỉ vì chúng nằm cạnh nhau trong file.

ACK hoặc NACK cho biết thông tin quan sát ở giao thức, nhưng một bản ghi thiếu ACK chưa chứng minh mất gói. Có thể cửa sổ quan sát không bao phủ phản hồi. Khi dữ liệu ngắn hoặc biến thể chưa hỗ trợ, giữ byte gốc và báo lỗi đọc. Không tự điền trường còn thiếu để sơ đồ trông hoàn chỉnh.

## Một bài tập phân loại

Cho ba số đo cùng một phiên giả định. Bản A có body 80 byte, bản B có batch 51 byte, bản C có hai datagram 40 và 45 byte. Không thể kết luận nén tiết kiệm chính xác 29 byte cho riêng A vì batch B có thể chứa thêm packet. Hai datagram C có header riêng và có thể mang mảnh của dữ liệu khác.

Để giải bài, cần quan hệ giữa packet, batch và mảnh, cùng chiều truyền. Nếu không có liên kết, chỉ báo tổng ở từng ranh giới. Thử thêm một packet vào batch sẽ thay đổi tỷ lệ mà không nhất thiết thay đổi body A. Đây là lý do một biểu đồ đẹp có thể kể sai câu chuyện nếu đơn vị đếm bị bỏ qua.

## Bàn giao cho agent

Hãy yêu cầu agent ghi representation, stage, direction, connection ID và sequence cho mỗi bằng chứng. Nếu cần đo độ dài, ghi rõ kích thước blob hay trường data. Nếu cần giải thích trường, chỉ dùng codec đúng revision và nêu vùng chưa gắn tên. Không gửi toàn bộ byte chứa thông tin nhạy cảm vào báo cáo công khai.

Một kết luận tốt có thể nói rằng tại ranh giới packet, reader tiêu thụ một phần payload và còn byte chưa giải thích. Nó kèm sequence và revision codec. Bước tiếp theo là kiểm tra fixture tương ứng bằng codec khác đã được đối chiếu. Kết luận ấy cho người đọc một phép kiểm tra cụ thể và giữ chỗ cho điều chưa biết.
## Đọc offset mà không dò giá trị

Giả sử payload minh họa dài sáu byte. Reader đọc tiền tố một byte rồi đọc ba byte văn bản, còn hai byte chưa đọc. Ghi khoảng nửa mở từ 0 đến 1 và từ 1 đến 4. Lấy điểm cuối trừ điểm đầu sẽ ra độ dài từng lần đọc. Đây là bố cục dùng để luyện đọc, không phải layout của một packet Bedrock cụ thể.

Nếu cùng một chuỗi xuất hiện hai lần, tìm hex sẽ thấy hai vị trí. Vị trí reader thực sự đọc cho biết trường lấy dữ liệu từ đâu. Với trường có tiền tố độ dài, tính cả tiền tố nếu thao tác đọc của codec tiêu thụ nó. Nếu một giá trị tùy chọn không xuất hiện, đừng tạo khoảng byte cho giá trị chưa được đọc.

Bộ theo dõi trong nghiên cứu đo vị trí trước và sau lần đọc, rồi gắn đích đọc với trường thực tế. Một biến tạm hoặc đích chưa được hỗ trợ có thể tạo khoảng trống trong bản đồ. Giữ khoảng trống đó đến khi có thêm bằng chứng. Độ dài riêng lẻ chưa đủ để đặt tên trường. Việc cấp phát phần tử trong lúc đọc cũng làm nhận diện đích lồng nhau khó hơn.

## So hai công cụ cho kết quả khác nhau

Trước hết xác nhận cả hai nhận cùng byte ở cùng ranh giới. Ghi hash fixture và revision codec. Kiểm tra chiều truyền và packet pool mà mỗi công cụ chọn. Nếu công cụ thứ nhất đã đọc header còn công cụ thứ hai chưa đọc, khác biệt ngay offset đầu có thể đến từ khâu chuẩn bị dữ liệu.

So độ dài đã tiêu thụ và giá trị trường theo thứ tự. Nếu giá trị giống nhau nhưng số byte khác, reader có thể chấp nhận nhiều cách mã hóa. Kiểm tra hợp đồng và fixture gốc trước khi kết luận implementation sai. Serialize lại cùng giá trị có thể chọn một representation khác. Byte mới không chứng minh được offset trong bản gốc.

Báo cáo khác biệt nên chỉ ra lần đọc đầu tiên khác nhau, khoảng đầu vào, giá trị quan sát và số byte còn lại. Giữ fixture thật trong phạm vi hạn chế nếu có dữ liệu riêng tư. Một fixture tổng hợp nhỏ thường đủ để tái hiện bất đồng codec mà không cần công khai phiên đã phát hiện ra nó.

## Kiểm tra giả thuyết về kích thước

Muốn so chi phí transport, hãy định nghĩa khoảng thời gian và chỉ đếm quan sát socket thực sự có. Tách chiều đọc khỏi chiều ghi, tách lần thử ghi khỏi thao tác thành công. Khi có gửi lại, số datagram không bằng số thông điệp ứng dụng. Ghi rõ tổng có tính header hay không.

Độ trễ giữa máy cần hai quan sát liên quan và thông tin về đồng bộ đồng hồ. Nếu chỉ có timestamp trong proxy, báo khoảng đo trong proxy. Gọi đó là độ trễ từ client đến server sẽ thêm một khẳng định chưa có bằng chứng.

Khi so nhiều lần chạy, ghi cả cấu hình bộ quan sát. Bật ghi datagram thêm công việc và lưu lượng đĩa. Thay đổi thời gian có thể đến từ chi phí ghi, biến động mạng hoặc hành vi ứng dụng. Lặp fixture cục bộ có kiểm soát khi có thể và giữ giới hạn của phép so với phiên thật.

## Một batch không phải một packet

Giả sử hai packet cùng được đóng vào một batch. Nếu batch có một lần nén chung, không thể phân bổ chính xác chi phí nén cho từng packet chỉ từ kích thước cuối. Hãy giữ tổng ở lớp batch và số lượng packet ở lớp packet. Muốn đo chi phí biên, cần một thí nghiệm riêng với đầu vào được kiểm soát. Kết quả thí nghiệm ấy phụ thuộc nội dung và cấu hình nén.

## Đọc một bộ đếm theo hướng truyền

Một capture proxy có thể ghi dữ liệu nhận ở downstream và ghi ở upstream. Nếu cộng cả hai, ta đang đo công việc ở hai biên. Điều này hữu ích để ước lượng tải của proxy, nhưng không phải tổng dữ liệu duy nhất do client tạo ra. Khi bridge sửa packet, ngay cả quan hệ bằng byte cũng có thể không còn. Ghi số liệu riêng theo hop và direction trước khi lập tổng.

## Thử một fixture có header

Tạo một mẫu giả gồm header ngắn và body đã biết. Đọc header bằng codec tương ứng rồi ghi offset bắt đầu body. Lặp lại với mẫu chỉ chứa body và metadata header riêng. Hai body có thể giống nhau sau chuẩn hóa dù blob khác nhau. Nếu so hash toàn blob trước khi chuẩn hóa, phép so sẽ trả khác vì đang so hai biểu diễn.

## Giới hạn khi ghép mảnh

Một split ID có thể lặp lại theo thời gian. Bộ ghép ngoại tuyến cần thêm ngữ cảnh kết nối, hướng và chỉ số thứ tự. Kiểm tra số mảnh có nhất quán, chỉ số có nằm trong phạm vi và nội dung trùng có mâu thuẫn không. Giới hạn bộ nhớ trước khi cấp phát theo số mảnh do đầu vào báo. Nếu dữ liệu thiếu hoặc mâu thuẫn, xuất trạng thái chưa ghép được và giữ nguồn.

## Dạng báo cáo cho phép kiểm tra lại

Với mỗi số đo, ghi lớp, representation, direction, connection và khoảng sequence. Với kết quả giải mã, ghi codec revision và số byte còn dư. Với kết luận về giao nhận, chỉ nêu điều có xác nhận ở đúng ranh giới. Một lần ghi thành công vào socket không xác nhận ứng dụng bên kia đã xử lý dữ liệu. Phân biệt ba mức này giúp người đọc biết cần đo gì tiếp.

## Khi log và byte không đồng ý

Giả sử log hiển thị giá trị mặc định của một trường nhưng byte gốc còn dư. Có ít nhất ba khả năng cần tách. Codec có thể không biết trường mới, trường có thể thực sự vắng mặt theo cờ optional, hoặc người đọc đã chọn sai loại packet. Bắt đầu từ header và phiên bản, sau đó theo các thao tác đọc. Nếu không đủ dữ liệu để xác định trường hợp nào đúng, giữ nguyên kết quả chưa phân loại.

Một phép thử hữu ích là dùng hai fixture chỉ khác đúng một điều kiện có mặt của trường. Ghi độ dài đã tiêu thụ và trạng thái reader cho từng mẫu. Nếu cả hai cho cùng cây JSON, kiểm tra liệu bộ xuất JSON có bỏ trường tùy chọn hay không. Cây hiển thị giống nhau không đảm bảo dữ liệu wire giống nhau. Lưu fixture và kết quả để người khác kiểm tra lại bằng cùng revision codec.

Khi so hai bản ghi có byte giống nhau, đừng suy ra đó là cùng một lần gửi. Một nội dung có thể xuất hiện nhiều lần và được lưu chung blob. Cần định danh sự kiện và ngữ cảnh kết nối để đếm lượt xuất hiện. Ngược lại, hai blob khác nhau có thể biểu diễn cùng giá trị sau khi chuẩn hóa. Phép so cần nói rõ đang hỏi về byte, giá trị hay hành vi.

Một ví dụ về thời gian cũng dễ gây nhầm. Nếu sự kiện đọc có elapsed 100 ms và sự kiện ghi có elapsed 107 ms trong cùng tiến trình, khoảng 7 ms mô tả thời gian giữa hai điểm ghi nhận. Nó có thể gồm thời gian xử lý, chờ hàng đợi và chi phí ghi capture. Chưa thể gọi đây là thời gian CPU của codec. Muốn tách các thành phần, cần đo riêng từng đoạn ở đúng vị trí và giữ cùng đơn vị.

Nếu hai mốc thuộc hai tiến trình, hãy kiểm tra miền đồng hồ trước khi trừ. Hai giá trị elapsed bắt đầu từ hai thời điểm khác nhau không thể trừ trực tiếp. Dùng liên kết sự kiện và thông tin đồng bộ phù hợp, hoặc chỉ báo thứ tự có thể chứng minh được.
