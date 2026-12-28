---
path: /library/minecraft/bedrock/raknet/
kind: wiki
title: "RakNet trong Bedrock"
description: "Vai trò của lớp vận chuyển và giới hạn khi quan sát packet Bedrock."
category: technology
topics: [minecraft, bedrock, networking, protocol]
translationKey: bedrock-raknet
order: 24
---

## RakNet giải quyết việc gì

Trên đường Bedrock dùng RakNet, lớp này tổ chức dữ liệu qua UDP với các chế độ tin cậy và thứ tự. Một thông điệp ứng dụng có thể được chia thành nhiều phần. Datagram là đơn vị quan sát ở socket; phần encapsulated bên trong có metadata riêng. Không thể lấy packet Bedrock đã giải mã rồi suy ra đầy đủ datagram ban đầu.

Trang này theo adapter go-raknet được ghim trong [quyết định quan sát datagram](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/decisions/0023-raknet-datagrams.md). Các chi tiết bit bên dưới thuộc implementation đã rà. Đường NetherNet có cơ chế khác; không gán nhãn RakNet chỉ vì phiên Bedrock kết nối được.

## Ranh giới quan sát

Bộ ghi application transport của thư viện nhìn dữ liệu sau ghép ở chiều đọc và trước phân mảnh ở chiều ghi. Nó không thấy toàn bộ header UDP hay các datagram riêng. Chế độ ghi socket RakNet là quan sát tùy chọn khác, giữ byte socket trả về và byte được thử ghi trên socket được bọc.

Quan sát socket không phải capture toàn card mạng. Nó không có header IP và không chứng minh dữ liệu đã tới ứng dụng bên kia. Ghi rõ thao tác đọc hay ghi, kết quả và endpoint. Một lần thử ghi có thể thất bại; không cộng byte attempted vào byte đã gửi thành công.

## Byte cờ datagram

Trong adapter được rà, bit 0x80 nhận diện datagram, 0x40 đánh dấu ACK và 0x20 đánh dấu NACK. Các bit cần được đọc theo loại bản ghi trước khi diễn giải phần sau. Không dùng một layout dữ liệu thông thường để đọc bản ACK.

Một bản ghi ngắn có thể không đủ header. Giữ byte gốc và trạng thái lỗi. Khi flag có tổ hợp chưa hỗ trợ, báo biến thể chưa hiểu thay vì tự đoán. [Nghiên cứu vị trí byte](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/research/wire-fields.md) ghi giới hạn parser của dự án.

## Reliability và encapsulation

Header của phần encapsulated chứa loại reliability ở các bit cao. Adapter được rà xử lý các lớp unreliable, unreliable sequenced, reliable, reliable ordered và reliable sequenced. Mỗi lớp quyết định có message index, sequence index hay order index nào.

Không đọc mọi index cho mọi lớp. Nếu reader đọc thêm ba byte khi lớp không có trường ấy, mọi trường sau sẽ lệch. Với ordered hoặc sequenced, đọc thêm ngữ cảnh order theo hợp đồng. Giữ direction và connection vì các bộ đếm không phải định danh toàn cục.

## Kiểu số và thứ tự byte

Adapter đọc một số index 24 bit theo little-endian. Độ dài bit trong header encapsulated dùng số 16 bit big-endian. Metadata split có count, ID và index với kiểu và thứ tự byte riêng. Không áp một quy tắc endian duy nhất cho toàn datagram.

Ví dụ minh họa ba byte 01 00 00 ở trường uint24 little-endian biểu diễn 1. Nếu đọc big-endian sẽ thành 65536. Với trường dài theo bit, kiểm tra điều kiện chia hết cho tám theo phạm vi parser được hỗ trợ. Không làm tròn một giá trị chưa hiểu rồi đọc sai offset.

## ACK và NACK

ACK và NACK mang các record đơn hoặc khoảng chỉ số theo hợp đồng adapter. Số lượng record dùng kiểu riêng, sau đó mỗi record biểu diễn một chỉ số hoặc một khoảng bao gồm hai đầu. Đọc và lưu khoảng thay vì mở rộng thành một mảng khổng lồ.

Một ACK được quan sát nói về tầng transport ở thời điểm ghi. Nó không xác nhận client đã áp dụng packet game. Một NACK cũng không tự chứng minh nguyên nhân mất gói. Cần ngữ cảnh hướng, sequence và cửa sổ quan sát để diễn giải.

## Split và ghép lại

Một thông điệp bị chia có split count, split ID và split index. ID có thể lặp lại. Để ghép ngoại tuyến, cần connection, hai endpoint, direction, hop, channel, stage, session, order channel và order index phù hợp. Một listener dùng chung không đủ chứng minh các mảnh thuộc cùng kết nối.

Kiểm tra count nhất quán, index trong phạm vi và nội dung trùng không mâu thuẫn. Bản rà ghi giới hạn 512 mảnh khi bật giới hạn của adapter. Không cấp phát theo count không kiểm tra. Khi thiếu mảnh, giữ trạng thái chưa hoàn tất thay vì tạo body giả.

## Ví dụ ba mảnh

Giả sử một nhóm đã xác nhận có count bằng 3 và các index đến theo thứ tự 2, 0, 1. Ghép nội dung theo index, không theo thứ tự xuất hiện trong file. Nếu index 1 xuất hiện lại với cùng nội dung, giữ dấu trùng. Nếu nội dung khác, báo xung đột.

Nếu index 1 không xuất hiện, chỉ biết nhóm quan sát chưa đủ. Một phần dữ liệu có thể nằm ngoài cửa sổ ghi. Không gọi đó là mất gói trên mạng nếu chưa có bằng chứng tương ứng. Một nhóm đầy đủ cũng không chứng minh ứng dụng đã nhận hoặc áp dụng thông điệp.

## Thứ tự và bộ đếm quay vòng

Index có độ rộng hữu hạn nên có thể quay vòng. Hai giá trị bằng nhau ở xa nhau không tự là cùng thông điệp. Giữ ngữ cảnh kết nối và khoảng thời gian phù hợp. Khi không xác định được một vòng quay đầy đủ, báo sự mơ hồ.

Thứ tự đọc socket, thứ tự ghi capture và thứ tự ứng dụng xử lý có thể khác nhau. Sequence của capture là thứ tự recorder cam kết. Không dùng timestamp duy nhất để suy quan hệ truyền. Nếu có liên kết được producer xác nhận, giữ liên kết ấy.

## Giới hạn parser

Kiểm tra đủ byte trước mỗi trường cố định. Với record dạng khoảng, kiểm tra đầu cuối và giới hạn số record trước khi lưu. Không mở rộng khoảng chỉ để đếm. Dữ liệu ngắn, biến thể lạ hoặc độ dài bit chưa hỗ trợ phải giữ trạng thái lỗi cùng byte nguồn.

Chỉ giải các lớp reliability được adapter đã rà hỗ trợ. Một implementation RakNet khác có thể có biến thể khác. Không mở rộng hỗ trợ chỉ dựa trên việc vài byte trông giống mẫu quen thuộc. Cần nguồn và fixture cho từng nhánh.

## Đọc một báo cáo datagram

Ghi representation, hướng, endpoint, connection và sequence. Tách byte đọc với lần thử ghi. Kiểm tra trạng thái parser và các trường đã được xác nhận. Nếu report chứa nhóm ghép, truy về từng datagram nguồn.

Một tổng byte socket có thể gồm lần gửi lặp. Một tổng body sau ghép có đơn vị khác. Khi so hai tổng, ghi rõ header được tính ở đâu và khoảng thời gian nào. Không suy băng thông toàn máy từ các socket được bọc.

## Bật quan sát có chủ đích

Ghi datagram là tùy chọn vì có thể thu nhiều dữ liệu riêng tư, kể cả traffic trước accept. Nó cũng tăng dung lượng đĩa và chi phí ghi. Xác định quyền, mục tiêu và thời gian giữ trước khi bật. Dùng nơi lưu riêng tư và kiểm tra dung lượng.

Quan sát phải dừng trước khi đóng recorder và phối hợp callback đang chạy. Nếu ghi lỗi, báo lỗi thay vì tiếp tục với capture trông đầy đủ. Không thay đổi transport khác hoặc cấu hình GUID, bind, MTU chỉ để thêm quan sát.

## Fixture và bàn giao

Tạo fixture ngắn cho header hợp lệ, header bị cắt, ACK đơn, khoảng NACK và split thiếu mảnh. Kiểm tra offset, số byte còn lại và trạng thái. Thêm trường hợp hai kết nối có cùng split ID để phát hiện ghép nhầm.

Khi giao cho agent, yêu cầu nó ghi bằng chứng nguồn, parser revision và giới hạn kết luận. Một báo cáo chỉ có application batch không trả lời được câu hỏi ACK. Nếu cần dữ liệu socket mới, nêu phạm vi quan sát được phép thay vì dựng header giả.
## Đọc một encapsulated frame minh họa

Xét byte tổng hợp 60 00 18 01 00 00 02 00 00 00 63 61 74 ở ranh giới encapsulated, không gồm header datagram. Theo layout adapter đã rà, 0x60 chọn reliable ordered và không bật split. Hai byte tiếp là độ dài bit 24, tức ba byte nội dung. Message index little-endian là 1, order index là 2, rồi tới order channel bằng 0. Ba byte cuối tạo chữ cat.

Offset bắt đầu body là 10. Nếu reader bỏ order channel, nó sẽ lấy 00 làm byte đầu body và để thừa một byte. Nếu nó đọc độ dài 24 thành 24 byte, input sẽ thiếu. Ví dụ cho thấy phải chọn đúng loại header trước khi kiểm tra nội dung. Đây là fixture minh họa cho layout adapter, chưa phải một datagram UDP hoàn chỉnh.

## Tính chi phí split

Trong adapter, split thêm metadata count bốn byte, ID hai byte và index bốn byte. Phần tăng này khác chi phí header datagram và header encapsulated. Khi ước lượng số mảnh, dùng MTU và overhead theo đường code cụ thể. Không lấy kích thước body chia thẳng MTU rồi coi đó là số mảnh chắc chắn.

Ví dụ tính toán tổng quát, nếu mỗi mảnh có sức chứa C byte và body dài N, số mảnh tối thiểu là làm tròn lên N chia C. Nhưng C phải được xác định từ overhead thật, và implementation có thể có giới hạn số mảnh. Một phần cuối ngắn không có nghĩa datagram ấy không mang header.

## Đọc khoảng ACK mà không mở rộng

Một record khoảng có điểm đầu và cuối bao gồm. Nếu đầu là 100 và cuối là 104 trong cùng miền không quay vòng, khoảng có năm chỉ số. Lưu hai đầu và tính số lượng bằng phép trừ có kiểm tra. Không tạo năm phần tử nếu câu hỏi chỉ cần tổng.

Nếu đầu cuối không phù hợp, kiểm tra hợp đồng của phiên bản và báo lỗi hoặc trạng thái chưa hỗ trợ. Một khoảng lớn từ input không đáng tin có thể gây tiêu tốn bộ nhớ nếu mở rộng vô hạn. Giữ giới hạn số record và kích thước bản ghi độc lập.

## Kiểm tra mảnh trùng

Cho nhóm count 3 nhận index 0, 1, 1, 2. Hai lần index 1 có cùng byte có thể là quan sát lặp. Nếu byte khác, nhóm không còn nhất quán. Bộ ghép nên giữ tham chiếu cả hai quan sát và không chọn một bản chỉ vì đến sau.

Sau khi đủ index, vẫn cần kiểm tra ngữ cảnh nhóm. Cùng split ID và order index ở hai kết nối không phải một nhóm. Một tuple địa chỉ trên listener dùng chung có thể chưa đủ. Nếu không xác định được connection, để nhóm chưa giải và báo lý do.

## Đọc bộ đếm quanh biên quay vòng

Index 24 bit có miền từ 0 đến 16777215. Sau giá trị cuối, bộ đếm có thể trở lại 0 theo quy tắc implementation. So sánh số nguyên thông thường sẽ cho 0 nhỏ hơn giá trị trước, dù nó có thể là phần tiếp theo. Muốn suy thứ tự, cần quy tắc cửa sổ và ngữ cảnh kết nối.

Không suy một vòng quay đầy đủ nếu thiếu dữ liệu. Một khoảng rất dài giữa hai quan sát bằng nhau có thể chứa nhiều vòng. Báo sự mơ hồ khi không có đủ mốc để phân biệt, thay vì nối chuỗi theo giá trị số.

## Kiểm tra bản ghi bị cắt

Lấy fixture encapsulated ở trên rồi cắt lần lượt trước byte độ dài, giữa message index, trước channel và giữa body. Mỗi trường hợp cần thất bại tại ranh giới tương ứng. Ghi offset đầu tiên thiếu và số byte còn lại.

Thử thêm header có reliability chưa hỗ trợ và split count vượt giới hạn. Parser không được cấp phát theo count trước khi xác nhận giới hạn. Nếu công cụ tạo preview, đánh dấu phần bị cắt; nếu hợp đồng yêu cầu bản đầy đủ, trả lỗi. Giữ byte nguồn để xem lại bằng parser khác.

## Cửa sổ datagram trong adapter

Adapter giữ một cửa sổ gồm chỉ số thấp nhất, cao nhất và các chỉ số đã thấy. Khi thêm một chỉ số đã biết, nó có thể nhận diện trùng. Khi các vị trí liên tiếp đã có, thao tác shift loại chúng khỏi hàng đợi và tiến biên thấp. Một khoảng trống tạm thời chưa tự là mất gói.

Hàm tìm thiếu trong implementation được rà dùng cả thời gian đã trôi qua của các mục trong cửa sổ. Vì vậy NACK có thể phản ánh quyết định của bộ nhận ở một thời điểm, không phải phép đo vật lý rằng UDP bị mất vĩnh viễn. Một datagram đến muộn vẫn cần được diễn giải theo cửa sổ và quy tắc implementation.

## Hàng đợi gửi lại

Bản đồ resend lưu packet chưa được xác nhận cùng thời điểm đưa vào. Khi nhận xác nhận hoặc yêu cầu gửi lại, adapter tra chỉ số và cập nhật bản đồ. Dữ liệu thời gian ở đây thuộc tiến trình gửi. Không lấy một ACK đơn lẻ làm bằng chứng rằng server game đã xử lý payload.

Trong code được rà, phép ước lượng RTT dùng các bản ghi trễ trong cửa sổ thời gian và có giá trị mặc định khi chưa có mẫu. Một con số RTT vì thế cần ngữ cảnh cách tính. Không so trực tiếp nó với thời gian giữa hai sự kiện ở proxy nếu hai phép đo có ranh giới khác nhau.

## Một chuỗi đến không theo thứ tự

Giả sử cửa sổ đã xử lý tới chỉ số 99, rồi thấy 100 và 102. Chỉ số 101 đang thiếu trong quan sát. Nếu 101 tới trước khi cửa sổ kết luận thiếu, trạng thái sẽ khác trường hợp nó tới sau. Bản ghi socket cho biết thứ tự các lần đọc đã thấy, nhưng cần quy tắc adapter để mô phỏng quyết định hàng đợi.

Một báo cáo nên ghi sequence datagram, thời điểm quan sát và sự kiện ACK/NACK liên quan. Nếu không có liên kết trực tiếp, nêu cách ghép là suy luận. Đừng gán thời gian trễ toàn mạng chỉ từ khoảng giữa hai dòng log.

## Đọc record ACK minh họa

Phần record sau header có số lượng hai byte big-endian. Trong adapter, một record đơn có cờ loại và một chỉ số 24 bit; record khoảng có hai chỉ số. Ví dụ phần thân record đơn 01 01 00 00 biểu diễn loại single và chỉ số 1 theo thứ tự byte của adapter.

Đây chỉ là phần record, chưa gồm cờ datagram và số lượng. Nếu số lượng khai hai record nhưng chỉ còn một, parser cần báo thiếu. Với khoảng, kiểm tra đủ bảy byte cho record trước khi đọc hai đầu. Giữ giới hạn số chỉ số nếu implementation định mở rộng khoảng thành danh sách.

## Đối chiếu hai cách đếm

Một datagram có thể chứa nhiều phần encapsulated, và một thông điệp có thể trải trên nhiều datagram. Vì vậy số datagram, số frame và số thông điệp là ba bộ đếm khác nhau. Một lần gửi lại có thể tăng số quan sát socket mà không tăng số thông điệp ứng dụng.

Lập bảng riêng theo direction và khoảng thời gian. Với mỗi bộ đếm, ghi rõ có tính bản trùng và lần thử ghi lỗi không. Nếu nhóm ghép chưa đủ mảnh, giữ nó ngoài tổng thông điệp hoàn chỉnh và báo số nhóm chưa giải.

## Kiểm tra decoder datagram

Một bộ test nên có bản hợp lệ cho từng lớp reliability được hỗ trợ. Với mỗi lớp, kiểm tra các index thực sự có mặt và offset bắt đầu body. Cắt đầu vào trước từng trường để phát hiện đọc quá biên. Thêm biến thể không hỗ trợ và độ dài bit không nằm trong phạm vi parser.

Sau đó kiểm tra nhóm split với thứ tự đến khác thứ tự ghép, mảnh trùng giống nhau, mảnh trùng mâu thuẫn và count vượt giới hạn. Mỗi ca cần trạng thái rõ. Một nhóm có đủ số dòng chưa chắc có đủ mọi index nếu có dòng trùng.

## Giữ nguồn cho lần phân tích sau

Kết quả giải datagram là một view dẫn xuất. Giữ byte socket gốc, sequence và revision parser. Khi parser hỗ trợ thêm biến thể, tạo kết quả mới từ nguồn cũ và ghi các khác biệt. Không thay blob gốc bằng dữ liệu ghép rồi gọi nó là datagram.

Một báo cáo phù hợp cho agent có thể chỉ đưa offset, trường và hash tham chiếu. Byte đầy đủ nên ở nơi được phép truy cập. Nếu không có socket observation, ghi rõ chỉ có application batch và dừng câu hỏi về ACK tại đó.

## Bảng đọc theo offset

Với frame minh họa, offset 0 mang reliability, offset 1 đến 2 là bit length, offset 3 đến 5 là message index, offset 6 đến 8 là order index và offset 9 là order channel. Body bắt đầu ở 10. Ghi rõ khoảng nửa mở nếu viết bằng công cụ, chẳng hạn body từ 10 tới 13.

Nếu parser trả body dài ba byte nhưng con trỏ ở 12, có thể nó đã bỏ một byte header. Kiểm tra thao tác đọc channel trước. Nếu con trỏ ở 13 nhưng dữ liệu body sai, so giá trị index và nội dung. Bảng offset giúp tìm lỗi đầu tiên thay vì chỉ nhìn lỗi cuối.

## Phân loại một lần gửi lại

Hai datagram có cùng nội dung ứng dụng chưa chắc là cùng lần gửi. So connection, direction, chỉ số datagram và metadata encapsulated. Một lần thử ghi thất bại khác một lần ghi thành công. Một bản ghi nhận lặp cũng có thể do quan sát ở hai ranh giới.

Nếu muốn nói implementation đã gửi lại, cần bằng chứng từ đường resend hoặc quan hệ chỉ số phù hợp với hợp đồng. ACK/NACK và hai byte giống nhau chưa đủ để xác định mọi trường hợp. Giữ những cách giải thích còn có thể xảy ra.

## Phân biệt quan sát và mô phỏng

Một bộ phân tích ngoại tuyến có thể mô phỏng cách ghép mảnh đã quan sát. Nó không có toàn bộ trạng thái hàng đợi của peer. Một kết quả ghép thành công cho biết các mảnh trong nhóm nhất quán theo quy tắc đã chọn. Nó chưa chứng minh peer đã ghép hoặc ứng dụng đã đọc.

Nếu mô phỏng cửa sổ nhận, ghi giả định về thời gian và phạm vi đầu vào. Khi capture bắt đầu giữa phiên, trạng thái ban đầu có thể thiếu. Đừng coi một mô phỏng từ cửa sổ rỗng là lịch sử thật của kết nối.

## An toàn khi quan sát socket

Bộ bọc cần giữ các phương thức và thuộc tính mà transport sử dụng, bao gồm ngữ cảnh bind và GUID. Nếu thêm observer làm đổi hành vi socket, phép đo có thể tạo khác biệt mà nó định giải thích. Kiểm tra đường không bật capture cùng đường bật capture với fixture có kiểm soát.

Khi đóng, dừng nhận callback mới và chờ các callback đang dùng recorder theo hợp đồng đồng bộ. Lỗi ghi cần được đưa ra ngoài. Một capture tiếp tục mà không báo lỗi có thể khiến người đọc tin nhầm rằng mọi datagram đã được lưu.

## Handoff cho phép tái hiện

Một báo cáo có thể giữ bảng sequence, hướng, loại frame, offset, index và trạng thái ghép. Gắn mỗi hàng với blob nguồn trong nơi được phép. Ghi revision parser và giới hạn đã bật. Không đưa địa chỉ riêng vào ví dụ công khai.

Nếu lỗi chỉ xuất hiện ở một biến thể chưa hỗ trợ, giữ mẫu tổng hợp tối thiểu thể hiện cấu trúc cần kiểm tra. Trước khi thêm nhánh, xác nhận nguồn định nghĩa tương ứng. Một test mới cần chứng minh parser cũ dừng rõ và parser mới chỉ nhận đúng biến thể đã được xác nhận.
